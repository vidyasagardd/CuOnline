import { auth } from '../firebase';
import { supabase, supabasePublicLeads } from '../lib/supabase';
import type { LeadRecord, LeadSourceContext, LeadStatusValue } from '../types/cms';

export interface SubmitLeadInput {
  fullName: string;
  mobile: string;
  email: string;
  qualification?: string;
  course: string;
  consent: boolean;
  sourceContext: LeadSourceContext;
}

export interface SubmitLeadResult {
  ok: true;
  leadId?: string | number;
  schemaMode: 'extended' | 'legacy';
}

const UNIVERSITY_NAME = 'Online Chandigarh';
const UNIVERSITY_SLUG = 'cu';
const RECENT_SUBMISSIONS = new Map<string, number>();
let detectedLegacyLeadsSchema = false;

function getUtmParams(): { utm_source?: string; utm_medium?: string; utm_campaign?: string } {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  return {
    utm_source: params.get('utm_source')?.slice(0, 100) || undefined,
    utm_medium: params.get('utm_medium')?.slice(0, 100) || undefined,
    utm_campaign: params.get('utm_campaign')?.slice(0, 100) || undefined,
  };
}

function formatLegacyMetadataMessage(input: SubmitLeadInput, sourceUrl: string): string {
  const parts = [
    `University: ${UNIVERSITY_NAME} (${UNIVERSITY_SLUG})`,
    `Qualification: ${input.qualification || 'Not Specified'}`,
    `Source Type: ${input.sourceContext.sourceType}`,
    `Source Page: ${input.sourceContext.sourcePage}`,
    `Form: ${input.sourceContext.formName}`,
  ];
  if (input.sourceContext.sourceBlogTitle) {
    parts.push(`Blog Title: ${input.sourceContext.sourceBlogTitle}`);
  }
  if (input.sourceContext.sourceBlogSlug) {
    parts.push(`Blog Slug: ${input.sourceContext.sourceBlogSlug}`);
  }
  if (sourceUrl) {
    parts.push(`URL: ${sourceUrl}`);
  }
  parts.push(`Consent: ${input.consent ? 'Yes' : 'No'}`);
  return parts.join(' | ');
}

