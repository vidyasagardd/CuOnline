#!/usr/bin/env node
import tls from 'node:tls';

const targetArg = process.argv[2] || process.env.MONITOR_TARGET_URL || 'https://chandigarhadmission.online';
const BASE_URL = targetArg.replace(/\/+$/, '');
const REPORT_JSON = process.argv.includes('--json');

const results = [];

function record(name, passed, status, detail, critical = true) {
  results.push({ name, passed, status, detail, critical });
}

async function timedFetch(url, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  const startedAt = Date.now();
  try {
    const response = await fetch(url, {
      redirect: 'manual',
      ...options,
      signal: controller.signal,
    });
    const text = await response.text();
    return { response, text, latencyMs: Date.now() - startedAt };
  } finally {
    clearTimeout(timeout);
  }
}

async function checkSslExpiry(baseUrl) {
  if (!baseUrl.startsWith('https://')) {
    record('SSL Certificate', true, 'SKIP', 'Local/HTTP target checked', false);
    return;
  }
  const parsed = new URL(baseUrl);
  const host = parsed.hostname;
  const port = parsed.port ? Number(parsed.port) : 443;

  await new Promise((resolve) => {
    const socket = tls.connect(
      { host, port, servername: host, timeout: 8000 },
      () => {
        const cert = socket.getPeerCertificate();
        socket.end();
        if (!cert || !cert.valid_to) {
          record('SSL Certificate', false, 'FAIL', 'Unable to read peer TLS certificate');
          resolve();
          return;
        }
        const expiresAt = Date.parse(cert.valid_to);
        const daysLeft = Math.floor((expiresAt - Date.now()) / 86_400_000);
        const ok = Number.isFinite(daysLeft) && daysLeft >= 14;
        record(
          'SSL Certificate',
          ok,
          ok ? 'PASS' : 'WARN',
          `${daysLeft} days remaining (expires ${cert.valid_to})`,
          daysLeft < 7
        );
        resolve();
      }
    );
    socket.on('error', (err) => {
      record('SSL Certificate', false, 'FAIL', `TLS handshake error: ${err.message}`);
      resolve();
    });
    socket.on('timeout', () => {
      socket.destroy();
      record('SSL Certificate', false, 'FAIL', 'TLS handshake timed out');
      resolve();
    });
  });
}

