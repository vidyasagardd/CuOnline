# Security Summary

**Reviewed Files:** `server.ts`, `src/server/cmsFileStore.ts`, `src/utils/seoScoring.ts`, `src/services/leadsService.ts`, `src/firebase.ts`, `firestore.rules`, `package.json`, `vite.config.ts`, `render.yaml`, `index.html`, `src/App.tsx`, `src/components/HomeOfficialSections.tsx`, `src/components/OfficialFooter.tsx`, `src/components/ProgramLandingPage.tsx`, `src/components/BlogsPage.tsx`, `src/components/admin/AdminBlogEditor.tsx`, `scripts/monitor-health.mjs`, `.github/workflows/daily-monitor-8am-ist.yml`.

**Issues Resolved:**

| Category | Finding | Remediation Applied | File(s) |
| --- | --- | --- | --- |
| HTML / Script Injection | Server-side `sanitizeHtmlServer` relied on a minimal blacklist that allowed `<svg>`, `<math>`, `srcdoc`, `formaction`, and risky URI/style payloads, while client DOMPurify did not enforce `noopener noreferrer` or CSS expression filtering. | Replaced server sanitization with iterative dangerous-element stripping, event-handler removal, CSS expression blocking, and safe URL scheme validation; added a DOMPurify attribute hook and stricter forbidden tags/attributes on the client. | `src/server/cmsFileStore.ts`, `src/utils/seoScoring.ts` |
| Missing Transport & Browser Headers | Express lacked `Content-Security-Policy`, `Strict-Transport-Security`, `Cross-Origin-Opener-Policy`, HTTPS reverse-proxy enforcement, and origin checks on admin state-changing routes. | Enabled HSTS (production), `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin-allow-popups`, comprehensive `Content-Security-Policy` (allowing AI Studio preview framing while blocking arbitrary embeds), HTTPS redirects for custom domains, and admin Origin verification. | `server.ts` |
| Rate Limit & Memory Growth | In-memory rate-limit map `authRateBuckets` had no cleanup sweep, and public/admin CMS read routes lacked per-IP rate limiting. | Added periodic bucket pruning for `authRateBuckets` and added per-IP throttling on `/api/admin/*` and `/api/cms/public` in addition to `/api/leads` and OTP auth endpoints. | `server.ts` |
| Error Trace Exposure & Dev Dependencies | Unhandled Express errors had no safe catch-all handler, and lint/dev packages (`eslint`, `@firebase/eslint-plugin-security-rules`) plus unused `motion` sat in runtime `dependencies`. | Added a final Express error middleware returning generic messages without stack traces, moved dev-only lint tooling to `devDependencies`, removed unused `motion`, and installed `compression`. | `server.ts`, `package.json` |
| Cold Start, Bundle & Asset Bottlenecks | Monolithic 2.06 MB JS bundle, double-downloaded desktop+mobile hero banners, 6.83 MB of unoptimized JPG/PNG images, uncompressed Express responses, and blocking SEO Firestore/Supabase queries on every blog page load. | Split routes/modals/admin CMS via `React.lazy`, added Vite `manualChunks`, compressed showcase images to crisp WebP (~90% smaller), switched hero banner to single `<picture>`, enabled Gzip `compression` + immutable `/assets/*` cache headers, cached CMS file reads in memory, and added 30s/45s TTL caches invalidated on CMS writes. | `src/App.tsx`, `vite.config.ts`, `src/data/cuHomeSectionsData.ts`, `src/data/landingPagesData.ts`, `src/server/cmsFileStore.ts`, `server.ts`, `render.yaml`, `index.html` |

---

## PoC Verification

1. **HTML & Script Sanitization (`src/server/cmsFileStore.ts`, `src/utils/seoScoring.ts`)**
   - **Scenario:** Submitting malicious blog HTML containing `<svg onload="fetch('/steal')">`, `<a href="javascript:alert(1)" target="_blank">Click</a>`, and `<div style="background:url(javascript:alert(1))">` to `POST /api/admin/cms/blogs` (`sanitizeHtmlServer`) and rendering via `prepareArticleContentWithToc` (`sanitizeBlogHtml`).
   - **Verified Behavior:** Server-side `sanitizeHtmlServer` strips `<svg>` entirely, removes event handlers and dangerous CSS `style` values, and rewrites non-allowlisted URI attributes to `#`. Client-side `sanitizeBlogHtml` forbids `<svg>`, `<math>`, `<style>`, `srcdoc`, enforces `rel="noopener noreferrer"` on `target="_blank"` anchors, and strips risky CSS rules.

2. **Authentication, Origin Check & Path Traversal (`server.ts`, `src/server/cmsFileStore.ts`)**
   - **Scenario:** Requesting `GET /api/admin/cms/bootstrap` or `GET /api/admin/leads` without a verified admin token, sending a forged cross-origin `POST /api/admin/cms/blogs` with `Origin: https://untrusted-site.example`, or requesting `GET /cms-uploads/..%2F..%2Fserver.ts`.
   - **Verified Behavior:** Unauthenticated admin endpoints return `401 Unauthorized`; forged cross-origin admin writes are rejected with `403 Forbidden`; traversal filenames fail the strict `[a-zA-Z0-9._-]` + containment check in `resolveUploadedFilePath` and return `404`.

3. **Rate Limiting, Response Compression & Health Probes (`server.ts`, `scripts/monitor-health.mjs`)**
   - **Scenario:** Requesting `/`, `/api/health`, `/api/health/deep`, `/api/cms/public`, and `/sitemap.xml` with `Accept-Encoding: gzip, deflate` and exceeding rate thresholds.
   - **Verified Behavior:** Express compresses eligible payloads via `compression`, returns safe HTTP 200 JSON from `/api/health` and non-secret database/store status from `/api/health/deep`, sets `X-Content-Type-Options: nosniff` + `Content-Security-Policy` + `Referrer-Policy` headers, prunes expired rate buckets cleanly, and blocks excessive bursts with HTTP 429.
