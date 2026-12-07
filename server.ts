import 'dotenv/config';
import compression from 'compression';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { getApps, initializeApp as initializeAdminApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { BLOG_ARTICLES_LIST } from './src/data/landingPagesData.ts';
import {
  getProgramLandingBySlug,
  PROGRAM_LANDING_PAGES,
} from './src/data/programLandingData.ts';
import {
  addServerMediaUrl,
  deleteServerAuthor,
  deleteServerBlog,
  deleteServerCategory,
  deleteServerMediaItem,
  getHiddenBlogIds,
  mergeCmsStores,
  normalizeStoreShape,
  readCmsStore,
  resolveUploadedFilePath,
  sanitizeHtmlServer,
  saveServerCmsSettings,
  saveUploadedMediaBinary,
  slugifyServerCms,
  updateServerBlogStatus,
  upsertServerAuthor,
  upsertServerBlog,
  upsertServerCategory,
  writeCmsStore,
  writeUploadedFileCache,
  type ServerCmsStoreData,
} from './src/server/cmsFileStore.ts';
import type {
  BlogAuthorItem,
  BlogCategoryItem,
  CmsBlogPost,
  CmsSettingsDoc,
  MediaLibraryItem,
} from './src/types/cms.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DEFAULT_SUPABASE_URL = 'https://alczjjbvtiepelkttarr.supabase.co';
const DEFAULT_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_CMtwh5gv9WGvOSKlpUylcg_jlr52Rn9';

function resolveServerSupabaseUrl(): string {
  for (const raw of [process.env.SUPABASE_URL, process.env.VITE_SUPABASE_URL]) {
    const candidate = (raw || '').trim();
    if (/^https?:\/\/[a-z0-9.-]+(?::\d+)?(?:\/.*)?$/i.test(candidate)) {
      try {
        const parsed = new URL(candidate);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
          const dashboardMatch = parsed.pathname.match(/^\/dashboard\/project\/([a-z0-9_-]+)/i);
          if (parsed.hostname.toLowerCase().endsWith('supabase.com') && dashboardMatch?.[1]) {
            return `https://${dashboardMatch[1].toLowerCase()}.supabase.co`;
          }
          if (parsed.hostname.toLowerCase() === 'supabase.com') {
            continue;
          }
          return parsed.origin;
        }
      } catch {
        // Ignore invalid URL and continue
      }
    }
  }
  return DEFAULT_SUPABASE_URL;
}

function resolveServerSupabasePublishableKey(): string {
  for (const raw of [process.env.SUPABASE_ANON_KEY, process.env.VITE_SUPABASE_ANON_KEY]) {
    const candidate = (raw || '').trim();
    if (
      candidate.length >= 20 &&
      (/^sb_publishable_[A-Za-z0-9_-]+$/.test(candidate) ||
        /^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(candidate))
    ) {
      return candidate;
    }
  }
  return DEFAULT_SUPABASE_PUBLISHABLE_KEY;
}

const SUPABASE_URL = resolveServerSupabaseUrl();
const SUPABASE_PUBLISHABLE_KEY = resolveServerSupabasePublishableKey();

const OWNER_APPROVAL_EMAIL = 'vidyasagar.chaurasiya38@gmail.com';
const PRIMARY_ADMIN_EMAILS = [
  'mrvidhya11@gmail.com',
  'vidyasagarchaurasiya38@gmail.com',
  'vidyasagar.chaurasiya38@gmail.com',
];

function normalizeGmailCanonical(email: string): string {
  const clean = email.trim().toLowerCase();
  const atIdx = clean.indexOf('@');
  if (atIdx <= 0) return clean;
  const local = clean.slice(0, atIdx);
  const domain = clean.slice(atIdx + 1);
  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    return `${local.replace(/\./g, '')}@gmail.com`;
  }
  return clean;
}

const CANONICAL_ADMIN_EMAILS = new Set(PRIMARY_ADMIN_EMAILS.map(normalizeGmailCanonical));

function isPrimaryAdminEmailServer(email?: string | null): boolean {
  if (!email) return false;
  return CANONICAL_ADMIN_EMAILS.has(normalizeGmailCanonical(email));
}

const authRateBuckets = new Map<string, number[]>();
let lastRatePruneAt = Date.now();

function checkAuthRateLimit(key: string, maxAttempts: number, windowMs: number): boolean {
  const now = Date.now();
  // Prune expired buckets periodically to prevent unbounded memory growth on long-running servers
  if (now - lastRatePruneAt > 5 * 60_000 || authRateBuckets.size > 2000) {
    lastRatePruneAt = now;
    for (const [bucketKey, timestamps] of authRateBuckets.entries()) {
      const active = timestamps.filter((ts) => now - ts < 15 * 60_000);
      if (active.length === 0) {
        authRateBuckets.delete(bucketKey);
      } else {
        authRateBuckets.set(bucketKey, active);
      }
    }
  }
  const recent = (authRateBuckets.get(key) || []).filter((ts) => now - ts < windowMs);
  if (recent.length >= maxAttempts) {
    authRateBuckets.set(key, recent);
    return false;
  }
  recent.push(now);
  authRateBuckets.set(key, recent);
  return true;
}

function isAllowedAdminOrigin(req: Request): boolean {
  const origin = req.headers.origin;
  if (!origin) return true; // Non-browser / same-origin requests without Origin header rely on Bearer JWT
  try {
    const parsed = new URL(origin);
    const hostHeader = (req.get('host') || '').split(':')[0].toLowerCase();
    const forwardedHost = String(req.headers['x-forwarded-host'] || '')
      .split(',')[0]
      .split(':')[0]
      .trim()
      .toLowerCase();
    const originHost = parsed.hostname.toLowerCase();
    if (originHost === hostHeader || (forwardedHost && originHost === forwardedHost)) return true;
    if (originHost === 'localhost' || originHost === '127.0.0.1') return true;
    if (originHost.endsWith('.onrender.com') || originHost === 'chandigarhadmission.online' || originHost === 'www.chandigarhadmission.online') {
      return parsed.protocol === 'https:';
    }
    if (originHost.endsWith('.aistudio.google.com') || originHost.endsWith('.googleusercontent.com')) {
      return parsed.protocol === 'https:';
    }
    const appUrl = (process.env.APP_URL || process.env.RENDER_EXTERNAL_URL || '').trim();
    if (appUrl && /^https?:\/\//i.test(appUrl) && new URL(appUrl).origin === parsed.origin) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

interface FirebaseConfigFile {
  projectId: string;
  apiKey: string;
  firestoreDatabaseId: string;
}

interface SeoBlogDoc {
  id: string;
  slug: string;
  title: string;
  category: string;
  categorySlug: string;
  date: string;
  author: string;
  excerpt: string;
  featuredImage?: string;
  metaTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
  robotsMeta?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  faqs?: Array<{ question: string; answer: string }>;
  updatedAt?: string;
  publishedAt?: string;
}

function loadFirebaseConfig(): FirebaseConfigFile | null {
  try {
    const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (!fs.existsSync(cfgPath)) return null;
    const raw = fs.readFileSync(cfgPath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<FirebaseConfigFile>;
    if (parsed.projectId && parsed.apiKey && parsed.firestoreDatabaseId) {
      return parsed as FirebaseConfigFile;
    }
  } catch {
    // Graceful fallback
  }
  return null;
}

const firebaseCfg = loadFirebaseConfig();
if (firebaseCfg && getApps().length === 0) {
  // Initialize Firebase Admin SDK strictly for stateless ID token verification (zero IAM required)
  initializeAdminApp({ projectId: firebaseCfg.projectId });
}

function slugifyServer(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
}

function getFirestoreString(
  fields: Record<string, { stringValue?: string } | undefined>,
  key: string
): string | undefined {
  const val = fields[key]?.stringValue;
  return typeof val === 'string' ? val : undefined;
}

const SEO_BLOGS_CACHE_TTL_MS = 45_000;
const PUBLIC_CMS_CACHE_TTL_MS = 30_000;
let seoBlogsCache: { expiresAt: number; data: SeoBlogDoc[] } | null = null;
let publicCmsCache: { expiresAt: number; data: Record<string, unknown> } | null = null;

function invalidatePublicCmsCaches(): void {
  seoBlogsCache = null;
  publicCmsCache = null;
}

async function fetchPublicBlogsForSeo(): Promise<SeoBlogDoc[]> {
  if (seoBlogsCache && Date.now() < seoBlogsCache.expiresAt) {
    return seoBlogsCache.data;
  }
  const cacheAndReturn = (list: SeoBlogDoc[]): SeoBlogDoc[] => {
    seoBlogsCache = { expiresAt: Date.now() + SEO_BLOGS_CACHE_TTL_MS, data: list };
    return list;
  };
  const defaults: SeoBlogDoc[] = BLOG_ARTICLES_LIST.map((b) => ({
    id: b.id,
    slug: b.id,
    title: b.title,
    category: b.category,
    categorySlug: slugifyServer(b.category),
    date: b.date,
    author: b.author,
    excerpt: b.excerpt,
    featuredImage: b.featuredImage,
    ogImage: b.featuredImage,
    metaTitle: b.metaTitle,
    metaDescription: b.metaDescription,
    publishedAt: b.createdAt,
    updatedAt: b.updatedAt || b.createdAt,
    faqs: b.faqs,
  }));

  await ensureCloudStoreHydrated(false);
  const currentStore = readCmsStore();
  const supaPublic = await readSupabasePublicCms();
  const hiddenSet = new Set(getHiddenBlogIds(currentStore, supaPublic.nonPublishedIds));

  const serverPublished: SeoBlogDoc[] = currentStore.blogs
    .filter((b) => b.status === 'published' && !hiddenSet.has(b.id))
    .map((b) => ({
      id: b.id,
      slug: b.slug || b.id,
      title: b.title,
      category: b.category,
      categorySlug: b.categorySlug || slugifyServer(b.category),
      date: b.date,
      author: b.author,
      excerpt: b.excerpt,
      featuredImage: b.featuredImage,
      metaTitle: b.metaTitle,
      metaDescription: b.metaDescription,
      canonicalUrl: b.canonicalUrl,
      robotsMeta: b.robotsMeta,
      ogTitle: b.ogTitle,
      ogDescription: b.ogDescription,
      ogImage: b.ogImage,
      publishedAt: b.publishedAt,
      updatedAt: b.updatedAt,
      faqs: b.faqs,
    }));

  const supaPublished: SeoBlogDoc[] = supaPublic.blogs
    .filter((b) => !hiddenSet.has(b.id))
    .map((b) => ({
      id: b.id,
      slug: b.slug || b.id,
      title: b.title,
      category: b.category,
      categorySlug: b.categorySlug || slugifyServer(b.category),
      date: b.date,
      author: b.author,
      excerpt: b.excerpt,
      featuredImage: b.featuredImage,
      metaTitle: b.metaTitle,
      metaDescription: b.metaDescription,
      canonicalUrl: b.canonicalUrl,
      robotsMeta: b.robotsMeta,
      ogTitle: b.ogTitle,
      ogDescription: b.ogDescription,
      ogImage: b.ogImage,
      publishedAt: b.publishedAt,
      updatedAt: b.updatedAt,
      faqs: b.faqs,
    }));

  const mergeWithServerAndDefaults = (firestoreBlogs: SeoBlogDoc[]): SeoBlogDoc[] => {
    const mergedMap = new Map<string, SeoBlogDoc>();
    const sourceTag = new Map<string, 'default' | 'cloud'>();
    for (const d of defaults) {
      if (hiddenSet.has(d.id)) continue;
      mergedMap.set(d.id, d);
      sourceTag.set(d.id, 'default');
    }
    const upsertCloud = (candidate: SeoBlogDoc) => {
      const existing = mergedMap.get(candidate.id);
      if (!existing || sourceTag.get(candidate.id) === 'default') {
        mergedMap.set(candidate.id, candidate);
        sourceTag.set(candidate.id, 'cloud');
        return;
      }
      const nextTs = Date.parse(candidate.updatedAt || candidate.publishedAt || '') || 0;
      const curTs = Date.parse(existing.updatedAt || existing.publishedAt || '') || 0;
      if (nextTs > curTs) {
        mergedMap.set(candidate.id, candidate);
      }
    };
    for (const fsBlog of firestoreBlogs) upsertCloud(fsBlog);
    for (const sbBlog of supaPublished) upsertCloud(sbBlog);
    for (const srvBlog of serverPublished) {
      const existing = mergedMap.get(srvBlog.id);
      if (!existing || sourceTag.get(srvBlog.id) === 'default') {
        mergedMap.set(srvBlog.id, srvBlog);
      } else {
        const srvTs = Date.parse(srvBlog.updatedAt || srvBlog.publishedAt || '') || 0;
        const cloudTs = Date.parse(existing.updatedAt || existing.publishedAt || '') || 0;
        if (srvTs > cloudTs + 2000) {
          mergedMap.set(srvBlog.id, srvBlog);
        }
      }
    }
    for (const hiddenId of hiddenSet) {
      if (!serverPublished.some((b) => b.id === hiddenId) && !supaPublished.some((b) => b.id === hiddenId)) {
        mergedMap.delete(hiddenId);
      }
    }
    return Array.from(mergedMap.values());
  };

  if (!firebaseCfg) return cacheAndReturn(mergeWithServerAndDefaults([]));

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      firebaseCfg.projectId
    )}/databases/${encodeURIComponent(
      firebaseCfg.firestoreDatabaseId
    )}/documents:runQuery?key=${encodeURIComponent(firebaseCfg.apiKey)}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'blogs' }],
          where: {
            fieldFilter: {
              field: { fieldPath: 'status' },
              op: 'EQUAL',
              value: { stringValue: 'published' },
            },
          },
        },
      }),
    });
    clearTimeout(timeoutId);

    if (!res.ok) return cacheAndReturn(mergeWithServerAndDefaults([]));
    const rows = (await res.json()) as Array<{
      document?: {
        name: string;
        fields?: Record<
          string,
          {
            stringValue?: string;
            timestampValue?: string;
            arrayValue?: {
              values?: Array<{
                stringValue?: string;
                mapValue?: { fields?: Record<string, { stringValue?: string }> };
              }>;
            };
          }
        >;
      };
    }>;

    const firestoreBlogs: SeoBlogDoc[] = [];
    for (const row of rows) {
      const docObj = row.document;
      if (!docObj || !docObj.fields) continue;
      const id = docObj.name.split('/').pop() || '';
      if (!id) continue;
      const f = docObj.fields;
      const category = getFirestoreString(f, 'category') || 'Career Strategy';
      const faqs = (f.faqs?.arrayValue?.values || [])
        .map((v) => ({
          question: v.mapValue?.fields?.question?.stringValue || '',
          answer: v.mapValue?.fields?.answer?.stringValue || '',
        }))
        .filter((x) => x.question && x.answer);

      firestoreBlogs.push({
        id,
        slug: getFirestoreString(f, 'slug') || id,
        title: getFirestoreString(f, 'title') || '',
        category,
        categorySlug: getFirestoreString(f, 'categorySlug') || slugifyServer(category),
        date: getFirestoreString(f, 'date') || '',
        author: getFirestoreString(f, 'author') || 'Chandigarh University Online',
        excerpt: getFirestoreString(f, 'excerpt') || '',
        featuredImage: getFirestoreString(f, 'featuredImage'),
        metaTitle: getFirestoreString(f, 'metaTitle'),
        metaDescription: getFirestoreString(f, 'metaDescription'),
        canonicalUrl: getFirestoreString(f, 'canonicalUrl'),
        robotsMeta: getFirestoreString(f, 'robotsMeta'),
        ogTitle: getFirestoreString(f, 'ogTitle'),
        ogDescription: getFirestoreString(f, 'ogDescription'),
        ogImage: getFirestoreString(f, 'ogImage'),
        publishedAt: getFirestoreString(f, 'publishedAt'),
        updatedAt: f.updatedAt?.timestampValue,
        faqs,
      });
    }

    return cacheAndReturn(mergeWithServerAndDefaults(firestoreBlogs));
  } catch {
    return cacheAndReturn(mergeWithServerAndDefaults([]));
  }
}

