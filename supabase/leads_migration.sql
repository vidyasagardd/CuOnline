-- Centralized Student Leads Migration & Hardened RLS for Supabase
-- Run this script once in your Supabase SQL Editor (https://supabase.com/dashboard/project/alczjjbvtiepelkttarr/sql)
-- Safe and idempotent: preserves all existing rows in public.leads.

ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS city TEXT DEFAULT 'Not Specified',
  ADD COLUMN IF NOT EXISTS website_source TEXT DEFAULT 'chandigarhadmission.online',
  ADD COLUMN IF NOT EXISTS qualification TEXT,
  ADD COLUMN IF NOT EXISTS university_name TEXT DEFAULT 'Online Chandigarh',
  ADD COLUMN IF NOT EXISTS university_slug TEXT DEFAULT 'cu',
  ADD COLUMN IF NOT EXISTS source_type TEXT DEFAULT 'website',
  ADD COLUMN IF NOT EXISTS source_page TEXT,
  ADD COLUMN IF NOT EXISTS source_url TEXT,
  ADD COLUMN IF NOT EXISTS source_blog_title TEXT,
  ADD COLUMN IF NOT EXISTS source_blog_slug TEXT,
  ADD COLUMN IF NOT EXISTS form_name TEXT,
  ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'New',
  ADD COLUMN IF NOT EXISTS consent BOOLEAN DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS utm_source TEXT,
  ADD COLUMN IF NOT EXISTS utm_medium TEXT,
  ADD COLUMN IF NOT EXISTS utm_campaign TEXT,
  ADD COLUMN IF NOT EXISTS notes TEXT,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Helpful indexes for centralized multi-university filtering & analytics
CREATE INDEX IF NOT EXISTS idx_leads_university_slug ON public.leads (university_slug);
CREATE INDEX IF NOT EXISTS idx_leads_created_at_desc ON public.leads (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_source_type ON public.leads (source_type);
CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads (status);

-- Enforce Row Level Security (RLS)
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Remove any permissive public SELECT/UPDATE/DELETE policies if previously created
DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'leads'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.leads', pol.policyname);
  END LOOP;
END $$;

-- Ensure anon & authenticated roles have schema/table/sequence insert grants
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT INSERT ON TABLE public.leads TO anon, authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- Allow anonymous & authenticated website visitors to INSERT leads with required fields only.
-- Public visitors CANNOT read, update, or delete student leads.
CREATE POLICY "leads_public_insert_only"
  ON public.leads
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    length(trim(coalesce(name, ''))) >= 2
    AND length(trim(coalesce(email, ''))) >= 5
    AND length(trim(coalesce(phone, ''))) >= 10
  );

-- Note: Admin reads/updates/CSV exports use Supabase service_role strictly on the server
-- (which bypasses RLS safely after verifying the caller's Admin ID token).
