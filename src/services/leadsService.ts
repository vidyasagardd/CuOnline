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

  const extendedPayload = {
    name: cleanName,
    email: cleanEmail,
    phone: cleanMobile,
    course: cleanCourse,
    qualification: cleanQualification,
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

  const legacyPayload = {
    name: cleanName,
    email: cleanEmail,
    phone: cleanMobile,
    course: cleanCourse,
    message: summaryMessage.slice(0, 1500),
  };

  if (detectedLegacyLeadsSchema) {
    const legacyRes = await supabasePublicLeads
      .from('leads')
      .insert([legacyPayload])
      .select('id')
      .maybeSingle();

    if (!legacyRes.error) {
      recordSent();
      return {
        ok: true,
        leadId: legacyRes.data?.id,
        schemaMode: 'legacy',
      };
    }

    throw new Error(
      legacyRes.error.message || 'Unable to save your enquiry to Supabase right now.'
    );
  }

  // Attempt insert using full centralized schema first
  const { data, error } = await supabasePublicLeads
    .from('leads')
    .insert([extendedPayload])
    .select('id')
    .maybeSingle();

  if (!error) {
    recordSent();
    return {
      ok: true,
      leadId: data?.id,
      schemaMode: 'extended',
    };
  }

  // If central leads table hasn't had leads_migration.sql executed yet (missing column 42703 / PGRST204),
  // insert strictly into verified existing columns (name, email, phone, course, message)
  const errCode = (error as { code?: string }).code || '';
  const errMsg = error.message || '';
  const isMissingColumnError =
    errCode === '42703' ||
    errCode === 'PGRST204' ||
    /column .* does not exist/i.test(errMsg) ||
    /could not find the .* column/i.test(errMsg);

  if (isMissingColumnError) {
    detectedLegacyLeadsSchema = true;
    const legacyRes = await supabasePublicLeads
      .from('leads')
      .insert([legacyPayload])
      .select('id')
      .maybeSingle();

    if (!legacyRes.error) {
      recordSent();
      return {
        ok: true,
        leadId: legacyRes.data?.id,
        schemaMode: 'legacy',
      };
    }

    throw new Error(
      legacyRes.error.message || 'Unable to save your enquiry to Supabase right now.'
    );
  }

  throw new Error(errMsg || 'Unable to save your enquiry to Supabase right now.');
}

async function getAdminAuthHeader(): Promise<string> {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    return `Bearer ${token}`;
  }
  const { data } = await supabase.auth.getSession();
  const supaToken = data.session?.access_token;
  if (supaToken) {
    return `Bearer ${supaToken}`;
  }
  throw new Error('Admin sign-in is required to view or manage student leads.');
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
  const authHeader = await getAdminAuthHeader();
  const qs = new URLSearchParams();
  if (params.university) qs.set('university', params.university);
  if (params.sourceType) qs.set('sourceType', params.sourceType);
  if (params.course) qs.set('course', params.course);
  if (params.status) qs.set('status', params.status);
  if (params.search) qs.set('search', params.search);
  if (params.dateFrom) qs.set('dateFrom', params.dateFrom);
  if (params.dateTo) qs.set('dateTo', params.dateTo);

  const res = await fetch(`/api/admin/leads?${qs.toString()}`, {
    headers: {
      Authorization: authHeader,
    },
  });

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
  const authHeader = await getAdminAuthHeader();
  const res = await fetch(`/api/admin/leads/${encodeURIComponent(String(id))}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: authHeader,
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
  const authHeader = await getAdminAuthHeader();
  const qs = new URLSearchParams();
  if (params.university) qs.set('university', params.university);
  if (params.sourceType) qs.set('sourceType', params.sourceType);
  if (params.course) qs.set('course', params.course);
  if (params.status) qs.set('status', params.status);
  if (params.search) qs.set('search', params.search);
  if (params.dateFrom) qs.set('dateFrom', params.dateFrom);
  if (params.dateTo) qs.set('dateTo', params.dateTo);
  qs.set('format', 'csv');

  const res = await fetch(`/api/admin/leads?${qs.toString()}`, {
    headers: {
      Authorization: authHeader,
    },
  });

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