interface VerifiedAdminSession {
  uid: string;
  email: string;
  provider: 'firebase' | 'supabase';
  token: string;
}

async function verifyAdminRequest(
  req: Request
): Promise<VerifiedAdminSession | null> {
  const header = req.headers.authorization || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const token = match[1].trim();
  if (!token) return null;

  // 1. Try Firebase ID token verification (owner-only)
  if (firebaseCfg) {
    try {
      const decoded = await getAdminAuth().verifyIdToken(token);
      if (decoded.email_verified && decoded.email) {
        const emailLower = decoded.email.toLowerCase();
        if (isPrimaryAdminEmailServer(emailLower)) {
          return { uid: decoded.uid, email: emailLower, provider: 'firebase', token };
        }
      }
    } catch {
      // Not a valid Firebase ID token; fall through to Supabase Auth verification
    }
  }

  // 2. Try Supabase Auth JWT verification via /auth/v1/user (owner-only)
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      method: 'GET',
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!res.ok) return null;
    const user = (await res.json()) as {
      id?: string;
      email?: string;
      email_confirmed_at?: string | null;
      confirmed_at?: string | null;
      app_metadata?: { role?: string; approved_by_owner?: boolean };
    };
    const emailLower = (user.email || '').trim().toLowerCase();
    const isConfirmed = Boolean(user.email_confirmed_at || user.confirmed_at);
    const isAuthorizedAdmin =
      isPrimaryAdminEmailServer(emailLower) ||
      (user.app_metadata?.approved_by_owner === true &&
        user.app_metadata?.role === 'cms_admin');
    if (user.id && emailLower && isConfirmed && isAuthorizedAdmin) {
      return { uid: user.id, email: emailLower, provider: 'supabase', token };
    }
    return null;
  } catch {
    return null;
  }
}

