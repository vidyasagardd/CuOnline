-- Permanent Blog CMS Storage (with Strict Admin RLS) for Supabase
-- Run this script once in your Supabase SQL Editor:
-- https://supabase.com/dashboard/project/alczjjbvtiepelkttarr/sql

CREATE TABLE IF NOT EXISTS public.cms_posts (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('published', 'draft', 'pending_review', 'scheduled')),
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by TEXT
);

CREATE INDEX IF NOT EXISTS idx_cms_posts_status ON public.cms_posts (status);
CREATE INDEX IF NOT EXISTS idx_cms_posts_slug ON public.cms_posts (slug);
CREATE INDEX IF NOT EXISTS idx_cms_posts_updated_at_desc ON public.cms_posts (updated_at DESC);

CREATE TABLE IF NOT EXISTS public.cms_meta (
  key TEXT PRIMARY KEY CHECK (key IN ('categories', 'authors', 'media', 'settings')),
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by TEXT
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.cms_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cms_meta ENABLE ROW LEVEL SECURITY;

-- Drop any legacy policies cleanly before recreating
DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public' AND tablename IN ('cms_posts', 'cms_meta')
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', pol.policyname, pol.schemaname, pol.tablename);
  END LOOP;
END $$;

-- Helper function returning true ONLY for verified CMS administrator emails / claims
CREATE OR REPLACE FUNCTION public.is_cu_cms_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    lower(coalesce(auth.jwt()->>'email', '')) IN (
      'mrvidhya11@gmail.com',
      'vidyasagarchaurasiya38@gmail.com',
      'vidyasagar.chaurasiya38@gmail.com'
    )
    OR (
      coalesce((auth.jwt()->'app_metadata'->>'approved_by_owner')::boolean, false) = true
      AND coalesce(auth.jwt()->'app_metadata'->>'role', '') = 'cms_admin'
    ),
    false
  );
$$;

REVOKE ALL ON FUNCTION public.is_cu_cms_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_cu_cms_admin() TO anon, authenticated;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON TABLE public.cms_posts, public.cms_meta TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.cms_posts, public.cms_meta TO authenticated;

-- Public visitors can ONLY read published blog posts; drafts/scheduled/pending require admin auth
CREATE POLICY "cms_posts_read_published_or_admin"
  ON public.cms_posts
  FOR SELECT
  TO anon, authenticated
  USING (status = 'published' OR public.is_cu_cms_admin());

CREATE POLICY "cms_posts_admin_insert"
  ON public.cms_posts
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_cu_cms_admin());

CREATE POLICY "cms_posts_admin_update"
  ON public.cms_posts
  FOR UPDATE
  TO authenticated
  USING (public.is_cu_cms_admin())
  WITH CHECK (public.is_cu_cms_admin());

CREATE POLICY "cms_posts_admin_delete"
  ON public.cms_posts
  FOR DELETE
  TO authenticated
  USING (public.is_cu_cms_admin());

-- Public visitors can read categories, authors, and settings; media library requires admin auth
CREATE POLICY "cms_meta_read_public_or_admin"
  ON public.cms_meta
  FOR SELECT
  TO anon, authenticated
  USING (key IN ('categories', 'authors', 'settings') OR public.is_cu_cms_admin());

CREATE POLICY "cms_meta_admin_insert"
  ON public.cms_meta
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_cu_cms_admin());

CREATE POLICY "cms_meta_admin_update"
  ON public.cms_meta
  FOR UPDATE
  TO authenticated
  USING (public.is_cu_cms_admin())
  WITH CHECK (public.is_cu_cms_admin());

CREATE POLICY "cms_meta_admin_delete"
  ON public.cms_meta
  FOR DELETE
  TO authenticated
  USING (public.is_cu_cms_admin());