export async function submitStudentLead(input: SubmitLeadInput): Promise<SubmitLeadResult> {
  const cleanName = input.fullName.trim().slice(0, 120);
  const cleanMobile = input.mobile.replace(/\D/g, '').slice(0, 10);
  const cleanEmail = input.email.trim().toLowerCase().slice(0, 160);
  const cleanQualification = (input.qualification || '').trim().slice(0, 120) || 'Not Specified';
  const cleanCourse = input.course.trim().slice(0, 120);

  if (cleanName.length < 2) {
    throw new Error('Please enter your full name.');
  }
  if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
    throw new Error('Please enter a valid 10-digit Indian mobile number.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  if (!cleanCourse) {
    throw new Error('Please select your preferred course.');
  }
  if (!input.consent) {
    throw new Error('Please provide consent so a counsellor can contact you.');
  }

  // Client-side duplicate/spam guard (30s window per mobile+course, persisted in sessionStorage)
  const dedupeKey = `${cleanMobile}:${cleanCourse}`;
  let lastSent = RECENT_SUBMISSIONS.get(dedupeKey) || 0;
  try {
    if (typeof sessionStorage !== 'undefined') {
      const stored = Number(sessionStorage.getItem(`cu_lead_${dedupeKey}`) || '0');
      if (stored > lastSent) lastSent = stored;
    }
  } catch {
    // Ignore storage restriction in private browsing
  }
  if (Date.now() - lastSent < 30_000) {
    throw new Error(
      'Your enquiry was already submitted just now. Our counsellor will reach out shortly.'
    );
  }

  const sourceUrl = typeof window !== 'undefined' ? window.location.href.slice(0, 500) : '';
  const utm = getUtmParams();
  const normalizedInput: SubmitLeadInput = {
    ...input,
    fullName: cleanName,
    mobile: cleanMobile,
    email: cleanEmail,
    qualification: cleanQualification,
    course: cleanCourse,
  };
  const summaryMessage = formatLegacyMetadataMessage(normalizedInput, sourceUrl);

  const recordSent = () => {
    const now = Date.now();
    RECENT_SUBMISSIONS.set(dedupeKey, now);
    try {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem(`cu_lead_${dedupeKey}`, String(now));
      }
    } catch {
      // Ignore storage restriction in private browsing
    }
  };

  const websiteSource = 'chandigarhadmission.online';

  const extendedPayload: Record<string, unknown> = {
    name: cleanName,
    email: cleanEmail,
    phone: cleanMobile,
    course: cleanCourse,
    qualification: cleanQualification,
    city: 'Not Specified',
    website_source: websiteSource,
    university_name: UNIVERSITY_NAME,
    university_slug: UNIVERSITY_SLUG,
    source_type: input.sourceContext.sourceType,
    source_page: input.sourceContext.sourcePage.slice(0, 240),
    source_url: sourceUrl,
    source_blog_title: input.sourceContext.sourceBlogTitle?.slice(0, 180) || null,
    source_blog_slug: input.sourceContext.sourceBlogSlug?.slice(0, 128) || null,
    form_name: input.sourceContext.formName.slice(0, 120),
    status: 'New',
    consent: input.consent,
    utm_source: utm.utm_source || null,
    utm_medium: utm.utm_medium || null,
    utm_campaign: utm.utm_campaign || null,
    message: summaryMessage.slice(0, 1500),
  };

  const legacyPayload: Record<string, unknown> = {
    name: cleanName,
    email: cleanEmail,
    phone: cleanMobile,
    course: cleanCourse,
    city: 'Not Specified',
    website_source: websiteSource,
    message: summaryMessage.slice(0, 1500),
  };

  // 1. Try server-side lead intake first (uses SUPABASE_SERVICE_ROLE_KEY when configured to bypass RLS safely)
  let apiRes: Response | null = null;
  try {
    apiRes = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: cleanName,
        mobile: cleanMobile,
        email: cleanEmail,
        qualification: cleanQualification,
        course: cleanCourse,
        websiteSource,
        consent: input.consent,
        sourceContext: input.sourceContext,
        sourceUrl,
        utm,
        message: summaryMessage.slice(0, 1500),
      }),
    });
  } catch {
    apiRes = null;
  }

  if (apiRes) {
    const apiBody = (await apiRes.json().catch(() => ({}))) as {
      ok?: boolean;
      schemaMode?: 'extended' | 'legacy';
      fallbackToClient?: boolean;
      error?: string;
    };

    if (apiRes.ok && apiBody.ok) {
      recordSent();
      return {
        ok: true,
        schemaMode: apiBody.schemaMode || 'extended',
      };
    }

    if (!apiBody.fallbackToClient && (apiRes.status === 400 || apiRes.status === 429)) {
      throw new Error(apiBody.error || 'Please verify your enquiry details and try again.');
    }
  }

  // 2. Direct Supabase REST INSERT (MUST NOT call .select('id') so Prefer: return=minimal avoids SELECT RLS denial)
  const insertLegacyResilient = async (
    client: typeof supabasePublicLeads
  ): Promise<{ ok: true; schemaMode: 'legacy' }> => {
    const currentPayload: Record<string, unknown> = { ...legacyPayload };
    for (let attempt = 0; attempt < 4; attempt++) {
      const res = await client.from('leads').insert([currentPayload]);
      if (!res.error) {
        return { ok: true, schemaMode: 'legacy' };
      }
      const errCode = (res.error as { code?: string }).code || '';
      const errMsg = res.error.message || '';
      const missingColMatch =
        errMsg.match(/could not find the ['"]?([a-z0-9_]+)['"]? column/i) ||
        errMsg.match(/column ['"]?([a-z0-9_]+)['"]? (?:of relation .* )?does not exist/i);
      const isMissingCol = errCode === '42703' || errCode === 'PGRST204' || Boolean(missingColMatch);
      if (isMissingCol && missingColMatch?.[1] && missingColMatch[1] in currentPayload) {
        delete currentPayload[missingColMatch[1]];
        continue;
      }
      throw res.error;
    }
    throw new Error('Unable to save your enquiry to Supabase right now.');
  };

  const insertWithClient = async (
    client: typeof supabasePublicLeads
  ): Promise<{ ok: true; schemaMode: 'extended' | 'legacy' }> => {
    if (detectedLegacyLeadsSchema) {
      return insertLegacyResilient(client);
    }

    const extRes = await client.from('leads').insert([extendedPayload]);
    if (!extRes.error) {
      return { ok: true, schemaMode: 'extended' };
    }

    const errCode = (extRes.error as { code?: string }).code || '';
    const errMsg = extRes.error.message || '';
    const isMissingColumnError =
      errCode === '42703' ||
      errCode === 'PGRST204' ||
      /column .* does not exist/i.test(errMsg) ||
      /could not find the .* column/i.test(errMsg);

    if (isMissingColumnError) {
      detectedLegacyLeadsSchema = true;
      return insertLegacyResilient(client);
    }

    throw extRes.error;
  };

  try {
    const result = await insertWithClient(supabasePublicLeads);
    recordSent();
    return result;
  } catch (anonErr) {
    const errObj = anonErr as { code?: string; message?: string };
    const errCode = errObj?.code || '';
    const errMsg = errObj?.message || '';
    const isRlsError =
      errCode === '42501' || /row-level security policy/i.test(errMsg);

    // If anonymous role is restricted to authenticated inserts in Supabase, retry with active session if present
    if (isRlsError) {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        if (sessionData.session) {
          const authResult = await insertWithClient(supabase);
          recordSent();
          return authResult;
        }
      } catch {
        // Fall through to helpful RLS guidance error below
      }
      throw new Error(
        'Database insert blocked by Supabase RLS policy on table "leads". Please run supabase/leads_migration.sql in your Supabase SQL Editor or set SUPABASE_SERVICE_ROLE_KEY in server secrets.'
      );
    }

    throw new Error(errMsg || 'Unable to save your enquiry to Supabase right now.');
  }
}

async function getAdminAuthHeader(forceRefresh = false): Promise<string> {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken(forceRefresh);
    return `Bearer ${token}`;
  }
  const { data } = await supabase.auth.getSession();
  let session = data.session;
  const expiresAtMs = session?.expires_at ? session.expires_at * 1000 : 0;
  if (session && (forceRefresh || (expiresAtMs > 0 && expiresAtMs - Date.now() < 60_000))) {
    const { data: refreshed } = await supabase.auth.refreshSession();
    if (refreshed.session) {
      session = refreshed.session;
    }
  }
  const supaToken = session?.access_token;
  if (supaToken) {
    return `Bearer ${supaToken}`;
  }
  throw new Error('Admin sign-in is required to view or manage student leads.');
}

async function fetchLeadsWithAuthRetry(
  url: string,
  init: RequestInit = {}
): Promise<Response> {
  const authHeader = await getAdminAuthHeader(false);
  const res = await fetch(url, {
    ...init,
    headers: {
      ...(init.headers || {}),
      Authorization: authHeader,
    },
  });
  if (res.status === 401) {
    const freshHeader = await getAdminAuthHeader(true);
    return fetch(url, {
      ...init,
      headers: {
        ...(init.headers || {}),
        Authorization: freshHeader,
      },
    });
  }
  return res;
}

export interface FetchAdminLeadsParams {
  university?: string;
  sourceType?: string;
  course?: string;
  status?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}

export async function fetchAdminLeads(
  params: FetchAdminLeadsParams = {}
): Promise<{ leads: LeadRecord[]; total: number }> {
  const qs = new URLSearchParams();
  if (params.university) qs.set('university', params.university);
  if (params.sourceType) qs.set('sourceType', params.sourceType);
  if (params.course) qs.set('course', params.course);
  if (params.status) qs.set('status', params.status);
  if (params.search) qs.set('search', params.search);
  if (params.dateFrom) qs.set('dateFrom', params.dateFrom);
  if (params.dateTo) qs.set('dateTo', params.dateTo);

  const res = await fetchLeadsWithAuthRetry(`/api/admin/leads?${qs.toString()}`);

  const payload = (await res.json().catch(() => ({}))) as {
    leads?: LeadRecord[];
    total?: number;
    error?: string;
    code?: string;
  };

  if (!res.ok) {
    const err = new Error(payload.error || `Failed to load leads (${res.status})`);
    (err as Error & { code?: string }).code = payload.code;
    throw err;
  }

  return {
    leads: payload.leads || [],
    total: payload.total ?? (payload.leads?.length || 0),
  };
}

export async function updateAdminLeadStatus(
  id: string | number,
  status: LeadStatusValue,
  notes?: string
): Promise<LeadRecord> {
  const res = await fetchLeadsWithAuthRetry(`/api/admin/leads/${encodeURIComponent(String(id))}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status, notes }),
  });

  const payload = (await res.json().catch(() => ({}))) as {
    lead?: LeadRecord;
    error?: string;
  };
  if (!res.ok || !payload.lead) {
    throw new Error(payload.error || 'Failed to update lead status.');
  }
  return payload.lead;
}

export async function exportAdminLeadsCsv(params: FetchAdminLeadsParams = {}): Promise<void> {
  const qs = new URLSearchParams();
  if (params.university) qs.set('university', params.university);
  if (params.sourceType) qs.set('sourceType', params.sourceType);
  if (params.course) qs.set('course', params.course);
  if (params.status) qs.set('status', params.status);
  if (params.search) qs.set('search', params.search);
  if (params.dateFrom) qs.set('dateFrom', params.dateFrom);
  if (params.dateTo) qs.set('dateTo', params.dateTo);
  qs.set('format', 'csv');

  const res = await fetchLeadsWithAuthRetry(`/api/admin/leads?${qs.toString()}`);

  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(errBody.error || 'CSV export failed.');
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cu-online-leads-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