function getServerSupabaseClient() {
  const raw = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim().replace(/^["']|["']$/g, '');
  if (!raw || raw.length < 20 || /^MY_/i.test(raw)) return null;
  return createClient(SUPABASE_URL, raw, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function getPublicSupabaseClient() {
  return createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function getSupabaseCmsWriterClient(adminUser: VerifiedAdminSession) {
  const serviceClient = getServerSupabaseClient();
  if (serviceClient) return serviceClient;
  if (adminUser.provider === 'supabase' && adminUser.token) {
    return createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      global: { headers: { Authorization: `Bearer ${adminUser.token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return null;
}

async function readSupabasePublicCms(): Promise<{
  blogs: CmsBlogPost[];
  nonPublishedIds: string[];
  categories: BlogCategoryItem[];
  authors: BlogAuthorItem[];
  settings: CmsSettingsDoc | null;
  tableReady: boolean;
}> {
  const serviceClient = getServerSupabaseClient();
  const client = serviceClient || getPublicSupabaseClient();
  try {
    const postsQuery = serviceClient
      ? client.from('cms_posts').select('id, status, data')
      : client.from('cms_posts').select('id, status, data').eq('status', 'published');
    const [postsRes, metaRes] = await Promise.all([
      postsQuery,
      client.from('cms_meta').select('key, data').in('key', ['categories', 'authors', 'settings']),
    ]);
    if (postsRes.error) {
      return {
        blogs: [],
        nonPublishedIds: [],
        categories: [],
        authors: [],
        settings: null,
        tableReady: false,
      };
    }
    const blogs: CmsBlogPost[] = [];
    const nonPublishedIds: string[] = [];
    for (const r of (postsRes.data || []) as Array<{ id?: string; status?: string; data?: unknown }>) {
      const b = r.data as CmsBlogPost | undefined;
      const effectiveStatus = r.status || b?.status;
      if (effectiveStatus && effectiveStatus !== 'published') {
        if (r.id) nonPublishedIds.push(String(r.id));
        if (b?.id && b.id !== r.id) nonPublishedIds.push(b.id);
        continue;
      }
      if (b && b.id && b.title) {
        blogs.push(b);
      }
    }
    let categories: BlogCategoryItem[] = [];
    let authors: BlogAuthorItem[] = [];
    let settings: CmsSettingsDoc | null = null;
    if (!metaRes.error && Array.isArray(metaRes.data)) {
      for (const row of metaRes.data as Array<{ key: string; data: unknown }>) {
        if (row.key === 'categories' && Array.isArray(row.data)) {
          categories = row.data as BlogCategoryItem[];
        } else if (row.key === 'authors' && Array.isArray(row.data)) {
          authors = row.data as BlogAuthorItem[];
        } else if (row.key === 'settings' && row.data && typeof row.data === 'object' && 'universityName' in row.data) {
          settings = row.data as CmsSettingsDoc;
        }
      }
    }
    return { blogs, nonPublishedIds, categories, authors, settings, tableReady: true };
  } catch {
    return {
      blogs: [],
      nonPublishedIds: [],
      categories: [],
      authors: [],
      settings: null,
      tableReady: false,
    };
  }
}

async function loadAdminCmsWithSupabase(
  adminUser: VerifiedAdminSession
): Promise<{ store: ServerCmsStoreData; supabaseCmsReady: boolean }> {
  const localStore = readCmsStore();
  const writer = getSupabaseCmsWriterClient(adminUser);
  if (!writer) {
    return { store: localStore, supabaseCmsReady: false };
  }
  try {
    const [postsRes, metaRes] = await Promise.all([
      writer.from('cms_posts').select('data'),
      writer.from('cms_meta').select('key, data'),
    ]);
    if (postsRes.error) {
      return { store: localStore, supabaseCmsReady: false };
    }
    const deletedSet = new Set(localStore.deletedBlogIds);
    const mergedBlogs = new Map<string, CmsBlogPost>();
    for (const b of localStore.blogs) {
      if (!deletedSet.has(b.id)) mergedBlogs.set(b.id, b);
    }
    for (const row of (postsRes.data || []) as Array<{ data?: CmsBlogPost }>) {
      const sbBlog = row.data;
      if (!sbBlog || !sbBlog.id || deletedSet.has(sbBlog.id)) continue;
      const prev = mergedBlogs.get(sbBlog.id);
      const sbTs = Date.parse(sbBlog.updatedAt || sbBlog.publishedAt || sbBlog.createdAt || '') || 0;
      const prevTs = prev ? Date.parse(prev.updatedAt || prev.publishedAt || prev.createdAt || '') || 0 : -1;
      if (!prev || sbTs >= prevTs) {
        mergedBlogs.set(sbBlog.id, sbBlog);
      }
    }

    let categories = [...localStore.categories];
    let authors = [...localStore.authors];
    let media = [...localStore.media];
    let settings = localStore.settings;

    if (!metaRes.error && Array.isArray(metaRes.data)) {
      for (const row of metaRes.data as Array<{ key: string; data: unknown }>) {
        if (row.key === 'categories' && Array.isArray(row.data) && row.data.length > 0) {
          const bySlug = new Map<string, BlogCategoryItem>();
          for (const c of categories) bySlug.set(c.slug, c);
          for (const c of row.data as BlogCategoryItem[]) bySlug.set(c.slug, c);
          categories = Array.from(bySlug.values());
        } else if (row.key === 'authors' && Array.isArray(row.data) && row.data.length > 0) {
          const byId = new Map<string, BlogAuthorItem>();
          for (const a of authors) byId.set(a.id, a);
          for (const a of row.data as BlogAuthorItem[]) byId.set(a.id, a);
          authors = Array.from(byId.values());
        } else if (row.key === 'media' && Array.isArray(row.data) && row.data.length > 0) {
          const byId = new Map<string, MediaLibraryItem>();
          for (const m of media) byId.set(m.id, m);
          for (const m of row.data as MediaLibraryItem[]) byId.set(m.id, m);
          media = Array.from(byId.values());
        } else if (row.key === 'settings' && row.data && typeof row.data === 'object' && 'universityName' in row.data) {
          settings = row.data as CmsSettingsDoc;
        }
      }
    }

    const combined: ServerCmsStoreData = {
      blogs: Array.from(mergedBlogs.values()),
      deletedBlogIds: localStore.deletedBlogIds,
      categories,
      authors,
      media,
      settings,
    };
    writeCmsStore(combined);
    return { store: combined, supabaseCmsReady: true };
  } catch {
    return { store: localStore, supabaseCmsReady: false };
  }
}

async function syncBlogToSupabase(
  adminUser: VerifiedAdminSession,
  blog: CmsBlogPost
): Promise<boolean> {
  const writer = getSupabaseCmsWriterClient(adminUser);
  if (!writer) return false;
  try {
    const { error } = await writer.from('cms_posts').upsert(
      {
        id: blog.id,
        slug: blog.slug || blog.id,
        status: blog.status,
        data: blog,
        updated_at: new Date().toISOString(),
        updated_by: adminUser.email,
      },
      { onConflict: 'id' }
    );
    return !error;
  } catch {
    return false;
  }
}

async function deleteBlogFromSupabase(
  adminUser: VerifiedAdminSession,
  id: string
): Promise<boolean> {
  const writer = getSupabaseCmsWriterClient(adminUser);
  if (!writer) return false;
  try {
    const { error } = await writer.from('cms_posts').delete().eq('id', id);
    return !error;
  } catch {
    return false;
  }
}

async function syncMetaToSupabase(
  adminUser: VerifiedAdminSession,
  key: 'categories' | 'authors' | 'media' | 'settings',
  data: unknown
): Promise<boolean> {
  const writer = getSupabaseCmsWriterClient(adminUser);
  if (!writer) return false;
  try {
    const sanitizedData =
      key === 'authors' && Array.isArray(data)
        ? (data as BlogAuthorItem[]).map(({ email: _omit, ...publicAuthor }) => publicAuthor)
        : data;
    const { error } = await writer.from('cms_meta').upsert(
      {
        key,
        data: sanitizedData,
        updated_at: new Date().toISOString(),
        updated_by: adminUser.email,
      },
      { onConflict: 'key' }
    );
    return !error;
  } catch {
    return false;
  }
}

const SUPABASE_CMS_BUCKET = 'cu-cms-private';
const SUPABASE_CMS_STORE_PATH = 'cms-state/store.json';
let cloudBucketVerifiedAt = 0;
let cloudHydratedOnce = false;
let cloudHydrateInFlight: Promise<boolean> | null = null;
let cloudStorageReadyFlag = false;

async function ensureSupabaseCmsBucket(): Promise<boolean> {
  const sb = getServerSupabaseClient();
  if (!sb) {
    cloudStorageReadyFlag = false;
    return false;
  }
  if (Date.now() - cloudBucketVerifiedAt < 10 * 60_000) {
    cloudStorageReadyFlag = true;
    return true;
  }
  try {
    const { data, error } = await sb.storage.getBucket(SUPABASE_CMS_BUCKET);
    if (!error && data) {
      cloudBucketVerifiedAt = Date.now();
      cloudStorageReadyFlag = true;
      return true;
    }
    const { error: createErr } = await sb.storage.createBucket(SUPABASE_CMS_BUCKET, {
      public: false,
    });
    if (!createErr || /already exists|duplicate/i.test(createErr.message || '')) {
      cloudBucketVerifiedAt = Date.now();
      cloudStorageReadyFlag = true;
      return true;
    }
  } catch {
    // Fall through to false
  }
  cloudStorageReadyFlag = false;
  return false;
}

async function downloadStoreFromSupabaseCloud(): Promise<{
  store: ServerCmsStoreData | null;
  ready: boolean;
}> {
  const sb = getServerSupabaseClient();
  if (!sb) return { store: null, ready: false };
  const bucketOk = await ensureSupabaseCmsBucket();
  if (!bucketOk) return { store: null, ready: false };

  try {
    const { data, error } = await sb.storage
      .from(SUPABASE_CMS_BUCKET)
      .download(SUPABASE_CMS_STORE_PATH);
    if (error || !data) {
      const msg = String(error?.message || '').toLowerCase();
      const status = String((error as { statusCode?: string | number })?.statusCode || '');
      if (status === '404' || msg.includes('not found') || msg.includes('object not found')) {
        return { store: null, ready: true };
      }
      return { store: null, ready: true };
    }
    const raw = await data.text();
    const parsed = JSON.parse(raw) as Partial<ServerCmsStoreData>;
    return { store: normalizeStoreShape(parsed), ready: true };
  } catch {
    return { store: null, ready: true };
  }
}

async function persistStoreToSupabaseCloud(store: ServerCmsStoreData): Promise<boolean> {
  const sb = getServerSupabaseClient();
  if (!sb) return false;
  const bucketOk = await ensureSupabaseCmsBucket();
  if (!bucketOk) return false;
  try {
    const payload = Buffer.from(JSON.stringify(normalizeStoreShape(store)), 'utf8');
    const { error } = await sb.storage
      .from(SUPABASE_CMS_BUCKET)
      .upload(SUPABASE_CMS_STORE_PATH, payload, {
        upsert: true,
        contentType: 'application/json',
        cacheControl: '0',
      });
    if (!error) {
      cloudStorageReadyFlag = true;
      return true;
    }
  } catch {
    // Ignore transient failure
  }
  return false;
}

async function ensureCloudStoreHydrated(force = false): Promise<boolean> {
  if (!force && cloudHydratedOnce) return cloudStorageReadyFlag;
  if (cloudHydrateInFlight) return cloudHydrateInFlight;

  cloudHydrateInFlight = (async () => {
    try {
      const { store: cloudStore, ready } = await downloadStoreFromSupabaseCloud();
      cloudStorageReadyFlag = ready;
      cloudHydratedOnce = true;
      if (!ready) return false;

      const localStore = readCmsStore();
      if (cloudStore) {
        const merged = mergeCmsStores(localStore, cloudStore);
        writeCmsStore(merged);
        const localHasNewerData =
          merged.blogs.length !== cloudStore.blogs.length ||
          merged.deletedBlogIds.length !== cloudStore.deletedBlogIds.length ||
          merged.categories.length !== cloudStore.categories.length ||
          merged.authors.length !== cloudStore.authors.length ||
          merged.media.length !== cloudStore.media.length;
        if (localHasNewerData) {
          await persistStoreToSupabaseCloud(merged);
        }
      } else if (
        localStore.blogs.length > 0 ||
        localStore.deletedBlogIds.length > 0 ||
        localStore.categories.length > 0 ||
        localStore.authors.length > 0 ||
        localStore.media.length > 0 ||
        Boolean(localStore.settings)
      ) {
        await persistStoreToSupabaseCloud(localStore);
      }
      return true;
    } catch {
      return cloudStorageReadyFlag;
    } finally {
      cloudHydrateInFlight = null;
    }
  })();

  return cloudHydrateInFlight;
}

async function uploadMediaBinaryToCloud(
  fileName: string,
  buffer: Buffer,
  mimeType: string
): Promise<boolean> {
  const sb = getServerSupabaseClient();
  if (!sb) return false;
  if (!(await ensureSupabaseCmsBucket())) return false;
  try {
    const { error } = await sb.storage
      .from(SUPABASE_CMS_BUCKET)
      .upload(`uploads/${fileName}`, buffer, {
        upsert: true,
        contentType: mimeType,
        cacheControl: '31536000',
      });
    return !error;
  } catch {
    return false;
  }
}

async function downloadMediaBinaryFromCloud(
  fileName: string
): Promise<{ filePath: string; mimeType: string } | null> {
  const sb = getServerSupabaseClient();
  if (!sb) return null;
  if (!(await ensureSupabaseCmsBucket())) return null;
  try {
    const { data, error } = await sb.storage
      .from(SUPABASE_CMS_BUCKET)
      .download(`uploads/${fileName}`);
    if (error || !data) return null;
    const arrayBuf = await data.arrayBuffer();
    const buf = Buffer.from(arrayBuf);
    return writeUploadedFileCache(fileName, buf);
  } catch {
    return null;
  }
}

async function deleteMediaBinaryFromCloud(fileName: string): Promise<void> {
  const sb = getServerSupabaseClient();
  if (!sb) return;
  try {
    await sb.storage.from(SUPABASE_CMS_BUCKET).remove([`uploads/${fileName}`]);
  } catch {
    // Non-fatal
  }
}

function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeCsvCell(val: unknown): string {
  const s = val === null || val === undefined ? '' : String(val);
  // Prevent CSV formula injection
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

function getBaseUrl(req: Request): string {
  const envUrl = (process.env.APP_URL || process.env.RENDER_EXTERNAL_URL || '').trim();
  if (envUrl && envUrl !== 'MY_APP_URL' && /^https?:\/\//i.test(envUrl)) {
    return envUrl.replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'https';
  const host = req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

interface SeoRenderResult {
  html: string;
  statusCode: number;
  robots: string;
}

async function injectSeoMeta(
  html: string,
  req: Request,
  pathname: string
): Promise<SeoRenderResult> {
  const baseUrl = getBaseUrl(req);
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';
  let title = 'Online Chandigarh';
  let description =
    'Explore Online Chandigarh University—UGC-approved online degrees designed for flexible learning, expert faculty, and strong career support. Apply now to upgrade your future.';
  let ogType = 'website';
  let robots = 'index, follow';
  let ogImage = '';
  let canonicalUrl: string | null = `${baseUrl}${normalizedPath === '/' ? '' : normalizedPath}`;
  let statusCode = 200;
  let jsonLdScript = '';

  if (normalizedPath === '/') {
    const orgSchema = {
      '@context': 'https://schema.org',
      '@type': 'EducationalOrganization',
      name: 'Online Chandigarh University',
      url: `${baseUrl}/`,
      description,
    };
    const safeOrgJsonLd = JSON.stringify(orgSchema).replace(/<\/script/gi, '<\\/script');
    jsonLdScript = `<script id="cuol-blog-jsonld" type="application/ld+json">${safeOrgJsonLd}</script>`;
  } else if (normalizedPath === '/admin' || normalizedPath.startsWith('/admin/')) {
    title = 'CMS Admin Portal | Online Chandigarh';
    description = 'Online Chandigarh University Blog CMS & Lead Management Portal.';
    robots = 'noindex, nofollow';
    canonicalUrl = null;
  } else if (normalizedPath === '/learners-stories') {
    title = 'Learners Stories | Online Chandigarh University';
    description =
      'Read verified alumni reviews and career success stories from Online Chandigarh University MBA, BBA, BCA, MCA, BA/MA JMC, and M.Sc. graduates.';
  } else if (normalizedPath.startsWith('/programs/')) {
    const slug = normalizedPath.slice('/programs/'.length).trim();
    const matchedProgram = getProgramLandingBySlug(slug);
    if (matchedProgram) {
      title = matchedProgram.metaTitle;
      description = matchedProgram.metaDescription;
      ogImage = `${baseUrl}${matchedProgram.heroImage}`;
      canonicalUrl = `${baseUrl}/programs/${matchedProgram.slug}`;

      const schemas: object[] = [
        {
          '@context': 'https://schema.org',
          '@type': 'Course',
          name: matchedProgram.title,
          description: matchedProgram.metaDescription,
          provider: {
            '@type': 'EducationalOrganization',
            name: 'Chandigarh University Online',
            sameAs: `${baseUrl}/`,
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: matchedProgram.shortName,
              item: canonicalUrl,
            },
          ],
        },
      ];

      if (matchedProgram.faqs.length > 0) {
        schemas.push({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: matchedProgram.faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        });
      }

      const safeProgramJsonLd = JSON.stringify(schemas).replace(/<\/script/gi, '<\\/script');
      jsonLdScript = `<script id="cuol-blog-jsonld" type="application/ld+json">${safeProgramJsonLd}</script>`;
    } else {
      statusCode = 404;
      title = 'Program Not Found | Online Chandigarh';
      description = 'The requested online degree program page could not be found.';
      robots = 'noindex, nofollow';
      canonicalUrl = null;
    }
  } else if (normalizedPath === '/blogs') {
    title = 'Blogs & Career Insights | Online Chandigarh University';
    description =
      'Explore career guides, interview prep, finance credentials, and UGC-DEB online degree updates from Chandigarh University Online.';
  } else if (normalizedPath.startsWith('/blogs/category/')) {
    const catSlug = normalizedPath.slice('/blogs/category/'.length);
    if (!catSlug) {
      statusCode = 404;
      robots = 'noindex, nofollow';
      canonicalUrl = null;
      title = 'Category Not Found | Online Chandigarh';
    } else {
      title = `${catSlug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())} Blogs | Online Chandigarh`;
      canonicalUrl = `${baseUrl}/blogs/category/${catSlug}`;
    }
  } else if (normalizedPath.startsWith('/blogs/')) {
    const slug = normalizedPath.slice('/blogs/'.length);
    const blogs = await fetchPublicBlogsForSeo();
    const matched = blogs.find((b) => b.slug === slug || b.id === slug);
    if (matched) {
      title = matched.metaTitle || `${matched.title} | Online Chandigarh`;
      description = matched.metaDescription || matched.excerpt;
      ogType = 'article';
      robots = matched.robotsMeta || 'index, follow';
      const rawOgImg = matched.ogImage || matched.featuredImage || '';
      ogImage =
        rawOgImg.startsWith('/') && !rawOgImg.startsWith('//')
          ? `${baseUrl}${rawOgImg}`
          : rawOgImg;
      canonicalUrl = matched.canonicalUrl || `${baseUrl}/blogs/${matched.slug}`;

      const schemas: object[] = [
        {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: matched.title,
          description,
          image: ogImage ? [ogImage] : undefined,
          author: { '@type': 'Person', name: matched.author },
          publisher: { '@type': 'Organization', name: 'Chandigarh University Online' },
          mainEntityOfPage: canonicalUrl,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
            { '@type': 'ListItem', position: 2, name: 'Blogs', item: `${baseUrl}/blogs` },
            {
              '@type': 'ListItem',
              position: 3,
              name: matched.category,
              item: `${baseUrl}/blogs/category/${matched.categorySlug}`,
            },
            { '@type': 'ListItem', position: 4, name: matched.title, item: canonicalUrl },
          ],
        },
      ];

      if (matched.faqs && matched.faqs.length > 0) {
        schemas.push({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: matched.faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        });
      }

      const safeJsonLd = JSON.stringify(schemas).replace(/<\/script/gi, '<\\/script');
      jsonLdScript = `<script id="cuol-blog-jsonld" type="application/ld+json">${safeJsonLd}</script>`;
    } else {
      statusCode = 404;
      title = 'Article Not Found | Online Chandigarh';
      description = 'This blog article does not exist or has not been published yet.';
      robots = 'noindex, nofollow';
      canonicalUrl = null;
    }
  } else {
    statusCode = 404;
    title = 'Page Not Found | Online Chandigarh';
    description = 'The requested page could not be found on Online Chandigarh University.';
    robots = 'noindex, nofollow';
    canonicalUrl = null;
  }

  let updated = html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlAttr(title)}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${escapeHtmlAttr(description)}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${escapeHtmlAttr(title)}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${escapeHtmlAttr(description)}" />`
    )
    .replace(
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:type" content="${escapeHtmlAttr(ogType)}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${escapeHtmlAttr(title)}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${escapeHtmlAttr(description)}" />`
    );

  const extraHead = [
    canonicalUrl ? `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />` : '',
    `<meta name="robots" content="${escapeHtmlAttr(robots)}" />`,
    canonicalUrl ? `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />` : '',
    ogImage ? `<meta property="og:image" content="${escapeHtmlAttr(ogImage)}" />` : '',
    jsonLdScript,
  ]
    .filter(Boolean)
    .join('\n    ');

  updated = updated.replace('</head>', `    ${extraHead}\n  </head>`);
  return { html: updated, statusCode, robots };
}

async function startServer(): Promise<void> {
  const app = express();
  const isProduction = process.env.NODE_ENV === 'production' || process.env.RENDER === 'true';
  app.disable('x-powered-by');
  app.set('trust proxy', true);

  // Enable gzip/deflate compression for HTML, JSON, CSS, JS, and XML responses
  app.use(compression({ threshold: 1024 }));

  // Force HTTPS on public custom domains behind reverse proxy (exempt health probes & localhost)
  app.use((req: Request, res: Response, next: NextFunction) => {
    const isHealthProbe =
      req.path === '/api/health' || req.path === '/healthz' || req.path === '/api/health/deep';
    if (isProduction && !isHealthProbe) {
      const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
      const host = (req.get('host') || '').toLowerCase();
      const isLocal = host.startsWith('localhost') || host.startsWith('127.0.0.1');
      if (forwardedProto === 'http' && host && !isLocal) {
        res.redirect(301, `https://${host}${req.originalUrl}`);
        return;
      }
    }
    next();
  });

  // Comprehensive Security Headers
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    if (isProduction) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://apis.google.com https://www.gstatic.com https://www.googletagmanager.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' data: https://fonts.gstatic.com",
      "img-src 'self' data: blob: https:",
      "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://*.googleapis.com https://*.firebaseio.com https://*.firebaseapp.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firestore.googleapis.com https://www.google-analytics.com",
      "frame-src 'self' https://*.firebaseapp.com https://accounts.google.com",
      "frame-ancestors 'self' https://aistudio.google.com https://*.googleusercontent.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self' https://wa.me",
    ].join('; ');
    res.setHeader('Content-Security-Policy', csp);

    if (
      req.path === '/admin' ||
      req.path.startsWith('/admin/') ||
      req.path.startsWith('/api/admin/')
    ) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    }
    next();
  });

  // Origin check + global rate limiter on sensitive Admin API mutations
  app.use('/api/admin', (req: Request, res: Response, next: NextFunction) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkAuthRateLimit(`admin-api:${clientIp}`, 120, 60_000)) {
      res.status(429).json({ error: 'Too many admin API requests. Please wait a minute and retry.' });
      return;
    }
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && !isAllowedAdminOrigin(req)) {
      res.status(403).json({ error: 'Forbidden: Cross-origin write rejected.' });
      return;
    }
    next();
  });
  // Serve uploaded CMS images publicly with strict filename & MIME validation (+ cloud fallback if local disk cleared)
  app.get('/cms-uploads/:filename', async (req: Request, res: Response) => {
    const fileName = String(req.params.filename || '');
    let resolved = resolveUploadedFilePath(fileName);
    if (!resolved) {
      resolved = await downloadMediaBinaryFromCloud(fileName);
    }
    if (!resolved) {
      res.status(404).end();
      return;
    }
    res.setHeader('Content-Type', resolved.mimeType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(resolved.filePath);
  });

  // Dedicated 8mb JSON parser for authenticated admin media upload route
  app.post(
    '/api/admin/cms/media/upload',
    express.json({ limit: '8mb' }),
    async (req: Request, res: Response) => {
      const adminUser = await verifyAdminRequest(req);
      if (!adminUser) {
        res.status(401).json({ error: 'Unauthorized: Valid verified Admin token required.' });
        return;
      }

      const fileName =
        typeof req.body?.fileName === 'string' ? req.body.fileName.trim() : 'image.webp';
      const mimeType =
        typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim().toLowerCase() : '';
      const rawData = typeof req.body?.dataBase64 === 'string' ? req.body.dataBase64.trim() : '';
      const altText = typeof req.body?.altText === 'string' ? req.body.altText : '';
      const title = typeof req.body?.title === 'string' ? req.body.title : '';
      const width = typeof req.body?.width === 'number' ? req.body.width : 0;
      const height = typeof req.body?.height === 'number' ? req.body.height : 0;

      if (!rawData) {
        res.status(400).json({ error: 'No image data received.' });
        return;
      }

      const dataUrlMatch = rawData.match(/^data:([^;]+);base64,(.+)$/i);
      const base64Body = dataUrlMatch ? dataUrlMatch[2] : rawData;
      const effectiveMime = dataUrlMatch ? dataUrlMatch[1].toLowerCase() : mimeType;

      try {
        const buffer = Buffer.from(base64Body, 'base64');
        const item = saveUploadedMediaBinary({
          buffer,
          originalName: fileName,
          declaredMime: effectiveMime,
          altText,
          title,
          width,
          height,
          uploadedByUid: adminUser.uid,
        });
        const uploadedDiskName = item.url.startsWith('/cms-uploads/')
          ? item.url.slice('/cms-uploads/'.length)
          : '';
        const durableUrl =
          rawData.startsWith('data:image/') && rawData.length <= 240_000 ? rawData : item.url;
        const durableItem: MediaLibraryItem = { ...item, url: durableUrl };
        if (durableUrl !== item.url) {
          const storeNow = readCmsStore();
          storeNow.media = [durableItem, ...storeNow.media.filter((m) => m.id !== item.id)];
          writeCmsStore(storeNow);
        }
        const [binaryCloudOk, storeCloudOk, postgresOk] = await Promise.all([
          uploadedDiskName
            ? uploadMediaBinaryToCloud(uploadedDiskName, buffer, item.mimeType || 'image/webp')
            : Promise.resolve(true),
          persistStoreToSupabaseCloud(readCmsStore()),
          syncMetaToSupabase(
            adminUser,
            'media',
            readCmsStore().media.filter((m) => !m.url.startsWith('/cms-uploads/'))
          ),
        ]);
        invalidatePublicCmsCaches();
        res.status(200).json({
          item: durableItem,
          cloudPersisted: binaryCloudOk && storeCloudOk,
          supabasePersisted: postgresOk || storeCloudOk,
        });
      } catch (err) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to process image upload.',
        });
      }
    }
  );

  // Higher body limit for authenticated Admin CMS article saves (inline images + rich HTML), strict 512kb default for public routes
  app.use('/api/admin/cms', express.json({ limit: '4mb' }));
  app.use(express.json({ limit: '512kb' }));

  // Lightweight health check for Render startup & uptime monitors
  app.get(['/api/health', '/healthz'], (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      ok: true,
      status: 'healthy',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  });

  // Safe deep health check for daily automated monitoring (zero secrets or stack traces exposed)
  app.get('/api/health/deep', async (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const startedAt = Date.now();
    let cmsStoreOk = false;
    let publishedBlogsCount = 0;
    try {
      const store = readCmsStore();
      cmsStoreOk = true;
      publishedBlogsCount = store.blogs.filter((b) => b.status === 'published').length;
    } catch {
      cmsStoreOk = false;
    }

    let supabaseReachable = false;
    let leadsReady = false;
    let cmsTablesReady = false;
    let cloudStorageReady = false;
    let supabaseLatencyMs = 0;
    const sbStart = Date.now();
    try {
      const sbClient = getServerSupabaseClient() || getPublicSupabaseClient();
      const [leadsRes, metaRes, bucketOk] = await Promise.all([
        sbClient.from('leads').select('id', { count: 'exact', head: true }),
        sbClient.from('cms_meta').select('key').limit(1),
        ensureSupabaseCmsBucket(),
      ]);
      const validPostgrestCodes = new Set(['PGRST116', 'PGRST205', '42501', '42P01']);
      const leadsResponded =
        !leadsRes.error || validPostgrestCodes.has(String(leadsRes.error.code || ''));
      const metaResponded =
        !metaRes.error || validPostgrestCodes.has(String(metaRes.error.code || ''));
      leadsReady = !leadsRes.error || leadsRes.error.code === '42501';
      cmsTablesReady = !metaRes.error || metaRes.error.code === 'PGRST116';
      cloudStorageReady = bucketOk;
      supabaseReachable = Boolean(leadsResponded || metaResponded || cloudStorageReady);
    } catch {
      supabaseReachable = false;
    } finally {
      supabaseLatencyMs = Date.now() - sbStart;
    }

    const healthy = cmsStoreOk && supabaseReachable;
    res.status(healthy ? 200 : 503).json({
      ok: healthy,
      status: healthy ? 'healthy' : 'degraded',
      uptimeSeconds: Math.round(process.uptime()),
      totalLatencyMs: Date.now() - startedAt,
      checks: {
        cmsStoreOk,
        publishedBlogsCount,
        firebaseConfigured: Boolean(firebaseCfg),
        supabaseReachable,
        leadsReady,
        cmsTablesReady,
        cloudStorageReady,
        cloudSyncReady: cmsTablesReady || cloudStorageReady,
        supabaseLatencyMs,
        serviceRoleConfigured: Boolean(getServerSupabaseClient()),
      },
      timestamp: new Date().toISOString(),
    });
  });

  // Public CMS read endpoint with 30s in-memory cache + rate limit
  app.get('/api/cms/public', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkAuthRateLimit(`cms-public:${clientIp}`, 120, 60_000)) {
      res.status(429).json({ error: 'Rate limit exceeded. Please retry shortly.' });
      return;
    }
    if (publicCmsCache && Date.now() < publicCmsCache.expiresAt) {
      res.setHeader('Cache-Control', 'public, max-age=15, stale-while-revalidate=60');
      res.status(200).json(publicCmsCache.data);
      return;
    }
    await ensureCloudStoreHydrated(false);
    const store = readCmsStore();
    const supa = await readSupabasePublicCms();
    const hiddenBlogIds = getHiddenBlogIds(store, supa.nonPublishedIds);
    const hiddenSet = new Set(hiddenBlogIds);
    const localNonPublished = new Map<string, number>();
    for (const b of store.blogs) {
      if (b.status !== 'published') {
        localNonPublished.set(
          b.id,
          Date.parse(b.updatedAt || b.publishedAt || b.createdAt || '') || 0
        );
      }
    }

    const blogMap = new Map<string, CmsBlogPost>();
    for (const b of store.blogs.filter((p) => p.status === 'published' && !hiddenSet.has(p.id))) {
      blogMap.set(b.id, b);
    }
    for (const b of supa.blogs) {
      if (hiddenSet.has(b.id)) continue;
      const draftTs = localNonPublished.get(b.id);
      const bTs = Date.parse(b.updatedAt || b.publishedAt || b.createdAt || '') || 0;
      if (draftTs !== undefined && draftTs > bTs) continue;
      const prev = blogMap.get(b.id);
      const pTs = prev ? Date.parse(prev.updatedAt || prev.publishedAt || prev.createdAt || '') || 0 : -1;
      if (!prev || bTs >= pTs) {
        blogMap.set(b.id, b);
      }
    }

    const catMap = new Map<string, BlogCategoryItem>();
    for (const c of store.categories) catMap.set(c.slug, c);
    for (const c of supa.categories) catMap.set(c.slug, c);

    const authMap = new Map<string, BlogAuthorItem>();
    for (const a of store.authors) authMap.set(a.id, a);
    for (const a of supa.authors) authMap.set(a.id, a);

    const cloudReady = supa.tableReady || cloudStorageReadyFlag;
    const payload = {
      blogs: Array.from(blogMap.values()),
      hiddenBlogIds,
      categories: Array.from(catMap.values()),
      authors: Array.from(authMap.values()),
      settings: supa.settings || store.settings,
      supabaseCmsReady: cloudReady,
      cloudSyncReady: cloudReady,
      postgresTablesReady: supa.tableReady,
      cloudBackend: supa.tableReady
        ? 'supabase-postgres'
        : cloudStorageReadyFlag
          ? 'supabase-storage'
          : 'local',
    };
    publicCmsCache = { expiresAt: Date.now() + PUBLIC_CMS_CACHE_TTL_MS, data: payload };
    res.setHeader('Cache-Control', 'public, max-age=15, stale-while-revalidate=60');
    res.status(200).json(payload);
  });

  // Admin CMS endpoints (supports both Supabase Auth JWT & Firebase ID Token via verifyAdminRequest)
  app.get('/api/admin/cms/bootstrap', async (req: Request, res: Response) => {
    const adminUser = await verifyAdminRequest(req);
    if (!adminUser) {
      res.status(401).json({ error: 'Unauthorized: Valid verified Admin token required.' });
      return;
    }
    await ensureCloudStoreHydrated(true);
    const { store, supabaseCmsReady: postgresReady } = await loadAdminCmsWithSupabase(adminUser);
    const cloudReady = postgresReady || cloudStorageReadyFlag;
    res.status(200).json({
      ...store,
      supabaseCmsReady: cloudReady,
      cloudSyncReady: cloudReady,
      postgresTablesReady: postgresReady,
      cloudBackend: postgresReady
        ? 'supabase-postgres'
        : cloudStorageReadyFlag
          ? 'supabase-storage'
          : 'local',
    });
  });

  // One-click full Cloud Sync (merges browser local backup + disk + Supabase Cloud Storage + Postgres)
  app.post('/api/admin/cms/cloud-sync', async (req: Request, res: Response) => {
    const adminUser = await verifyAdminRequest(req);
    if (!adminUser) {
      res.status(401).json({ error: 'Unauthorized: Valid verified Admin token required.' });
      return;
    }

    await ensureCloudStoreHydrated(true);
    const { store: currentServerStore, supabaseCmsReady: postgresReady } =
      await loadAdminCmsWithSupabase(adminUser);

    const body = (req.body || {}) as Partial<ServerCmsStoreData>;
    const sanitizedClientBlogs: CmsBlogPost[] = [];
    if (Array.isArray(body.blogs)) {
      for (const rawBlog of body.blogs.slice(0, 100)) {
        if (!rawBlog || !rawBlog.id || !rawBlog.title) continue;
        sanitizedClientBlogs.push({
          ...rawBlog,
          id: slugifyServerCms(String(rawBlog.slug || rawBlog.id), 90) || String(rawBlog.id).slice(0, 90),
          slug: slugifyServerCms(String(rawBlog.slug || rawBlog.id), 90) || String(rawBlog.slug || rawBlog.id).slice(0, 90),
          title: String(rawBlog.title).trim().slice(0, 180),
          excerpt: String(rawBlog.excerpt || '').trim().slice(0, 500),
          contentHtml: sanitizeHtmlServer(String(rawBlog.contentHtml || '')),
        });
      }
    }

    const clientStore = normalizeStoreShape({
      blogs: sanitizedClientBlogs,
      deletedBlogIds: Array.isArray(body.deletedBlogIds) ? body.deletedBlogIds : [],
      deletedAtMap: body.deletedAtMap,
      categories: Array.isArray(body.categories) ? body.categories : [],
      authors: Array.isArray(body.authors) ? body.authors : [],
      media: Array.isArray(body.media) ? body.media : [],
      settings: body.settings && typeof body.settings === 'object' ? body.settings : null,
    });

    const merged = mergeCmsStores(currentServerStore, clientStore);
    writeCmsStore(merged);

    const cloudOk = await persistStoreToSupabaseCloud(merged);
    let postgresSyncedCount = 0;
    if (postgresReady) {
      for (const blog of merged.blogs) {
        const ok = await syncBlogToSupabase(adminUser, blog);
        if (ok) postgresSyncedCount += 1;
      }
      await Promise.all([
        syncMetaToSupabase(adminUser, 'categories', merged.categories),
        syncMetaToSupabase(adminUser, 'authors', merged.authors),
        syncMetaToSupabase(
          adminUser,
          'media',
          merged.media.filter((m) => !m.url.startsWith('/cms-uploads/'))
        ),
        merged.settings
          ? syncMetaToSupabase(adminUser, 'settings', merged.settings)
          : Promise.resolve(true),
      ]);
    }

    invalidatePublicCmsCaches();
    const cloudSyncReady = postgresReady || cloudOk || cloudStorageReadyFlag;
    res.status(200).json({
      ok: true,
      cloudSynced: cloudSyncReady,
      cloudSyncReady,
      postgresTablesReady: postgresReady,
      cloudBackend: postgresReady
        ? 'supabase-postgres'
        : cloudOk || cloudStorageReadyFlag
          ? 'supabase-storage'
          : 'local',
      syncedBlogs: Math.max(merged.blogs.length, postgresSyncedCount),
      totalBlogs: merged.blogs.length,
      store: merged,
    });
  });

  app.get('/api/admin/cms/check-slug/:slug', async (req: Request, res: Response) => {
    const adminUser = await verifyAdminRequest(req);
    if (!adminUser) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const clean = slugifyServerCms(String(req.params.slug || ''), 90);
    if (!clean) {
      res.status(200).json({ exists: false });
      return;
    }
    const store = readCmsStore();
    const deletedSet = new Set(store.deletedBlogIds);
    let exists =
      (!deletedSet.has(clean) && BLOG_ARTICLES_LIST.some((b) => b.id === clean)) ||
      store.blogs.some((b) => b.id === clean || b.slug === clean);
    if (!exists) {
      const writer = getSupabaseCmsWriterClient(adminUser);
      if (writer) {
        const { data } = await writer.from('cms_posts').select('id').eq('slug', clean).limit(1);
        if (Array.isArray(data) && data.length > 0) exists = true;
      }
    }
    res.status(200).json({ exists });
  });

  app.post('/api/admin/cms/blogs', async (req: Request, res: Response) => {
    const adminUser = await verifyAdminRequest(req);
    if (!adminUser) {
      res.status(401).json({ error: 'Unauthorized: Admin sign-in is required.' });
      return;
    }
    try {
      const saved = upsertServerBlog(req.body || {}, adminUser.uid);
      const [postgresOk, cloudOk] = await Promise.all([
        syncBlogToSupabase(adminUser, saved),
        persistStoreToSupabaseCloud(readCmsStore()),
      ]);
      invalidatePublicCmsCaches();
      res.status(200).json({
        blog: saved,
        cloudPersisted: cloudOk,
        supabasePersisted: postgresOk || cloudOk,
      });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Unable to save blog post.',
      });
    }
  });

  app.patch('/api/admin/cms/blogs/:id/status', async (req: Request, res: Response) => {
    const adminUser = await verifyAdminRequest(req);
    if (!adminUser) {
      res.status(401).json({ error: 'Unauthorized: Admin sign-in is required.' });
      return;
    }
    try {
      const updated = updateServerBlogStatus(
        String(req.params.id || ''),
        req.body?.status,
        req.body?.fallbackPost,
        adminUser.uid
      );
      if (!updated) {
        res.status(404).json({ error: 'Blog post not found.' });
        return;
      }
      const [postgresOk, cloudOk] = await Promise.all([
        syncBlogToSupabase(adminUser, updated),
        persistStoreToSupabaseCloud(readCmsStore()),
      ]);
      invalidatePublicCmsCaches();
      res.status(200).json({
        blog: updated,
        cloudPersisted: cloudOk,
        supabasePersisted: postgresOk || cloudOk,
      });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Unable to update blog status.',
      });
    }
  });

  app.delete('/api/admin/cms/blogs/:id', async (req: Request, res: Response) => {
    const adminUser = await verifyAdminRequest(req);
    if (!adminUser) {
      res.status(401).json({ error: 'Unauthorized: Admin sign-in is required.' });
      return;
    }
    const targetId = String(req.params.id || '');
    deleteServerBlog(targetId);
    const [postgresOk, cloudOk] = await Promise.all([
      deleteBlogFromSupabase(adminUser, targetId),
      persistStoreToSupabaseCloud(readCmsStore()),
    ]);
    invalidatePublicCmsCaches();
    res.status(200).json({
      ok: true,
      cloudPersisted: cloudOk,
      supabasePersisted: postgresOk || cloudOk,
    });
  });

  app.post('/api/admin/cms/categories', async (req: Request, res: Response) => {
    const adminUser = await verifyAdminRequest(req);
    if (!adminUser) {
      res.status(401).json({ error: 'Unauthorized: Admin sign-in is required.' });
      return;
    }
    try {
      const category = upsertServerCategory({
        existingId: req.body?.existingId,
        name: String(req.body?.name || ''),
        slug: req.body?.slug ? String(req.body.slug) : undefined,
        description: req.body?.description ? String(req.body.description) : '',
      });
      const currentStore = readCmsStore();
      const [postgresOk, cloudOk] = await Promise.all([
        syncMetaToSupabase(adminUser, 'categories', currentStore.categories),
        persistStoreToSupabaseCloud(currentStore),
      ]);
      invalidatePublicCmsCaches();
      res.status(200).json({
        category,
        cloudPersisted: cloudOk,
        supabasePersisted: postgresOk || cloudOk,
      });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Unable to save category.',
      });
    }
  });

  app.delete('/api/admin/cms/categories/:id', async (req: Request, res: Response) => {
    const adminUser = await verifyAdminRequest(req);
    if (!adminUser) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    deleteServerCategory(String(req.params.id || ''));
    const currentStore = readCmsStore();
    const [postgresOk, cloudOk] = await Promise.all([
      syncMetaToSupabase(adminUser, 'categories', currentStore.categories),
      persistStoreToSupabaseCloud(currentStore),
    ]);
    invalidatePublicCmsCaches();
    res.status(200).json({
      ok: true,
      cloudPersisted: cloudOk,
      supabasePersisted: postgresOk || cloudOk,
    });
  });

  app.post('/api/admin/cms/authors', async (req: Request, res: Response) => {
    const adminUser = await verifyAdminRequest(req);
    if (!adminUser) {
      res.status(401).json({ error: 'Unauthorized: Admin sign-in is required.' });
      return;
    }
    try {
      const author = upsertServerAuthor({
        id: req.body?.id,
        name: String(req.body?.name || ''),
        role: req.body?.role ? String(req.body.role) : '',
        bio: req.body?.bio ? String(req.body.bio) : '',
        email: req.body?.email ? String(req.body.email) : '',
        avatarUrl: req.body?.avatarUrl ? String(req.body.avatarUrl) : '',
      });
      const currentStore = readCmsStore();
      const [postgresOk, cloudOk] = await Promise.all([
        syncMetaToSupabase(adminUser, 'authors', currentStore.authors),
        persistStoreToSupabaseCloud(currentStore),
      ]);
      invalidatePublicCmsCaches();
      res.status(200).json({
        author,
        cloudPersisted: cloudOk,
        supabasePersisted: postgresOk || cloudOk,
      });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Unable to save author.',
      });
    }
  });

  app.delete('/api/admin/cms/authors/:id', async (req: Request, res: Response) => {
    const adminUser = await verifyAdminRequest(req);
    if (!adminUser) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    deleteServerAuthor(String(req.params.id || ''));
    const currentStore = readCmsStore();
    const [postgresOk, cloudOk] = await Promise.all([
      syncMetaToSupabase(adminUser, 'authors', currentStore.authors),
      persistStoreToSupabaseCloud(currentStore),
    ]);
    invalidatePublicCmsCaches();
    res.status(200).json({
      ok: true,
      cloudPersisted: cloudOk,
      supabasePersisted: postgresOk || cloudOk,
    });
  });

  app.post('/api/admin/cms/media/url', async (req: Request, res: Response) => {
    const adminUser = await verifyAdminRequest(req);
    if (!adminUser) {
      res.status(401).json({ error: 'Unauthorized: Admin sign-in is required.' });
      return;
    }
    try {
      const item = addServerMediaUrl({
        url: String(req.body?.url || ''),
        title: String(req.body?.title || ''),
        altText: String(req.body?.altText || ''),
        uploadedByUid: adminUser.uid,
      });
      const currentStore = readCmsStore();
      const [postgresOk, cloudOk] = await Promise.all([
        syncMetaToSupabase(
          adminUser,
          'media',
          currentStore.media.filter((m) => !m.url.startsWith('/cms-uploads/'))
        ),
        persistStoreToSupabaseCloud(currentStore),
      ]);
      invalidatePublicCmsCaches();
      res.status(200).json({
        item,
        cloudPersisted: cloudOk,
        supabasePersisted: postgresOk || cloudOk,
      });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Unable to save media URL.',
      });
    }
  });

  app.delete('/api/admin/cms/media/:id', async (req: Request, res: Response) => {
    const adminUser = await verifyAdminRequest(req);
    if (!adminUser) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const targetId = String(req.params.id || '');
    const beforeStore = readCmsStore();
    const targetMedia = beforeStore.media.find((m) => m.id === targetId);
    const cloudUploadName = targetMedia?.url?.startsWith('/cms-uploads/')
      ? targetMedia.url.slice('/cms-uploads/'.length)
      : '';
    deleteServerMediaItem(targetId);
    const currentStore = readCmsStore();
    const [postgresOk, cloudOk] = await Promise.all([
      syncMetaToSupabase(
        adminUser,
        'media',
        currentStore.media.filter((m) => !m.url.startsWith('/cms-uploads/'))
      ),
      persistStoreToSupabaseCloud(currentStore),
      cloudUploadName ? deleteMediaBinaryFromCloud(cloudUploadName) : Promise.resolve(),
    ]);
    invalidatePublicCmsCaches();
    res.status(200).json({
      ok: true,
      cloudPersisted: cloudOk,
      supabasePersisted: postgresOk || cloudOk,
    });
  });

  app.put('/api/admin/cms/settings', async (req: Request, res: Response) => {
    const adminUser = await verifyAdminRequest(req);
    if (!adminUser) {
      res.status(401).json({ error: 'Unauthorized: Admin sign-in is required.' });
      return;
    }
    try {
      const settings = saveServerCmsSettings(req.body || {});
      const [postgresOk, cloudOk] = await Promise.all([
        syncMetaToSupabase(adminUser, 'settings', settings),
        persistStoreToSupabaseCloud(readCmsStore()),
      ]);
      invalidatePublicCmsCaches();
      res.status(200).json({
        settings,
        cloudPersisted: cloudOk,
        supabasePersisted: postgresOk || cloudOk,
      });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Unable to save settings.',
      });
    }
  });

  // Immediately send a one-time approval code to the hidden administrator email (never exposed in response)
  app.post('/api/admin/send-owner-code', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkAuthRateLimit(`send-code:${clientIp}`, 6, 15 * 60_000)) {
      res.status(429).json({
        error: 'Too many verification code requests. Please wait a few minutes and try again.',
      });
      return;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);
      const otpRes = await fetch(`${SUPABASE_URL}/auth/v1/otp`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_PUBLISHABLE_KEY,
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          email: OWNER_APPROVAL_EMAIL,
          create_user: true,
        }),
      });
      clearTimeout(timeoutId);

      if (!otpRes.ok) {
        const errBody = (await otpRes.json().catch(() => ({}))) as {
          msg?: string;
          message?: string;
          error_description?: string;
        };
        const msg = errBody.msg || errBody.message || errBody.error_description || '';
        if (otpRes.status === 429 || /security purposes|rate limit|after \d+ seconds/i.test(msg)) {
          res.status(429).json({
            cooldown: true,
            error:
              'Verification code was recently sent to administrator email. Please check inbox or wait 60 seconds.',
          });
          return;
        }
        res.status(400).json({
          error: 'Unable to send verification code right now. Please try again.',
        });
        return;
      }

      res.status(200).json({
        ok: true,
        message: 'Verification code sent to the authorized administrator email.',
      });
    } catch {
      res.status(502).json({
        error: 'Unable to reach authentication service. Please try again.',
      });
    }
  });

  // Verify the code sent to the administrator email before creating or updating the requested user ID & password
  app.post('/api/admin/register-with-owner-code', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkAuthRateLimit(`register-code:${clientIp}`, 12, 15 * 60_000)) {
      res.status(429).json({
        error: 'Too many verification attempts. Please wait a few minutes before trying again.',
      });
      return;
    }

    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const code = typeof req.body?.code === 'string' ? req.body.code.trim() : '';

    if (!rawEmail || rawEmail.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      res.status(400).json({ error: 'Please enter a valid User Email ID.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
      return;
    }
    if (!/^[A-Za-z0-9]{6,12}$/.test(code)) {
      res.status(400).json({ error: 'Please enter the valid verification code from your email.' });
      return;
    }

    // 1. Verify OTP code strictly against OWNER_APPROVAL_EMAIL
    let verifiedAccessToken = '';
    for (const otpType of ['email', 'signup'] as const) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);
        const verifyRes = await fetch(`${SUPABASE_URL}/auth/v1/verify`, {
          method: 'POST',
          headers: {
            apikey: SUPABASE_PUBLISHABLE_KEY,
            'Content-Type': 'application/json',
          },
          signal: controller.signal,
          body: JSON.stringify({
            email: OWNER_APPROVAL_EMAIL,
            token: code,
            type: otpType,
          }),
        });
        clearTimeout(timeoutId);
        if (verifyRes.ok) {
          const verifiedJson = (await verifyRes.json().catch(() => ({}))) as {
            access_token?: string;
          };
          if (verifiedJson.access_token) {
            verifiedAccessToken = verifiedJson.access_token;
            break;
          }
        }
      } catch {
        // Try next OTP type
      }
    }

    if (!verifiedAccessToken) {
      res.status(403).json({
        error: 'Invalid or expired verification code. Please check the code sent to administrator email.',
      });
      return;
    }

    // 2. Code matched! Create or update user via service role (or update primary owner password directly via verified token)
    const sb = getServerSupabaseClient();
    if (sb) {
      try {
        const createRes = await sb.auth.admin.createUser({
          email: rawEmail,
          password,
          email_confirm: true,
          app_metadata: { role: 'cms_admin', approved_by_owner: true },
        });

        if (!createRes.error && createRes.data.user) {
          res.status(200).json({ ok: true, email: rawEmail });
          return;
        }

        // User already exists -> update password & ensure approved_by_owner metadata
        const listRes = await sb.auth.admin.listUsers({ page: 1, perPage: 200 });
        const targetCanonical = normalizeGmailCanonical(rawEmail);
        const existingUser = (listRes.data?.users || []).find((u) => {
          const uEmail = (u.email || '').trim().toLowerCase();
          return uEmail === rawEmail || (isPrimaryAdminEmailServer(rawEmail) && normalizeGmailCanonical(uEmail) === targetCanonical);
        });

        if (!existingUser) {
          res.status(400).json({
            error: createRes.error?.message || 'Unable to create user account right now.',
          });
          return;
        }

        const updateRes = await sb.auth.admin.updateUserById(existingUser.id, {
          password,
          email_confirm: true,
          app_metadata: {
            ...(existingUser.app_metadata || {}),
            role: 'cms_admin',
            approved_by_owner: true,
          },
        });
        if (updateRes.error) {
          res.status(400).json({ error: updateRes.error.message });
          return;
        }

        res.status(200).json({ ok: true, email: existingUser.email || rawEmail });
        return;
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Unable to create user right now.',
        });
        return;
      }
    }

    // Fallback when SUPABASE_SERVICE_ROLE_KEY is not configured yet: primary owner emails can still set password directly
    if (isPrimaryAdminEmailServer(rawEmail)) {
      try {
        const updateRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
          method: 'PUT',
          headers: {
            apikey: SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${verifiedAccessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ password }),
        });
        if (!updateRes.ok) {
          res.status(400).json({ error: 'Verification succeeded, but failed to save password.' });
          return;
        }
        res.status(200).json({ ok: true, email: OWNER_APPROVAL_EMAIL });
        return;
      } catch {
        res.status(502).json({ error: 'Unable to save password right now.' });
        return;
      }
    }

    res.status(503).json({
      error: 'Administrator server key is required to register new custom user emails.',
    });
  });

  // Public Student Lead submission route (bypasses RLS via server service_role when configured)
  app.post('/api/leads', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkAuthRateLimit(`lead-submit:${clientIp}`, 20, 10 * 60_000)) {
      res.status(429).json({
        error: 'Too many enquiries submitted from this connection. Please wait a few minutes and try again.',
      });
      return;
    }

    const sb = getServerSupabaseClient();
    if (!sb) {
      res.status(503).json({ fallbackToClient: true });
      return;
    }

    const body = (req.body || {}) as {
      fullName?: unknown;
      mobile?: unknown;
      email?: unknown;
      qualification?: unknown;
      course?: unknown;
      consent?: unknown;
      sourceContext?: {
        sourceType?: unknown;
        sourcePage?: unknown;
        sourceBlogTitle?: unknown;
        sourceBlogSlug?: unknown;
        formName?: unknown;
      };
      sourceUrl?: unknown;
      utm?: {
        utm_source?: unknown;
        utm_medium?: unknown;
        utm_campaign?: unknown;
      };
      message?: unknown;
    };

    const cleanName = typeof body.fullName === 'string' ? body.fullName.trim().slice(0, 120) : '';
    const cleanMobile =
      typeof body.mobile === 'string' ? body.mobile.replace(/\D/g, '').slice(0, 10) : '';
    const cleanEmail =
      typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 160) : '';
    const cleanQualification =
      (typeof body.qualification === 'string' ? body.qualification.trim().slice(0, 120) : '') ||
      'Not Specified';
    const cleanCourse = typeof body.course === 'string' ? body.course.trim().slice(0, 120) : '';
    const hasConsent = Boolean(body.consent);

    if (cleanName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      res.status(400).json({ error: 'Please enter a valid 10-digit Indian mobile number.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!cleanCourse) {
      res.status(400).json({ error: 'Please select your preferred course.' });
      return;
    }
    if (!hasConsent) {
      res.status(400).json({ error: 'Please provide consent so a counsellor can contact you.' });
      return;
    }

    const src = body.sourceContext || {};
    const rawSourceType = typeof src.sourceType === 'string' ? src.sourceType.trim() : 'website';
    const sourceType = ['website', 'blog', 'landing_page'].includes(rawSourceType)
      ? rawSourceType
      : 'website';
    const sourcePage =
      (typeof src.sourcePage === 'string' ? src.sourcePage.trim().slice(0, 240) : '') || '/';
    const formName =
      (typeof src.formName === 'string' ? src.formName.trim().slice(0, 120) : '') ||
      'Website Apply Form';
    const sourceBlogTitle =
      typeof src.sourceBlogTitle === 'string' && src.sourceBlogTitle.trim()
        ? src.sourceBlogTitle.trim().slice(0, 180)
        : null;
    const sourceBlogSlug =
      typeof src.sourceBlogSlug === 'string' && src.sourceBlogSlug.trim()
        ? src.sourceBlogSlug.trim().slice(0, 128)
        : null;
    const rawSourceUrl =
      typeof body.sourceUrl === 'string' && /^https?:\/\//i.test(body.sourceUrl.trim())
        ? body.sourceUrl.trim().slice(0, 500)
        : '';
    const utmSource =
      typeof body.utm?.utm_source === 'string' && body.utm.utm_source.trim()
        ? body.utm.utm_source.trim().slice(0, 100)
        : null;
    const utmMedium =
      typeof body.utm?.utm_medium === 'string' && body.utm.utm_medium.trim()
        ? body.utm.utm_medium.trim().slice(0, 100)
        : null;
    const utmCampaign =
      typeof body.utm?.utm_campaign === 'string' && body.utm.utm_campaign.trim()
        ? body.utm.utm_campaign.trim().slice(0, 100)
        : null;
    const summaryMessage =
      typeof body.message === 'string' && body.message.trim()
        ? body.message.trim().slice(0, 1500)
        : `University: Online Chandigarh (cu) | Qualification: ${cleanQualification} | Source Type: ${sourceType} | Source Page: ${sourcePage} | Form: ${formName}`;

    const extendedPayload: Record<string, unknown> = {
      name: cleanName,
      email: cleanEmail,
      phone: cleanMobile,
      course: cleanCourse,
      qualification: cleanQualification,
      city: 'Not Specified',
      website_source: 'chandigarhadmission.online',
      university_name: 'Online Chandigarh',
      university_slug: 'cu',
      source_type: sourceType,
      source_page: sourcePage,
      source_url: rawSourceUrl,
      source_blog_title: sourceBlogTitle,
      source_blog_slug: sourceBlogSlug,
      form_name: formName,
      status: 'New',
      consent: true,
      utm_source: utmSource,
      utm_medium: utmMedium,
      utm_campaign: utmCampaign,
      message: summaryMessage,
    };

    try {
      const extRes = await sb.from('leads').insert([extendedPayload]);
      if (!extRes.error) {
        res.status(200).json({ ok: true, schemaMode: 'extended' });
        return;
      }

      const errCode = (extRes.error as { code?: string }).code || '';
      const errMsg = extRes.error.message || '';
      const isMissingColumnError =
        errCode === '42703' ||
        errCode === 'PGRST204' ||
        /column .* does not exist/i.test(errMsg) ||
        /could not find the .* column/i.test(errMsg);

      if (isMissingColumnError) {
        const legacyPayload: Record<string, unknown> = {
          name: cleanName,
          email: cleanEmail,
          phone: cleanMobile,
          course: cleanCourse,
          city: 'Not Specified',
          website_source: 'chandigarhadmission.online',
          message: summaryMessage,
        };
        let lastLegErr: { code?: string; message?: string; details?: string } | null = null;
        for (let attempt = 0; attempt < 4; attempt++) {
          const legacyRes = await sb.from('leads').insert([legacyPayload]);
          if (!legacyRes.error) {
            res.status(200).json({ ok: true, schemaMode: 'legacy' });
            return;
          }
          lastLegErr = legacyRes.error as { code?: string; message?: string; details?: string };
          const legMsg = lastLegErr.message || '';
          const legCode = lastLegErr.code || '';
          const missingColMatch =
            legMsg.match(/could not find the ['"]?([a-z0-9_]+)['"]? column/i) ||
            legMsg.match(/column ['"]?([a-z0-9_]+)['"]? (?:of relation .* )?does not exist/i);
          const isLegMissingCol =
            legCode === '42703' || legCode === 'PGRST204' || Boolean(missingColMatch);
          if (isLegMissingCol && missingColMatch?.[1] && missingColMatch[1] in legacyPayload) {
            delete legacyPayload[missingColMatch[1]];
            continue;
          }
          break;
        }
        res.status(502).json({
          fallbackToClient: true,
          code: lastLegErr?.code || '',
          error:
            lastLegErr?.message ||
            lastLegErr?.details ||
            'Unable to save your enquiry right now.',
        });
        return;
      }

      const extDetails = (extRes.error as { details?: string }).details || '';
      res.status(502).json({
        fallbackToClient: true,
        code: errCode,
        error: errMsg || extDetails || 'Unable to save your enquiry right now.',
      });
    } catch {
      res.status(502).json({ fallbackToClient: true, error: 'Unable to reach lead database right now.' });
    }
  });

  // Protected Admin Leads API backed by Supabase service_role (never exposed to browser)
  app.get('/api/admin/leads', async (req: Request, res: Response) => {
    const adminUser = await verifyAdminRequest(req);
    if (!adminUser) {
      res.status(401).json({ error: 'Unauthorized: Valid verified Admin token required.' });
      return;
    }

    const sb = getServerSupabaseClient();
    if (!sb) {
      res.status(503).json({
        code: 'MISSING_SERVICE_ROLE_KEY',
        error:
          'SUPABASE_SERVICE_ROLE_KEY is not configured in server environment secrets. Add SUPABASE_SERVICE_ROLE_KEY to read leads securely.',
      });
      return;
    }

    try {
      const { data, error } = await sb
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(500);

      if (error) {
        res.status(500).json({ error: error.message });
        return;
      }

      const university = String(req.query.university || 'cu').toLowerCase();
      const sourceType = String(req.query.sourceType || '').toLowerCase();
      const status = String(req.query.status || '').toLowerCase();
      const course = String(req.query.course || '').toLowerCase();
      const search = String(req.query.search || '').trim().toLowerCase();
      const dateFrom = String(req.query.dateFrom || '');
      const dateTo = String(req.query.dateTo || '');

      const filtered = (data || []).filter((row: Record<string, unknown>) => {
        const msg = String(row.message || '').toLowerCase();
        const rowUni = String(row.university_slug || '').toLowerCase();
        if (university && university !== 'all') {
          const matchesUni =
            rowUni === university ||
            (!rowUni &&
              (msg.includes(`(${university})`) ||
                !/university:\s*.+\([a-z0-9_-]+\)/i.test(msg)));
          if (!matchesUni) return false;
        }
        if (sourceType && String(row.source_type || '').toLowerCase() !== sourceType) {
          if (!msg.includes(`source type: ${sourceType}`)) return false;
        }
        if (status && String(row.status || 'New').toLowerCase() !== status) return false;
        if (course && !String(row.course || '').toLowerCase().includes(course)) return false;
        if (search) {
          const hay = [
            row.name,
            row.phone,
            row.email,
            row.course,
            row.source_blog_title,
            row.message,
          ]
            .map((v) => String(v || '').toLowerCase())
            .join(' ');
          if (!hay.includes(search)) return false;
        }
        const createdMs = Date.parse(String(row.created_at || ''));
        if (dateFrom && !Number.isNaN(createdMs) && createdMs < Date.parse(dateFrom)) return false;
        if (dateTo && !Number.isNaN(createdMs)) {
          const endMs = Date.parse(dateTo) + 86_400_000;
          if (createdMs > endMs) return false;
        }
        return true;
      });

      if (req.query.format === 'csv') {
        const headers = [
          'ID',
          'Student Name',
          'Phone',
          'Email',
          'Course',
          'Qualification',
          'University',
          'Source Type',
          'Source Page / Blog',
          'Status',
          'Created At',
        ];
        const lines = [
          headers.map(escapeCsvCell).join(','),
          ...filtered.map((r: Record<string, unknown>) =>
            [
              r.id,
              r.name,
              r.phone,
              r.email,
              r.course,
              r.qualification || '',
              r.university_name || 'Online Chandigarh',
              r.source_type || 'website',
              r.source_blog_title || r.source_page || '',
              r.status || 'New',
              r.created_at,
            ]
              .map(escapeCsvCell)
              .join(',')
          ),
        ];
        res
          .status(200)
          .set({
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': 'attachment; filename="cu-online-leads.csv"',
          })
          .send(lines.join('\n'));
        return;
      }

      res.status(200).json({ leads: filtered, total: filtered.length });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Server error' });
    }
  });

  app.patch('/api/admin/leads/:id', async (req: Request, res: Response) => {
    const adminUser = await verifyAdminRequest(req);
    if (!adminUser) {
      res.status(401).json({ error: 'Unauthorized: Valid verified Admin token required.' });
      return;
    }

    const sb = getServerSupabaseClient();
    if (!sb) {
      res.status(503).json({
        code: 'MISSING_SERVICE_ROLE_KEY',
        error: 'SUPABASE_SERVICE_ROLE_KEY is not configured in server environment secrets.',
      });
      return;
    }

    const id = String(req.params.id || '').trim();
    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(id)) {
      res.status(400).json({ error: 'Invalid lead ID.' });
      return;
    }
    const allowedStatuses = ['New', 'Contacted', 'Qualified', 'Enrolled', 'Closed'];
    const nextStatus = String(req.body?.status || '');
    if (!allowedStatuses.includes(nextStatus)) {
      res.status(400).json({ error: 'Invalid lead status.' });
      return;
    }

    const updateFields: Record<string, unknown> = { status: nextStatus };
    if (typeof req.body?.notes === 'string') {
      updateFields.notes = req.body.notes.slice(0, 1000);
    }

    const { data, error } = await sb
      .from('leads')
      .update(updateFields)
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) {
      res.status(400).json({
        error: `${error.message} (Ensure supabase/leads_migration.sql has been applied if status column is missing.)`,
      });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Lead record not found.' });
      return;
    }
    res.status(200).json({ lead: data });
  });

  // SEO robots.txt & dynamic sitemap.xml
  app.get('/robots.txt', (req: Request, res: Response) => {
    const baseUrl = getBaseUrl(req);
    res
      .type('text/plain')
      .send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /admin/\nSitemap: ${baseUrl}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', async (req: Request, res: Response) => {
    const baseUrl = getBaseUrl(req);
    const blogs = await fetchPublicBlogsForSeo();
    const catSlugs = Array.from(new Set(blogs.map((b) => b.categorySlug).filter(Boolean)));
    const todayIso = new Date().toISOString().split('T')[0];
    const urls: Array<{ loc: string; priority: string; lastmod?: string }> = [
      { loc: `${baseUrl}/`, priority: '1.0', lastmod: todayIso },
      ...PROGRAM_LANDING_PAGES.map((p) => ({
        loc: `${baseUrl}/programs/${p.slug}`,
        priority: '0.9',
        lastmod: todayIso,
      })),
      { loc: `${baseUrl}/learners-stories`, priority: '0.8', lastmod: todayIso },
      { loc: `${baseUrl}/blogs`, priority: '0.9', lastmod: todayIso },
      ...catSlugs.map((cat) => ({
        loc: `${baseUrl}/blogs/category/${cat}`,
        priority: '0.7',
        lastmod: todayIso,
      })),
      ...blogs.map((b) => {
        const rawMod = b.updatedAt || b.publishedAt;
        const parsedMod = rawMod ? Date.parse(rawMod) : NaN;
        return {
          loc: `${baseUrl}/blogs/${b.slug}`,
          priority: '0.8',
          lastmod: Number.isNaN(parsedMod) ? todayIso : new Date(parsedMod).toISOString().split('T')[0],
        };
      }),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map(
        (u) =>
          `  <url>\n    <loc>${escapeXml(u.loc)}</loc>${u.lastmod ? `\n    <lastmod>${escapeXml(u.lastmod)}</lastmod>` : ''}\n    <priority>${u.priority}</priority>\n  </url>`
      )
      .join('\n')}\n</urlset>`;
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.type('application/xml').send(xml);
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req: Request, res: Response, next: NextFunction) => {
      if ((req.method !== 'GET' && req.method !== 'HEAD') || req.originalUrl.startsWith('/api/')) {
        next();
        return;
      }
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        let template = fs.readFileSync(indexPath, 'utf8');
        template = await vite.transformIndexHtml(req.originalUrl, template);
        const pathname = (req.originalUrl || '/').split('?')[0];
        const rendered = await injectSeoMeta(template, req, pathname);
        if (rendered.robots.includes('noindex')) {
          res.setHeader('X-Robots-Tag', rendered.robots);
        }
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        res.status(rendered.statusCode).set({ 'Content-Type': 'text/html; charset=utf-8' });
        if (req.method === 'HEAD') {
          res.end();
        } else {
          res.end(rendered.html);
        }
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const distIndexHtml = fs.existsSync(path.join(distDir, 'index.html'))
      ? fs.readFileSync(path.join(distDir, 'index.html'), 'utf8')
      : '';
    app.use(
      express.static(distDir, {
        index: false,
        setHeaders: (res, filePath) => {
          const normalized = filePath.replace(/\\/g, '/');
          if (normalized.includes('/assets/') && /\-[A-Za-z0-9_-]{6,}\.(js|css|woff2?|png|webp|svg)$/i.test(normalized)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (/\.(webp|png|jpe?g|gif|svg|ico|woff2?)$/i.test(normalized)) {
            res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
          } else {
            res.setHeader('Cache-Control', 'public, max-age=300');
          }
        },
      })
    );

    app.use('*', async (req: Request, res: Response, next: NextFunction) => {
      if ((req.method !== 'GET' && req.method !== 'HEAD') || req.originalUrl.startsWith('/api/')) {
        next();
        return;
      }
      try {
        const template = distIndexHtml || fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
        const pathname = (req.originalUrl || '/').split('?')[0];
        const rendered = await injectSeoMeta(template, req, pathname);
        if (rendered.robots.includes('noindex')) {
          res.setHeader('X-Robots-Tag', rendered.robots);
        }
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        res.status(rendered.statusCode).set({ 'Content-Type': 'text/html; charset=utf-8' });
        if (req.method === 'HEAD') {
          res.end();
        } else {
          res.end(rendered.html);
        }
      } catch (err) {
        next(err);
      }
    });
  }

  // Global safe error handler — never expose internal stack traces to visitors
  app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
    const errMsg = err instanceof Error ? err.message : 'Unexpected server error';
    console.error('[ServerError]', req.method, req.originalUrl, errMsg);
    if (res.headersSent) return;
    if (req.originalUrl.startsWith('/api/')) {
      res.status(500).json({ error: 'Internal server error. Please try again later.' });
      return;
    }
    res.status(500).type('text/plain').send('Service temporarily unavailable. Please refresh.');
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
    void ensureCloudStoreHydrated(false);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