async function main() {
  // 1. Lightweight Health Endpoint
  try {
    const { response, text, latencyMs } = await timedFetch(`${BASE_URL}/api/health`);
    const json = JSON.parse(text || '{}');
    const ok = response.status === 200 && json.ok === true;
    record('API Health (/api/health)', ok, response.status, `${latencyMs}ms`);
  } catch (err) {
    record('API Health (/api/health)', false, 'ERR', err.message);
  }

  // 2. Deep Database & Storage Health Endpoint
  try {
    const { response, text, latencyMs } = await timedFetch(`${BASE_URL}/api/health/deep`);
    const json = JSON.parse(text || '{}');
    const checks = json.checks || {};
    const ok = response.status === 200 && json.ok === true && checks.cmsStoreOk && checks.supabaseReachable;
    record(
      'Deep DB & Store Health',
      ok,
      response.status,
      `${latencyMs}ms (cmsStore=${Boolean(checks.cmsStoreOk)}, supabase=${Boolean(checks.supabaseReachable)}, leads=${Boolean(checks.leadsReady)}, sbCms=${Boolean(checks.cmsTablesReady)}, sbLatency=${checks.supabaseLatencyMs ?? 'n/a'}ms)`
    );
  } catch (err) {
    record('Deep DB & Store Health', false, 'ERR', err.message);
  }

  // 3. Homepage Availability, TTFB, Compression & Security Headers
  try {
    const { response, text, latencyMs } = await timedFetch(`${BASE_URL}/`, {
      headers: { 'Accept-Encoding': 'gzip, deflate' },
    });
    const hasTitle = /<title>[^<]*Online Chandigarh[^<]*<\/title>/i.test(text);
    const hasCanonical = /<link\s+rel="canonical"/i.test(text);
    const nosniff = response.headers.get('x-content-type-options') === 'nosniff';
    const hasCsp = Boolean(response.headers.get('content-security-policy'));
    const hasRefPol = Boolean(response.headers.get('referrer-policy'));
    const ok = response.status === 200 && hasTitle && hasCanonical && nosniff && hasCsp && hasRefPol;
    record(
      'Homepage HTML & Security Headers',
      ok,
      response.status,
      `${latencyMs}ms (canonical=${hasCanonical}, nosniff=${nosniff}, csp=${hasCsp}, referrer=${hasRefPol}, encoding=${response.headers.get('content-encoding') || 'plain'})`
    );
  } catch (err) {
    record('Homepage HTML & Security Headers', false, 'ERR', err.message);
  }

  // 4. Critical Marketing, Program & Blog SSR Routes
  const routes = [
    { label: 'Program Landing (/programs/online-mba)', path: '/programs/online-mba', expectSnippet: 'Online MBA' },
    { label: 'Learners Stories (/learners-stories)', path: '/learners-stories', expectSnippet: 'Learners Stories' },
    { label: 'Blogs Index (/blogs)', path: '/blogs', expectSnippet: 'Blogs' },
    {
      label: 'SSR Blog Article',
      path: '/blogs/online-cu-review-2027-fees-courses-placements-honest-verdict',
      expectSnippet: 'Online CU Review 2027',
    },
    { label: 'robots.txt', path: '/robots.txt', expectSnippet: 'Sitemap:' },
    { label: 'sitemap.xml', path: '/sitemap.xml', expectSnippet: '<urlset' },
  ];

  for (const r of routes) {
    try {
      const { response, text, latencyMs } = await timedFetch(`${BASE_URL}${r.path}`);
      const hasSnippet = text.includes(r.expectSnippet);
      const ok = response.status === 200 && hasSnippet;
      record(r.label, ok, response.status, `${latencyMs}ms (contentMatch=${hasSnippet})`);
    } catch (err) {
      record(r.label, false, 'ERR', err.message);
    }
  }

  // 5. Public CMS JSON API
  try {
    const { response, text, latencyMs } = await timedFetch(`${BASE_URL}/api/cms/public`);
    const json = JSON.parse(text || '{}');
    const ok = response.status === 200 && Array.isArray(json.blogs);
    record('Public CMS API (/api/cms/public)', ok, response.status, `${latencyMs}ms`);
  } catch (err) {
    record('Public CMS API (/api/cms/public)', false, 'ERR', err.message);
  }

  // 6. Auth Gate & Path Traversal Security Verification
  try {
    const { response } = await timedFetch(`${BASE_URL}/api/admin/cms/bootstrap`);
    const ok = response.status === 401;
    record('Admin Auth Gate (Unauth -> 401)', ok, response.status, ok ? 'Protected' : 'EXPOSED');
  } catch (err) {
    record('Admin Auth Gate (Unauth -> 401)', false, 'ERR', err.message);
  }

  try {
    const { response } = await timedFetch(`${BASE_URL}/cms-uploads/..%2F..%2Fserver.ts`);
    const ok = response.status === 404 || response.status === 400;
    record('Upload Path Traversal Block', ok, response.status, ok ? 'Blocked' : 'CHECK');
  } catch (err) {
    record('Upload Path Traversal Block', false, 'ERR', err.message);
  }

  // 7. Critical Public Media Assets
  const criticalAssets = [
    '/cuol/1782740446749_chandigarh-university.webp',
    '/cuol/1763121759320_Chandigarh%20University%20mobile.webp',
    '/images/cu_naac_students_1796205254361.webp',
    '/images/cu_online_review_2027_banner.webp',
    '/assets/aistudio/image_a21efa81.png',
  ];
  let brokenAssets = 0;
  for (const assetPath of criticalAssets) {
    try {
      const { response } = await timedFetch(`${BASE_URL}${assetPath}`, { method: 'HEAD' });
      if (response.status !== 200) brokenAssets += 1;
    } catch {
      brokenAssets += 1;
    }
  }
  record(
    'Critical Hero & Blog Images',
    brokenAssets === 0,
    brokenAssets === 0 ? '200 OK' : `${brokenAssets} FAILED`,
    `Checked ${criticalAssets.length} key images (${brokenAssets} failed)`
  );

  // 8. SSL Certificate Check
  await checkSslExpiry(BASE_URL);

  if (REPORT_JSON) {
    console.log(JSON.stringify({ target: BASE_URL, timestamp: new Date().toISOString(), results }, null, 2));
  } else {
    console.log(`### Daily Health & Security Monitor (${BASE_URL})`);
    console.log(`Timestamp: ${new Date().toISOString()}\n`);
    console.log('| Check | Result | Status | Detail |');
    console.log('| --- | --- | --- | --- |');
    for (const item of results) {
      console.log(
        `| ${item.name} | ${item.passed ? 'PASS' : 'FAIL'} | ${item.status} | ${item.detail} |`
      );
    }
  }

  const criticalFailure = results.some((r) => !r.passed && r.critical);
  process.exit(criticalFailure ? 1 : 0);
}

main().catch((err) => {
  console.error('Monitor execution failed:', err);
  process.exit(1);
});
