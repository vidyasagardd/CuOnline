import { createClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://alczjjbvtiepelkttarr.supabase.co';
const DEFAULT_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_CMtwh5gv9WGvOSKlpUylcg_jlr52Rn9';

function resolveValidSupabaseUrl(raw: unknown): string {
  const candidate = typeof raw === 'string' ? raw.trim() : '';
  if (/^https?:\/\/[a-z0-9.-]+(?::\d+)?(?:\/.*)?$/i.test(candidate)) {
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        // Auto-extract API origin if a Supabase Dashboard URL was pasted into env vars
        const dashboardMatch = parsed.pathname.match(/^\/dashboard\/project\/([a-z0-9_-]+)/i);
        if (parsed.hostname.toLowerCase().endsWith('supabase.com') && dashboardMatch?.[1]) {
          return `https://${dashboardMatch[1].toLowerCase()}.supabase.co`;
        }
        if (parsed.hostname.toLowerCase() === 'supabase.com') {
          return DEFAULT_SUPABASE_URL;
        }
        return parsed.origin;
      }
    } catch {
      // Fall back to default URL below
    }
  }
  return DEFAULT_SUPABASE_URL;
}

function resolveValidPublishableKey(raw: unknown): string {
  const candidate = typeof raw === 'string' ? raw.trim() : '';
  if (
    candidate.length >= 20 &&
    (/^sb_publishable_[A-Za-z0-9_-]+$/.test(candidate) ||
      /^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(candidate))
  ) {
    return candidate;
  }
  return DEFAULT_SUPABASE_PUBLISHABLE_KEY;
}

export const SUPABASE_URL = resolveValidSupabaseUrl(import.meta.env.VITE_SUPABASE_URL);

// Publishable / anon key only — safe for restricted public lead INSERTs & Supabase Auth.
// NEVER place SUPABASE_SERVICE_ROLE_KEY in frontend code.
export const SUPABASE_PUBLISHABLE_KEY = resolveValidPublishableKey(
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

// Persistent client for Owner Admin Auth & password recovery URL handling
export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

// Stateless client for anonymous public website/blog lead form inserts
export const supabasePublicLeads = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});
