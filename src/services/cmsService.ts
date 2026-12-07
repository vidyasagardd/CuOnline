import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  type DocumentData,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { BLOG_ARTICLES_LIST, type BlogArticleItem } from '../data/landingPagesData';
import { UNIVERSITY_INFO } from '../data/cuolData';
import {
  auth,
  db,
  isPrimaryAdminEmail,
  storage,
} from '../firebase';
import { supabase, supabasePublicLeads } from '../lib/supabase';
import type {
  BlogAuthorItem,
  BlogCategoryItem,
  BlogFaqItem,
  BlogWorkflowStatus,
  CmsBlogPost,
  CmsSettingsDoc,
  MediaLibraryItem,
} from '../types/cms';
import {
  estimateReadTimeFromText,
  htmlToParagraphs,
  isSafeHttpOrRelativeUrl,
  paragraphsToHtml,
  sanitizeBlogHtml,
  slugifyText,
} from '../utils/seoScoring';

export const DEFAULT_CMS_CATEGORIES: Omit<BlogCategoryItem, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'career-guidance',
    name: 'Career Guidance',
    slug: 'career-guidance',
    description: 'Career counselling, interview preparation, and degree pathway advice.',
    fromFirestore: false,
  },
  {
    id: 'education-news',
    name: 'Education News',
    slug: 'education-news',
    description: 'Latest higher education, UGC-DEB, and online university announcements.',
    fromFirestore: false,
  },
  {
    id: 'online-bba',
    name: 'Online BBA',
    slug: 'online-bba',
    description: 'Undergraduate business administration guides, eligibility, and career roles.',
    fromFirestore: false,
  },
  {
    id: 'online-bca',
    name: 'Online BCA',
    slug: 'online-bca',
    description: 'Undergraduate computer applications, coding, and tech career guides.',
    fromFirestore: false,
  },
  {
    id: 'online-mba',
    name: 'Online MBA',
    slug: 'online-mba',
    description: 'Postgraduate MBA specializations, ROI, and corporate placement guides.',
    fromFirestore: false,
  },
  {
    id: 'online-mca',
    name: 'Online MCA',
    slug: 'online-mca',
    description: 'Postgraduate MCA tracks, cloud, AI/ML, and software engineering pathways.',
    fromFirestore: false,
  },
  {
    id: 'university-news',
    name: 'University News',
    slug: 'university-news',
    description: 'Official Online Chandigarh University updates, rankings, and events.',
    fromFirestore: false,
  },
  {
    id: 'career-strategy',
    name: 'Career Strategy',
    slug: 'career-strategy',
    description: 'Career growth guides, global certifications, and leadership pathways.',
    fromFirestore: false,
  },
  {
    id: 'tech-ai',
    name: 'Tech & AI',
    slug: 'tech-ai',
    description: 'Software engineering, AI/ML, BCA, MCA, and government IT exam insights.',
    fromFirestore: false,
  },
  {
    id: 'analytics-mba',
    name: 'Analytics & MBA',
    slug: 'analytics-mba',
    description: 'MBA specializations, data analytics tools, and salary benchmarks.',
    fromFirestore: false,
  },
  {
    id: 'credentials-nep-2020',
    name: 'Credentials & NEP 2020',
    slug: 'credentials-nep-2020',
    description: 'UGC-DEB entitlement, DigiLocker verification, ABC ID, and APAAR guides.',
    fromFirestore: false,
  },
];

export const DEFAULT_CMS_AUTHORS: Omit<BlogAuthorItem, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'cu-online-editorial',
    name: 'Chandigarh University Online',
    slug: 'cu-online-editorial',
    role: 'Official Academic Editorial Team',
    bio: 'Official faculty and academic counselling desk at Online Chandigarh University.',
    email: 'admissions@onlinecu.in',
    fromFirestore: false,
  },
];

export const DEFAULT_CMS_SETTINGS: CmsSettingsDoc = {
  universityName: UNIVERSITY_INFO.name,
  universitySlug: 'cu',
  siteUrl: typeof window !== 'undefined' ? window.location.origin : '',
  defaultMetaTitle: 'Online Chandigarh | UGC-Approved Online Degrees',
  defaultMetaDescription: UNIVERSITY_INFO.metaDescription,
  defaultOgImage: '/cuol/1782740446749_chandigarh-university.webp',
  globalCtaEnabled: true,
  globalCtaHeading: 'Take the Next Step with Online Chandigarh University',
  globalCtaSubheading:
    'UGC-entitled online degrees with flexible live + recorded classes and dedicated placement support.',
  globalCtaButtonText: 'Apply Now',
  globalLeadFormHeading: 'Get Free Career Counselling & Program Fee Details',
};

const LOCAL_BACKUP_KEY = 'cu_cms_local_backup_v1';

export type CloudBackendMode = 'supabase-postgres' | 'supabase-storage' | 'local' | null;

interface ServerCmsCache {
  blogs: CmsBlogPost[];
  deletedBlogIds: string[];
  deletedAtMap?: Record<string, string>;
  hiddenBlogIds: string[];
  categories: BlogCategoryItem[];
  authors: BlogAuthorItem[];
  media: MediaLibraryItem[];
  settings: CmsSettingsDoc | null;
}

function readLocalCmsBackup(): Partial<ServerCmsCache> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(LOCAL_BACKUP_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Partial<ServerCmsCache>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalCmsBackup(next: ServerCmsCache): void {
  if (typeof window === 'undefined') return;
  try {
    const compactMedia = next.media
      .filter((m) => m.url && !m.url.startsWith('/cms-uploads/') && m.url.length <= 220_000)
      .slice(0, 25);
    const payload = {
      blogs: next.blogs.slice(0, 80),
      deletedBlogIds: next.deletedBlogIds.slice(0, 200),
      deletedAtMap: next.deletedAtMap || {},
      hiddenBlogIds: next.hiddenBlogIds.slice(0, 200),
      categories: next.categories.slice(0, 80),
      authors: next.authors.slice(0, 50),
      media: compactMedia,
      settings: next.settings,
    };
    window.localStorage.setItem(LOCAL_BACKUP_KEY, JSON.stringify(payload));
  } catch {
    // Ignore localStorage quota exceeded
  }
}

const initialLocalBackup = readLocalCmsBackup();

const serverCmsCache: ServerCmsCache = {
  blogs: Array.isArray(initialLocalBackup.blogs) ? initialLocalBackup.blogs : [],
  deletedBlogIds: Array.isArray(initialLocalBackup.deletedBlogIds)
    ? initialLocalBackup.deletedBlogIds
    : [],
  deletedAtMap:
    initialLocalBackup.deletedAtMap && typeof initialLocalBackup.deletedAtMap === 'object'
      ? initialLocalBackup.deletedAtMap
      : {},
  hiddenBlogIds: Array.isArray(initialLocalBackup.hiddenBlogIds)
    ? initialLocalBackup.hiddenBlogIds
    : [],
  categories: Array.isArray(initialLocalBackup.categories) ? initialLocalBackup.categories : [],
  authors: Array.isArray(initialLocalBackup.authors) ? initialLocalBackup.authors : [],
  media: Array.isArray(initialLocalBackup.media) ? initialLocalBackup.media : [],
  settings: initialLocalBackup.settings || null,
};

function getBlogVersionTimestamp(blog: Partial<CmsBlogPost>): number {
  const candidates = [blog.updatedAt, blog.publishedAt, blog.createdAt];
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim()) {
      const parsed = Date.parse(c);
      if (!Number.isNaN(parsed)) return parsed;
    }
  }
  return typeof blog.sortTimestamp === 'number' ? blog.sortTimestamp : 0;
}

const serverCmsListeners = new Set<() => void>();
let supabaseCmsReadyState: boolean | null = null;
let cloudBackendState: CloudBackendMode = null;
let postgresTablesReadyState: boolean | null = null;
const supabaseCmsReadyListeners = new Set<(ready: boolean | null) => void>();

export function getSupabaseCmsReady(): boolean | null {
  return supabaseCmsReadyState;
}

export function getCloudBackendMode(): CloudBackendMode {
  return cloudBackendState;
}

export function getPostgresTablesReady(): boolean | null {
  return postgresTablesReadyState;
}

export function subscribeSupabaseCmsReady(
  listener: (ready: boolean | null) => void
): () => void {
  supabaseCmsReadyListeners.add(listener);
  listener(supabaseCmsReadyState);
  return () => {
    supabaseCmsReadyListeners.delete(listener);
  };
}

function setSupabaseCmsReady(ready: boolean | null): void {
  if (supabaseCmsReadyState === ready) return;
  supabaseCmsReadyState = ready;
  for (const listener of supabaseCmsReadyListeners) {
    try {
      listener(ready);
    } catch {
      // Ignore individual listener errors
    }
  }
}

function isMissingSupabaseCmsTableError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  const code = String(err.code || '').toUpperCase();
  const msg = String(err.message || '').toLowerCase();
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    msg.includes('does not exist') ||
    msg.includes('schema cache')
  );
}

function sanitizeAuthorsForPublicMeta(authors: BlogAuthorItem[]): BlogAuthorItem[] {
  return authors.map((a) => ({
    id: a.id,
    name: a.name,
    slug: a.slug,
    role: a.role,
    bio: a.bio,
    avatarUrl: a.avatarUrl,
    fromFirestore: a.fromFirestore,
    createdAt: a.createdAt,
    updatedAt: a.updatedAt,
  }));
}

function mergeBlogsIntoCache(incoming: CmsBlogPost[], onlyPublished = false): void {
  if (!Array.isArray(incoming) || incoming.length === 0) return;
  const deletedSet = new Set(serverCmsCache.deletedBlogIds);
  const merged = new Map<string, CmsBlogPost>();
  for (const existing of serverCmsCache.blogs) {
    if (!deletedSet.has(existing.id)) {
      merged.set(existing.id, existing);
    }
  }
  for (const b of incoming) {
    if (!b?.id || deletedSet.has(b.id)) continue;
    if (onlyPublished && b.status !== 'published') continue;
    const prev = merged.get(b.id);
    if (!prev || getBlogVersionTimestamp(b) >= getBlogVersionTimestamp(prev)) {
      merged.set(b.id, b);
    }
  }
  serverCmsCache.blogs = Array.from(merged.values());
}

function mergeCategoriesIntoCache(incoming: BlogCategoryItem[]): void {
  if (!Array.isArray(incoming) || incoming.length === 0) return;
  const bySlug = new Map<string, BlogCategoryItem>();
  for (const c of serverCmsCache.categories) bySlug.set(c.slug, c);
  for (const c of incoming) {
    if (c?.slug) bySlug.set(c.slug, c);
  }
  serverCmsCache.categories = Array.from(bySlug.values());
}

function mergeAuthorsIntoCache(incoming: BlogAuthorItem[]): void {
  if (!Array.isArray(incoming) || incoming.length === 0) return;
  const byId = new Map<string, BlogAuthorItem>();
  for (const a of serverCmsCache.authors) byId.set(a.id, a);
  for (const a of incoming) {
    if (a?.id) byId.set(a.id, a);
  }
  serverCmsCache.authors = Array.from(byId.values());
}

function mergeMediaIntoCache(incoming: MediaLibraryItem[]): void {
  if (!Array.isArray(incoming) || incoming.length === 0) return;
  const byId = new Map<string, MediaLibraryItem>();
  for (const m of serverCmsCache.media) byId.set(m.id, m);
  for (const m of incoming) {
    if (m?.id) byId.set(m.id, m);
  }
  serverCmsCache.media = Array.from(byId.values());
}

function emitServerCmsChange(): void {
  writeLocalCmsBackup(serverCmsCache);
  for (const listener of serverCmsListeners) {
    try {
      listener();
    } catch {
      // Ignore individual listener errors
    }
  }
}

function subscribeServerCache(listener: () => void): () => void {
  serverCmsListeners.add(listener);
  return () => {
    serverCmsListeners.delete(listener);
  };
}

let publicHydratePromise: Promise<void> | null = null;
async function hydratePublicServerCms(force = false): Promise<void> {
  if (!force && publicHydratePromise) return publicHydratePromise;
  publicHydratePromise = (async () => {
    let serverConfirmedCloud = false;
    try {
      const res = await fetch('/api/cms/public');
      if (res.ok) {
        const data = (await res.json()) as Partial<ServerCmsCache> & {
          supabaseCmsReady?: boolean;
          cloudSyncReady?: boolean;
          postgresTablesReady?: boolean;
          cloudBackend?: CloudBackendMode;
        };
        if (typeof data.postgresTablesReady === 'boolean') {
          postgresTablesReadyState = data.postgresTablesReady;
        }
        if (data.cloudBackend) {
          cloudBackendState = data.cloudBackend;
        }
        const isCloudReady =
          typeof data.cloudSyncReady === 'boolean'
            ? data.cloudSyncReady
            : typeof data.supabaseCmsReady === 'boolean'
              ? data.supabaseCmsReady
              : null;
        if (typeof isCloudReady === 'boolean') {
          serverConfirmedCloud = isCloudReady;
          setSupabaseCmsReady(isCloudReady);
        }
        if (Array.isArray(data.hiddenBlogIds)) {
          serverCmsCache.hiddenBlogIds = data.hiddenBlogIds;
          const hiddenSet = new Set(data.hiddenBlogIds);
          serverCmsCache.blogs = serverCmsCache.blogs.filter(
            (b) => !(hiddenSet.has(b.id) && b.status === 'published')
          );
        }
        if (Array.isArray(data.blogs)) {
          mergeBlogsIntoCache(data.blogs, true);
        }
        if (Array.isArray(data.categories)) {
          mergeCategoriesIntoCache(data.categories);
        }
        if (Array.isArray(data.authors)) {
          mergeAuthorsIntoCache(data.authors);
        }
        if (data.settings) {
          serverCmsCache.settings = data.settings;
        }
      }
    } catch {
      // Continue to direct Supabase fallback
    }

    // Direct Supabase public read fallback (works even across cold containers / CDN)
    try {
      const { data: postRows, error: postErr } = await supabasePublicLeads
        .from('cms_posts')
        .select('data')
        .eq('status', 'published');

      if (!postErr) {
        postgresTablesReadyState = true;
        cloudBackendState = 'supabase-postgres';
        setSupabaseCmsReady(true);
        const sbBlogs = (postRows || [])
          .map((row) => row?.data as CmsBlogPost | undefined)
          .filter((b): b is CmsBlogPost => Boolean(b?.id && b?.slug));
        mergeBlogsIntoCache(sbBlogs, true);

        const { data: metaRows } = await supabasePublicLeads
          .from('cms_meta')
          .select('key,data')
          .in('key', ['categories', 'authors', 'settings']);
        for (const row of metaRows || []) {
          if (row.key === 'categories' && Array.isArray(row.data)) {
            mergeCategoriesIntoCache(row.data as BlogCategoryItem[]);
          } else if (row.key === 'authors' && Array.isArray(row.data)) {
            mergeAuthorsIntoCache(row.data as BlogAuthorItem[]);
          } else if (row.key === 'settings' && row.data && typeof row.data === 'object') {
            serverCmsCache.settings = row.data as CmsSettingsDoc;
          }
        }
      } else if (isMissingSupabaseCmsTableError(postErr)) {
        postgresTablesReadyState = false;
        if (!serverConfirmedCloud) {
          setSupabaseCmsReady(false);
        }
      }
    } catch {
      // Graceful offline fallback
    }

    emitServerCmsChange();
  })().finally(() => {
    publicHydratePromise = null;
  });
  return publicHydratePromise;
}

async function getCmsAdminSession(
  errorMessage = 'Admin sign-in is required.',
  forceRefresh = false
): Promise<{ authHeader: string; uid: string; hasFirebaseAuth: boolean }> {
  const fbUser = auth.currentUser;
  if (fbUser) {
    const token = await fbUser.getIdToken(forceRefresh);
    return {
      authHeader: `Bearer ${token}`,
      uid: fbUser.uid,
      hasFirebaseAuth: true,
    };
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
  if (session?.access_token && session.user?.id) {
    return {
      authHeader: `Bearer ${session.access_token}`,
      uid: session.user.id,
      hasFirebaseAuth: false,
    };
  }

  throw new Error(errorMessage);
}

async function fetchAdminCmsWithAuth(
  url: string,
  init: RequestInit = {},
  errorMessage = 'Admin sign-in is required.'
): Promise<Response> {
  const session = await getCmsAdminSession(errorMessage, false);
  const res = await fetch(url, {
    ...init,
    headers: {
      ...(init.headers || {}),
      Authorization: session.authHeader,
    },
  });
  if (res.status === 401) {
    const freshSession = await getCmsAdminSession(errorMessage, true);
    return fetch(url, {
      ...init,
      headers: {
        ...(init.headers || {}),
        Authorization: freshSession.authHeader,
      },
    });
  }
  return res;
}

async function hydrateAdminServerCms(): Promise<void> {
  try {
    let serverConfirmedCloud = false;
    try {
      const res = await fetchAdminCmsWithAuth('/api/admin/cms/bootstrap');
      if (res.ok) {
        const data = (await res.json()) as Partial<ServerCmsCache> & {
          supabaseCmsReady?: boolean;
          cloudSyncReady?: boolean;
          postgresTablesReady?: boolean;
          cloudBackend?: CloudBackendMode;
        };
        if (typeof data.postgresTablesReady === 'boolean') {
          postgresTablesReadyState = data.postgresTablesReady;
        }
        if (data.cloudBackend) {
          cloudBackendState = data.cloudBackend;
        }
        const isCloudReady =
          typeof data.cloudSyncReady === 'boolean'
            ? data.cloudSyncReady
            : typeof data.supabaseCmsReady === 'boolean'
              ? data.supabaseCmsReady
              : null;
        if (typeof isCloudReady === 'boolean') {
          serverConfirmedCloud = isCloudReady;
          setSupabaseCmsReady(isCloudReady);
        }
        if (data.deletedAtMap && typeof data.deletedAtMap === 'object') {
          serverCmsCache.deletedAtMap = data.deletedAtMap;
        }
        if (Array.isArray(data.deletedBlogIds)) {
          serverCmsCache.deletedBlogIds = data.deletedBlogIds;
          const deletedSet = new Set(data.deletedBlogIds);
          serverCmsCache.blogs = serverCmsCache.blogs.filter((b) => !deletedSet.has(b.id));
        }
        if (Array.isArray(data.blogs)) mergeBlogsIntoCache(data.blogs, false);
        if (Array.isArray(data.categories)) mergeCategoriesIntoCache(data.categories);
        if (Array.isArray(data.authors)) mergeAuthorsIntoCache(data.authors);
        if (Array.isArray(data.media)) mergeMediaIntoCache(data.media);
        if (data.settings) serverCmsCache.settings = data.settings;
      }
    } catch {
      // Continue to direct Supabase admin hydrate
    }

    // Direct Supabase admin hydration when Supabase session is active
    const { data: sbSessionData } = await supabase.auth.getSession();
    if (sbSessionData.session?.access_token) {
      const { data: postRows, error: postErr } = await supabase
        .from('cms_posts')
        .select('data');
      if (!postErr) {
        postgresTablesReadyState = true;
        cloudBackendState = 'supabase-postgres';
        setSupabaseCmsReady(true);
        const sbBlogs = (postRows || [])
          .map((row) => row?.data as CmsBlogPost | undefined)
          .filter((b): b is CmsBlogPost => Boolean(b?.id && b?.slug));
        mergeBlogsIntoCache(sbBlogs, false);

        const { data: metaRows } = await supabase
          .from('cms_meta')
          .select('key,data')
          .in('key', ['categories', 'authors', 'media', 'settings']);
        for (const row of metaRows || []) {
          if (row.key === 'categories' && Array.isArray(row.data)) {
            mergeCategoriesIntoCache(row.data as BlogCategoryItem[]);
          } else if (row.key === 'authors' && Array.isArray(row.data)) {
            mergeAuthorsIntoCache(row.data as BlogAuthorItem[]);
          } else if (row.key === 'media' && Array.isArray(row.data)) {
            mergeMediaIntoCache(row.data as MediaLibraryItem[]);
          } else if (row.key === 'settings' && row.data && typeof row.data === 'object') {
            serverCmsCache.settings = row.data as CmsSettingsDoc;
          }
        }
      } else if (isMissingSupabaseCmsTableError(postErr)) {
        postgresTablesReadyState = false;
        if (!serverConfirmedCloud) {
          setSupabaseCmsReady(false);
        }
      }
    }

    emitServerCmsChange();
  } catch {
    // Not signed in or offline
  }
}

async function persistBlogToSupabaseDirect(
  blog: CmsBlogPost,
  alreadyPersistedByServer?: boolean
): Promise<boolean> {
  if (alreadyPersistedByServer) {
    setSupabaseCmsReady(true);
    return true;
  }
  const { data: sbSession } = await supabase.auth.getSession();
  if (!sbSession.session?.access_token) return false;

  const { error } = await supabase.from('cms_posts').upsert(
    {
      id: blog.id,
      slug: blog.slug,
      status: blog.status,
      data: blog,
      updated_at: blog.updatedAt || new Date().toISOString(),
      updated_by: sbSession.session.user?.email || 'admin',
    },
    { onConflict: 'id' }
  );
  if (!error) {
    setSupabaseCmsReady(true);
    return true;
  }
  if (isMissingSupabaseCmsTableError(error)) {
    setSupabaseCmsReady(false);
    return false;
  }
  throw new Error(`Supabase CMS save failed: ${error.message}`);
}

async function deleteBlogFromSupabaseDirect(
  id: string,
  alreadyDeletedByServer?: boolean
): Promise<void> {
  if (alreadyDeletedByServer) {
    setSupabaseCmsReady(true);
    return;
  }
  const { data: sbSession } = await supabase.auth.getSession();
  if (!sbSession.session?.access_token) return;

  const { error } = await supabase.from('cms_posts').delete().eq('id', id);
  if (!error) {
    setSupabaseCmsReady(true);
    return;
  }
  if (isMissingSupabaseCmsTableError(error)) {
    setSupabaseCmsReady(false);
    return;
  }
  throw new Error(`Supabase CMS delete failed: ${error.message}`);
}

async function persistMetaToSupabaseDirect(
  key: 'categories' | 'authors' | 'media' | 'settings',
  data: unknown,
  alreadyPersistedByServer?: boolean
): Promise<boolean> {
  if (alreadyPersistedByServer) {
    setSupabaseCmsReady(true);
    return true;
  }
  const { data: sbSession } = await supabase.auth.getSession();
  if (!sbSession.session?.access_token) return false;

  const payload =
    key === 'authors' && Array.isArray(data)
      ? sanitizeAuthorsForPublicMeta(data as BlogAuthorItem[])
      : data;

  const { error } = await supabase.from('cms_meta').upsert(
    {
      key,
      data: payload,
      updated_at: new Date().toISOString(),
      updated_by: sbSession.session.user?.email || 'admin',
    },
    { onConflict: 'key' }
  );
  if (!error) {
    setSupabaseCmsReady(true);
    return true;
  }
  if (isMissingSupabaseCmsTableError(error)) {
    setSupabaseCmsReady(false);
    return false;
  }
  throw new Error(`Supabase CMS ${key} save failed: ${error.message}`);
}

export function mapDefaultArticleToCms(item: BlogArticleItem): CmsBlogPost {
  const catSlug = slugifyText(item.category);
  const contentHtml = item.contentHtml?.trim()
    ? item.contentHtml
    : paragraphsToHtml(item.paragraphs);
  return {
    id: item.id,
    slug: item.id,
    title: item.title,
    category: item.category,
    categoryId: catSlug,
    categorySlug: catSlug,
    tags: item.tags?.length ? item.tags : [item.category, item.recommendedProgram].filter(Boolean),
    status: 'published',
    date: item.date,
    readTime: item.readTime,
    author: item.author,
    excerpt: item.excerpt,
    featuredImage: item.featuredImage,
    featuredImageAlt: item.featuredImageAlt,
    featuredImageTitle: item.featuredImageTitle,
    contentHtml,
    paragraphs: item.paragraphs,
    keyTakeaways: item.keyTakeaways,
    faqs: item.faqs || [],
    recommendedProgram: item.recommendedProgram,
    courseCode: item.courseCode,
    ctaEnabled: true,
    ctaText: 'Apply Now',
    metaTitle: item.metaTitle || `${item.title} | Online Chandigarh`,
    metaDescription: item.metaDescription || item.excerpt,
    focusKeyword: item.focusKeyword,
    ogImage: item.featuredImage,
    robotsMeta: 'index, follow',
    createdAt: item.createdAt,
    updatedAt: item.updatedAt || item.createdAt,
    fromFirestore: false,
    sortTimestamp: item.createdAt ? Date.parse(item.createdAt) || 0 : 0,
  };
}

export function mapFirestoreDocToCms(id: string, data: DocumentData): CmsBlogPost {
  const createdTs =
    data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now();
  const paragraphs = Array.isArray(data.paragraphs) ? data.paragraphs.map(String) : [];
  const rawContentHtml = typeof data.contentHtml === 'string' ? data.contentHtml : '';
  const contentHtml = rawContentHtml.trim() ? rawContentHtml : paragraphsToHtml(paragraphs);
  const faqs: BlogFaqItem[] = Array.isArray(data.faqs)
    ? data.faqs
        .filter((f) => f && typeof f.question === 'string' && typeof f.answer === 'string')
        .map((f) => ({ question: String(f.question), answer: String(f.answer) }))
    : [];

  const category = String(data.category || 'Career Strategy');
  const slug = String(data.slug || id);

  return {
    id,
    slug,
    title: String(data.title || ''),
    category,
    categoryId: data.categoryId ? String(data.categoryId) : slugifyText(category),
    categorySlug: data.categorySlug ? String(data.categorySlug) : slugifyText(category),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    status: (data.status as BlogWorkflowStatus) || 'published',
    scheduledAt: data.scheduledAt ? String(data.scheduledAt) : undefined,
    publishedAt: data.publishedAt ? String(data.publishedAt) : undefined,
    date: String(data.date || ''),
    readTime: String(data.readTime || estimateReadTimeFromText(contentHtml, paragraphs)),
    author: String(data.author || 'Chandigarh University Online'),
    authorId: data.authorId ? String(data.authorId) : undefined,
    authorUid: data.authorUid ? String(data.authorUid) : undefined,
    excerpt: String(data.excerpt || ''),
    featuredImage: data.featuredImage ? String(data.featuredImage) : undefined,
    featuredImageAlt: data.featuredImageAlt ? String(data.featuredImageAlt) : undefined,
    featuredImageTitle: data.featuredImageTitle ? String(data.featuredImageTitle) : undefined,
    contentHtml,
    paragraphs,
    keyTakeaways: Array.isArray(data.keyTakeaways) ? data.keyTakeaways.map(String) : [],
    faqs,
    recommendedProgram: String(data.recommendedProgram || 'Online MBA'),
    courseCode: data.courseCode ? String(data.courseCode) : undefined,
    ctaEnabled: typeof data.ctaEnabled === 'boolean' ? data.ctaEnabled : true,
    ctaText: data.ctaText ? String(data.ctaText) : 'Apply Now',
    metaTitle: data.metaTitle ? String(data.metaTitle) : undefined,
    metaDescription: data.metaDescription ? String(data.metaDescription) : undefined,
    focusKeyword: data.focusKeyword ? String(data.focusKeyword) : undefined,
    primaryKeyword: data.primaryKeyword ? String(data.primaryKeyword) : undefined,
    canonicalUrl: data.canonicalUrl ? String(data.canonicalUrl) : undefined,
    robotsMeta: (data.robotsMeta as CmsBlogPost['robotsMeta']) || 'index, follow',
    ogTitle: data.ogTitle ? String(data.ogTitle) : undefined,
    ogDescription: data.ogDescription ? String(data.ogDescription) : undefined,
    ogImage: data.ogImage ? String(data.ogImage) : undefined,
    seoScore: typeof data.seoScore === 'number' ? data.seoScore : undefined,
    createdAt:
      data.createdAt instanceof Timestamp
        ? data.createdAt.toDate().toISOString()
        : undefined,
    updatedAt:
      data.updatedAt instanceof Timestamp
        ? data.updatedAt.toDate().toISOString()
        : undefined,
    fromFirestore: true,
    sortTimestamp: createdTs,
  };
}

function mergeBlogsList(
  firestoreDocs: CmsBlogPost[],
  onlyPublished: boolean
): CmsBlogPost[] {
  const deletedSet = new Set(serverCmsCache.deletedBlogIds);
  const hiddenSet = onlyPublished
    ? new Set([...serverCmsCache.deletedBlogIds, ...serverCmsCache.hiddenBlogIds])
    : deletedSet;
  const byId = new Map<string, CmsBlogPost>();
  for (const def of BLOG_ARTICLES_LIST.map(mapDefaultArticleToCms)) {
    if (hiddenSet.has(def.id)) continue;
    byId.set(def.id, def);
  }
  for (const fsDoc of firestoreDocs) {
    if (deletedSet.has(fsDoc.id)) continue;
    byId.set(fsDoc.id, fsDoc);
  }
  for (const srvDoc of serverCmsCache.blogs) {
    if (deletedSet.has(srvDoc.id)) continue;
    const existing = byId.get(srvDoc.id);
    if (!existing) {
      byId.set(srvDoc.id, srvDoc);
      continue;
    }
    // Never overwrite a newer or equal Cloud Firestore document with stale container cache
    if (existing.fromFirestore) {
      const srvTs = getBlogVersionTimestamp(srvDoc);
      const fsTs = getBlogVersionTimestamp(existing);
      if (srvTs > fsTs + 2000) {
        byId.set(srvDoc.id, srvDoc);
      }
    } else {
      byId.set(srvDoc.id, srvDoc);
    }
  }

  let list = Array.from(byId.values());
  if (onlyPublished) {
    list = list.filter((b) => b.status === 'published' && !hiddenSet.has(b.id));
  }
  list.sort((a, b) => (b.sortTimestamp || 0) - (a.sortTimestamp || 0));
  return list;
}

export function subscribePublicPublishedBlogs(
  onData: (blogs: CmsBlogPost[]) => void,
  onError?: (err: unknown) => void
): () => void {
  let latestFirestoreDocs: CmsBlogPost[] = [];
  const emit = () => onData(mergeBlogsList(latestFirestoreDocs, true));

  void hydratePublicServerCms(true).then(emit);
  const unsubServer = subscribeServerCache(emit);

  const q = query(collection(db, 'blogs'), where('status', '==', 'published'));
  const unsubFirestore = onSnapshot(
    q,
    (snapshot) => {
      latestFirestoreDocs = snapshot.docs.map((d) => mapFirestoreDocToCms(d.id, d.data()));
      emit();
    },
    (error) => {
      emit();
      onError?.(error);
    }
  );

  return () => {
    unsubServer();
    unsubFirestore();
  };
}

export function subscribeAdminAllBlogs(
  onData: (blogs: CmsBlogPost[]) => void,
  onError?: (err: unknown) => void
): () => void {
  let latestFirestoreDocs: CmsBlogPost[] = [];
  const emit = () => onData(mergeBlogsList(latestFirestoreDocs, false));

  void hydrateAdminServerCms().then(emit);
  const unsubServer = subscribeServerCache(emit);

  const user = auth.currentUser;
  if (!user) {
    emit();
    return unsubServer;
  }

  const q = isPrimaryAdminEmail(user.email)
    ? collection(db, 'blogs')
    : query(collection(db, 'blogs'), where('authorUid', '==', user.uid));

  const unsubFirestore = onSnapshot(
    q,
    (snapshot) => {
      latestFirestoreDocs = snapshot.docs.map((d) => mapFirestoreDocToCms(d.id, d.data()));
      emit();
    },
    (error) => {
      emit();
      onError?.(error);
    }
  );

  return () => {
    unsubServer();
    unsubFirestore();
  };
}

export interface SaveBlogInput {
  existingDocId?: string | null;
  existsInFirestore: boolean;
  title: string;
  slug: string;
  category: string;
  categoryId?: string;
  categorySlug?: string;
  tags: string[];
  status: BlogWorkflowStatus;
  scheduledAt?: string;
  date?: string;
  author: string;
  authorId?: string;
  excerpt: string;
  featuredImage?: string;
  featuredImageAlt?: string;
  featuredImageTitle?: string;
  contentHtml: string;
  keyTakeaways: string[];
  faqs: BlogFaqItem[];
  recommendedProgram: string;
  courseCode?: string;
  ctaEnabled: boolean;
  ctaText?: string;
  metaTitle?: string;
  metaDescription?: string;
  focusKeyword?: string;
  primaryKeyword?: string;
  canonicalUrl?: string;
  robotsMeta?: 'index, follow' | 'noindex, follow' | 'noindex, nofollow';
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  seoScore?: number;
}

function buildFirestoreBlogPayload(blog: CmsBlogPost): Record<string, unknown> {
  const cleanTitle = (blog.title || 'Untitled Article').trim().slice(0, 180);
  const safeTitle = cleanTitle.length >= 5 ? cleanTitle : `${cleanTitle} Guide`.slice(0, 180);
  const cleanExcerpt = (blog.excerpt || safeTitle).trim().slice(0, 500);
  const safeExcerpt =
    cleanExcerpt.length >= 10 ? cleanExcerpt : `${safeTitle} — Chandigarh University Online guide.`.slice(0, 500);
  const cleanCategory = (blog.category || 'Career Guidance').trim().slice(0, 80);
  const safeCategory = cleanCategory.length >= 2 ? cleanCategory : 'Career Guidance';
  const cleanAuthor = (blog.author || 'Chandigarh University Online').trim().slice(0, 100);
  const safeAuthor = cleanAuthor.length >= 2 ? cleanAuthor : 'Chandigarh University Online';
  const cleanProgram = (blog.recommendedProgram || 'Online MBA').trim().slice(0, 120);
  const safeProgram = cleanProgram.length >= 2 ? cleanProgram : 'Online MBA';
  const cleanDate = (blog.date || new Date().toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' }))
    .trim()
    .slice(0, 40);
  const safeDate = cleanDate.length >= 3 ? cleanDate : 'December 05, 2026';
  const cleanReadTime = (blog.readTime || '4 min read').trim().slice(0, 30);
  const safeReadTime = cleanReadTime.length >= 3 ? cleanReadTime : '4 min read';

  const cleanSlug =
    (blog.slug || blog.id || slugifyText(safeTitle, 90)).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128) ||
    `blog-${Date.now()}`;

  const safeHtml = sanitizeBlogHtml(blog.contentHtml || paragraphsToHtml(blog.paragraphs || [])).slice(0, 120000);
  const safeParagraphs = (Array.isArray(blog.paragraphs) && blog.paragraphs.length > 0
    ? blog.paragraphs
    : htmlToParagraphs(safeHtml)
  )
    .slice(0, 50)
    .map((p) => String(p).slice(0, 7500));

  const safeTakeaways = (Array.isArray(blog.keyTakeaways) ? blog.keyTakeaways : [])
    .slice(0, 15)
    .map((t) => String(t).trim().slice(0, 290))
    .filter(Boolean);

  const safeFaqs = (Array.isArray(blog.faqs) ? blog.faqs : [])
    .slice(0, 20)
    .filter((f) => f && f.question?.trim() && f.answer?.trim())
    .map((f) => ({
      question: String(f.question).trim().slice(0, 300),
      answer: String(f.answer).trim().slice(0, 1500),
    }));

  const payload: Record<string, unknown> = {
    title: safeTitle,
    slug: cleanSlug,
    category: safeCategory,
    categoryId: (blog.categoryId || slugifyText(safeCategory)).slice(0, 128),
    categorySlug: (blog.categorySlug || slugifyText(safeCategory)).slice(0, 128),
    tags: (Array.isArray(blog.tags) ? blog.tags : []).map((t) => String(t).slice(0, 60)).slice(0, 15),
    status: blog.status || 'published',
    date: safeDate,
    readTime: safeReadTime,
    author: safeAuthor,
    excerpt: safeExcerpt,
    contentHtml: safeHtml,
    paragraphs: safeParagraphs,
    keyTakeaways: safeTakeaways,
    faqs: safeFaqs,
    recommendedProgram: safeProgram,
    ctaEnabled: typeof blog.ctaEnabled === 'boolean' ? blog.ctaEnabled : true,
    robotsMeta: blog.robotsMeta || 'index, follow',
    updatedAt: serverTimestamp(),
  };

  if (blog.authorId) payload.authorId = String(blog.authorId).slice(0, 128);
  if (blog.scheduledAt) payload.scheduledAt = String(blog.scheduledAt).slice(0, 60);
  if (blog.status === 'published') {
    payload.publishedAt = String(blog.publishedAt || new Date().toISOString()).slice(0, 60);
  }
  if (
    blog.featuredImage &&
    !blog.featuredImage.startsWith('/cms-uploads/') &&
    blog.featuredImage.length <= 249000
  ) {
    payload.featuredImage = blog.featuredImage;
  }
  if (blog.featuredImageAlt) payload.featuredImageAlt = String(blog.featuredImageAlt).slice(0, 240);
  if (blog.featuredImageTitle) payload.featuredImageTitle = String(blog.featuredImageTitle).slice(0, 240);
  if (blog.courseCode && /^[a-zA-Z0-9_-]{0,80}$/.test(blog.courseCode)) {
    payload.courseCode = blog.courseCode;
  }
  if (blog.ctaText) payload.ctaText = String(blog.ctaText).slice(0, 120);
  if (blog.metaTitle) payload.metaTitle = String(blog.metaTitle).slice(0, 160);
  if (blog.metaDescription) payload.metaDescription = String(blog.metaDescription).slice(0, 320);
  if (blog.focusKeyword) payload.focusKeyword = String(blog.focusKeyword).slice(0, 120);
  if (blog.primaryKeyword) payload.primaryKeyword = String(blog.primaryKeyword).slice(0, 120);
  if (blog.canonicalUrl) payload.canonicalUrl = String(blog.canonicalUrl).slice(0, 300);
  if (blog.ogTitle) payload.ogTitle = String(blog.ogTitle).slice(0, 160);
  if (blog.ogDescription) payload.ogDescription = String(blog.ogDescription).slice(0, 320);
  if (
    blog.ogImage &&
    blog.ogImage !== blog.featuredImage &&
    !blog.ogImage.startsWith('/cms-uploads/') &&
    blog.ogImage.length <= 249000
  ) {
    payload.ogImage = blog.ogImage;
  }
  if (typeof blog.seoScore === 'number') {
    payload.seoScore = Math.max(0, Math.min(100, Math.round(blog.seoScore)));
  }

  return payload;
}

export async function saveBlogPostToFirestore(input: SaveBlogInput): Promise<string> {
  const cleanSlug =
    (input.existingDocId || slugifyText(input.slug || input.title, 90)) ||
    `blog-${Date.now()}`;

  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleanSlug)) {
    throw new Error('URL slug may only contain letters, numbers, underscores, and hyphens.');
  }

  const sanitizedHtml = sanitizeBlogHtml(input.contentHtml).slice(0, 120000);
  const paragraphs = htmlToParagraphs(sanitizedHtml);
  const readTime = estimateReadTimeFromText(sanitizedHtml, paragraphs);
  const displayDate =
    input.date ||
    new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: '2-digit',
      year: 'numeric',
    });

  // 1. Save via authenticated Server CMS API
  const serverRes = await fetchAdminCmsWithAuth(
    '/api/admin/cms/blogs',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...input,
        slug: cleanSlug,
        contentHtml: sanitizedHtml,
        paragraphs,
        readTime,
        date: displayDate,
      }),
    },
    'You must be signed in as an admin to save blog posts.'
  );

  const serverBody = (await serverRes.json().catch(() => ({}))) as {
    blog?: CmsBlogPost;
    supabasePersisted?: boolean;
    error?: string;
  };
  if (!serverRes.ok || !serverBody.blog) {
    throw new Error(serverBody.error || `Failed to save blog post (${serverRes.status}).`);
  }

  serverCmsCache.blogs = [
    serverBody.blog,
    ...serverCmsCache.blogs.filter((b) => b.id !== serverBody.blog!.id),
  ];
  serverCmsCache.deletedBlogIds = serverCmsCache.deletedBlogIds.filter(
    (dId) => dId !== serverBody.blog!.id && dId !== serverBody.blog!.slug
  );
  if (serverCmsCache.deletedAtMap) {
    delete serverCmsCache.deletedAtMap[serverBody.blog.id];
    if (serverBody.blog.slug) delete serverCmsCache.deletedAtMap[serverBody.blog.slug];
  }
  serverCmsCache.hiddenBlogIds = serverCmsCache.hiddenBlogIds.filter(
    (hId) => hId !== serverBody.blog!.id && hId !== serverBody.blog!.slug
  );
  emitServerCmsChange();

  await persistBlogToSupabaseDirect(serverBody.blog, serverBody.supabasePersisted);

  // 2. Persist permanently to Cloud Firestore whenever owner Google session is active
  const fbUser = auth.currentUser;
  if (fbUser) {
    try {
      const payload = buildFirestoreBlogPayload(serverBody.blog);
      const blogRef = doc(db, 'blogs', cleanSlug);
      const snap = await getDoc(blogRef);
      if (snap.exists()) {
        await updateDoc(blogRef, payload);
      } else {
        await setDoc(blogRef, {
          ...payload,
          authorUid: fbUser.uid,
          createdAt: serverTimestamp(),
        });
      }
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      console.error('Cloud Firestore blog save error:', { cleanSlug, detail });
      throw new Error(
        `Cloud Firestore save failed: ${detail}. Check that your image size & fields are valid.`
      );
    }
  }

  return cleanSlug;
}

export async function updateBlogStatus(
  id: string,
  status: BlogWorkflowStatus,
  fallbackPost?: CmsBlogPost
): Promise<void> {
  const res = await fetchAdminCmsWithAuth(
    `/api/admin/cms/blogs/${encodeURIComponent(id)}/status`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status, fallbackPost }),
    },
    'Admin sign-in is required to update blog status.'
  );
  const body = (await res.json().catch(() => ({}))) as {
    blog?: CmsBlogPost;
    supabasePersisted?: boolean;
    error?: string;
  };
  if (!res.ok || !body.blog) {
    throw new Error(body.error || 'Unable to update blog status.');
  }

  serverCmsCache.blogs = [
    body.blog,
    ...serverCmsCache.blogs.filter((b) => b.id !== body.blog!.id),
  ];
  serverCmsCache.deletedBlogIds = serverCmsCache.deletedBlogIds.filter(
    (dId) => dId !== id && dId !== body.blog!.id
  );
  if (serverCmsCache.deletedAtMap) {
    delete serverCmsCache.deletedAtMap[id];
    delete serverCmsCache.deletedAtMap[body.blog.id];
  }
  if (status === 'published') {
    serverCmsCache.hiddenBlogIds = serverCmsCache.hiddenBlogIds.filter(
      (hId) => hId !== id && hId !== body.blog!.id
    );
  } else if (!serverCmsCache.hiddenBlogIds.includes(id)) {
    serverCmsCache.hiddenBlogIds = [id, ...serverCmsCache.hiddenBlogIds];
  }
  emitServerCmsChange();

  await persistBlogToSupabaseDirect(body.blog, body.supabasePersisted);

  if (auth.currentUser) {
    try {
      const blogRef = doc(db, 'blogs', id);
      const snap = await getDoc(blogRef);
      if (snap.exists()) {
        await updateDoc(blogRef, {
          status,
          ...(status === 'published' ? { publishedAt: new Date().toISOString() } : {}),
          updatedAt: serverTimestamp(),
        });
      } else if (body.blog) {
        const payload = buildFirestoreBlogPayload(body.blog);
        await setDoc(blogRef, {
          ...payload,
          authorUid: auth.currentUser.uid,
          createdAt: serverTimestamp(),
        });
      }
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      console.error('Cloud Firestore status update failed:', { id, status, detail });
      throw new Error(`Cloud Firestore status update failed: ${detail}`);
    }
  }
}

export async function deleteBlogPost(id: string): Promise<void> {
  const res = await fetchAdminCmsWithAuth(
    `/api/admin/cms/blogs/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
    },
    'Admin sign-in is required to delete blog posts.'
  );
  const deleteBody = (await res.json().catch(() => ({}))) as {
    supabasePersisted?: boolean;
    error?: string;
  };
  if (!res.ok) {
    throw new Error(deleteBody.error || 'Unable to delete blog post.');
  }

  serverCmsCache.blogs = serverCmsCache.blogs.filter((b) => b.id !== id && b.slug !== id);
  if (!serverCmsCache.deletedBlogIds.includes(id)) {
    serverCmsCache.deletedBlogIds = [id, ...serverCmsCache.deletedBlogIds].slice(0, 200);
  }
  serverCmsCache.deletedAtMap = {
    ...(serverCmsCache.deletedAtMap || {}),
    [id]: new Date().toISOString(),
  };
  if (!serverCmsCache.hiddenBlogIds.includes(id)) {
    serverCmsCache.hiddenBlogIds = [id, ...serverCmsCache.hiddenBlogIds].slice(0, 200);
  }
  emitServerCmsChange();

  await deleteBlogFromSupabaseDirect(id, deleteBody.supabasePersisted);

  if (auth.currentUser) {
    try {
      await deleteDoc(doc(db, 'blogs', id));
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      console.error('Cloud Firestore blog delete failed:', { id, detail });
      throw new Error(`Cloud Firestore delete failed: ${detail}`);
    }
  }
}

// Categories CRUD
export function subscribeCategories(
  onData: (items: BlogCategoryItem[]) => void
): () => void {
  let latestFirestoreDocs: BlogCategoryItem[] = [];
  const emit = () => {
    const bySlug = new Map<string, BlogCategoryItem>();
    for (const def of DEFAULT_CMS_CATEGORIES) bySlug.set(def.slug, def);
    for (const fsCat of latestFirestoreDocs) bySlug.set(fsCat.slug, fsCat);
    for (const srvCat of serverCmsCache.categories) bySlug.set(srvCat.slug, srvCat);
    onData(Array.from(bySlug.values()));
  };

  void hydratePublicServerCms().then(emit);
  const unsubServer = subscribeServerCache(emit);

  const q = query(collection(db, 'categories'), where('slug', '>', ''));
  const unsubFirestore = onSnapshot(
    q,
    (snap) => {
      latestFirestoreDocs = snap.docs.map((d) => ({
        id: d.id,
        name: String(d.data().name || ''),
        slug: String(d.data().slug || d.id),
        description: d.data().description ? String(d.data().description) : '',
        fromFirestore: true,
      }));
      emit();
    },
    () => {
      emit();
    }
  );

  return () => {
    unsubServer();
    unsubFirestore();
  };
}

export async function saveCategory(
  name: string,
  slugInput: string,
  description: string,
  existingId?: string | null
): Promise<string> {
  const slug = existingId || slugifyText(slugInput || name, 80) || `cat-${Date.now()}`;

  const res = await fetchAdminCmsWithAuth(
    '/api/admin/cms/categories',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        existingId,
        name,
        slug,
        description,
      }),
    },
    'Admin sign-in is required to save categories.'
  );
  const body = (await res.json().catch(() => ({}))) as {
    category?: BlogCategoryItem;
    supabasePersisted?: boolean;
    error?: string;
  };
  if (!res.ok || !body.category) {
    throw new Error(body.error || 'Unable to save category.');
  }

  serverCmsCache.categories = [
    body.category,
    ...serverCmsCache.categories.filter((c) => c.id !== body.category!.id),
  ];
  emitServerCmsChange();

  await persistMetaToSupabaseDirect(
    'categories',
    serverCmsCache.categories,
    body.supabasePersisted
  );

  if (auth.currentUser) {
    try {
      const refDoc = doc(db, 'categories', slug);
      const snap = await getDoc(refDoc);
      if (snap.exists()) {
        await updateDoc(refDoc, {
          name: name.trim().slice(0, 80),
          slug,
          description: description.trim().slice(0, 400),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(refDoc, {
          name: name.trim().slice(0, 80),
          slug,
          description: description.trim().slice(0, 400),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      console.error('Cloud Firestore category save failed:', { slug, detail });
      throw new Error(`Cloud Firestore category save failed: ${detail}`);
    }
  }
  return slug;
}

export async function deleteCategory(id: string): Promise<void> {
  const res = await fetchAdminCmsWithAuth(
    `/api/admin/cms/categories/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
    },
    'Admin sign-in is required to delete categories.'
  );
  const deleteBody = (await res.json().catch(() => ({}))) as {
    supabasePersisted?: boolean;
    error?: string;
  };
  if (!res.ok) {
    throw new Error(deleteBody.error || 'Unable to delete category.');
  }
  serverCmsCache.categories = serverCmsCache.categories.filter((c) => c.id !== id);
  emitServerCmsChange();

  await persistMetaToSupabaseDirect(
    'categories',
    serverCmsCache.categories,
    deleteBody.supabasePersisted
  );

  if (auth.currentUser) {
    try {
      await deleteDoc(doc(db, 'categories', id));
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      console.error('Cloud Firestore category delete failed:', { id, detail });
      throw new Error(`Cloud Firestore category delete failed: ${detail}`);
    }
  }
}

// Authors CRUD
export function subscribeAuthors(onData: (items: BlogAuthorItem[]) => void): () => void {
  let latestFirestoreDocs: BlogAuthorItem[] = [];
  const emit = () => {
    const byId = new Map<string, BlogAuthorItem>();
    for (const fsAuth of latestFirestoreDocs) byId.set(fsAuth.id, fsAuth);
    for (const srvAuth of serverCmsCache.authors) byId.set(srvAuth.id, srvAuth);
    const merged = Array.from(byId.values());
    onData(merged.length > 0 ? merged : DEFAULT_CMS_AUTHORS);
  };

  void hydratePublicServerCms().then(emit);
  const unsubServer = subscribeServerCache(emit);

  const q = query(collection(db, 'authors'), where('slug', '>', ''));
  const unsubFirestore = onSnapshot(
    q,
    (snap) => {
      latestFirestoreDocs = snap.docs.map((d) => ({
        id: d.id,
        name: String(d.data().name || ''),
        slug: String(d.data().slug || d.id),
        role: d.data().role ? String(d.data().role) : '',
        bio: d.data().bio ? String(d.data().bio) : '',
        avatarUrl: d.data().avatarUrl ? String(d.data().avatarUrl) : '',
        email: d.data().email ? String(d.data().email) : '',
        fromFirestore: true,
      }));
      emit();
    },
    () => {
      emit();
    }
  );

  return () => {
    unsubServer();
    unsubFirestore();
  };
}

export async function saveAuthor(input: {
  id?: string | null;
  name: string;
  role: string;
  bio: string;
  email: string;
  avatarUrl?: string;
}): Promise<string> {
  const cleanAvatar = (input.avatarUrl || '').trim();
  if (cleanAvatar && !isSafeHttpOrRelativeUrl(cleanAvatar, true)) {
    throw new Error('Avatar image URL must start with https://, http://, or /.');
  }

  const slug = input.id || slugifyText(input.name, 80) || `author-${Date.now()}`;
  const res = await fetchAdminCmsWithAuth(
    '/api/admin/cms/authors',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ...input, id: slug, avatarUrl: cleanAvatar }),
    },
    'Admin sign-in is required to save authors.'
  );
  const body = (await res.json().catch(() => ({}))) as {
    author?: BlogAuthorItem;
    supabasePersisted?: boolean;
    error?: string;
  };
  if (!res.ok || !body.author) {
    throw new Error(body.error || 'Unable to save author.');
  }

  serverCmsCache.authors = [
    body.author,
    ...serverCmsCache.authors.filter((a) => a.id !== body.author!.id),
  ];
  emitServerCmsChange();

  await persistMetaToSupabaseDirect(
    'authors',
    serverCmsCache.authors,
    body.supabasePersisted
  );

  if (auth.currentUser) {
    try {
      const refDoc = doc(db, 'authors', slug);
      const snap = await getDoc(refDoc);
      const payload: Record<string, unknown> = {
        name: input.name.trim().slice(0, 100),
        slug,
        role: input.role.trim().slice(0, 100),
        bio: input.bio.trim().slice(0, 600),
        email: input.email.trim().slice(0, 160),
        updatedAt: serverTimestamp(),
      };
      if (cleanAvatar && cleanAvatar.length <= 249000) payload.avatarUrl = cleanAvatar;

      if (snap.exists()) {
        await updateDoc(refDoc, payload);
      } else {
        await setDoc(refDoc, { ...payload, createdAt: serverTimestamp() });
      }
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      console.error('Cloud Firestore author save failed:', { slug, detail });
      throw new Error(`Cloud Firestore author save failed: ${detail}`);
    }
  }
  return slug;
}

export async function deleteAuthor(id: string): Promise<void> {
  const res = await fetchAdminCmsWithAuth(
    `/api/admin/cms/authors/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
    },
    'Admin sign-in is required to delete authors.'
  );
  const deleteBody = (await res.json().catch(() => ({}))) as {
    supabasePersisted?: boolean;
    error?: string;
  };
  if (!res.ok) {
    throw new Error(deleteBody.error || 'Unable to delete author.');
  }
  serverCmsCache.authors = serverCmsCache.authors.filter((a) => a.id !== id);
  emitServerCmsChange();

  await persistMetaToSupabaseDirect(
    'authors',
    serverCmsCache.authors,
    deleteBody.supabasePersisted
  );

  if (auth.currentUser) {
    try {
      await deleteDoc(doc(db, 'authors', id));
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      console.error('Cloud Firestore author delete failed:', { id, detail });
      throw new Error(`Cloud Firestore author delete failed: ${detail}`);
    }
  }
}

// Media Library CRUD + Image Compression / Server Upload
export function subscribeMediaLibrary(
  onData: (items: MediaLibraryItem[]) => void
): () => void {
  let latestFirestoreDocs: MediaLibraryItem[] = [];
  const emit = () => {
    const byId = new Map<string, MediaLibraryItem>();
    for (const fsItem of latestFirestoreDocs) byId.set(fsItem.id, fsItem);
    for (const srvItem of serverCmsCache.media) byId.set(srvItem.id, srvItem);
    const merged = Array.from(byId.values());
    merged.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    onData(merged);
  };

  void hydrateAdminServerCms().then(emit);
  const unsubServer = subscribeServerCache(emit);

  const user = auth.currentUser;
  if (!user) {
    emit();
    return unsubServer;
  }

  const q = isPrimaryAdminEmail(user.email)
    ? collection(db, 'media')
    : query(collection(db, 'media'), where('uploadedByUid', '==', user.uid));

  const unsubFirestore = onSnapshot(
    q,
    (snap) => {
      latestFirestoreDocs = snap.docs.map((d) => ({
        id: d.id,
        title: String(d.data().title || 'Image'),
        altText: d.data().altText ? String(d.data().altText) : '',
        url: String(d.data().url || ''),
        mimeType: d.data().mimeType ? String(d.data().mimeType) : 'image/webp',
        sizeBytes: typeof d.data().sizeBytes === 'number' ? d.data().sizeBytes : 0,
        width: typeof d.data().width === 'number' ? d.data().width : 0,
        height: typeof d.data().height === 'number' ? d.data().height : 0,
        uploadedByUid: String(d.data().uploadedByUid || ''),
        createdAt:
          d.data().createdAt instanceof Timestamp
            ? d.data().createdAt.toDate().toISOString()
            : undefined,
      }));
      emit();
    },
    () => {
      emit();
    }
  );

  return () => {
    unsubServer();
    unsubFirestore();
  };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Unable to read image file.'));
    reader.readAsDataURL(file);
  });
}

let firebaseStorageUnavailable = false;

async function compressImageToDataUrl(
  file: File,
  maxWidth = 1280,
  maxBytes = 210_000
): Promise<{ dataUrl: string; width: number; height: number; mimeType: string }> {
  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Invalid image file.'));
      el.src = bitmapUrl;
    });

    if (file.type === 'image/gif') {
      const rawUrl = await readFileAsDataUrl(file);
      if (rawUrl.length <= maxBytes) {
        return {
          dataUrl: rawUrl,
          width: img.width || 0,
          height: img.height || 0,
          mimeType: 'image/gif',
        };
      }
    }

    const startWidth = img.width > maxWidth ? maxWidth : Math.max(1, img.width);
    const widthSteps = [
      startWidth,
      Math.round(startWidth * 0.78),
      Math.min(820, Math.round(startWidth * 0.6)),
      Math.min(600, Math.round(startWidth * 0.45)),
      Math.min(420, Math.round(startWidth * 0.32)),
    ];

    let smallestCandidate: { dataUrl: string; width: number; height: number; mimeType: string } | null =
      null;

    for (const w of widthSteps) {
      const targetWidth = Math.max(240, w);
      const targetHeight = Math.max(
        1,
        Math.round((img.height * targetWidth) / Math.max(1, img.width))
      );
      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context unavailable.');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // Prepare white-backdrop canvas only if JPEG fallback is needed (prevents black fill on transparent PNGs)
      const jpgCanvas = document.createElement('canvas');
      jpgCanvas.width = targetWidth;
      jpgCanvas.height = targetHeight;
      const jpgCtx = jpgCanvas.getContext('2d');
      if (jpgCtx) {
        jpgCtx.fillStyle = '#ffffff';
        jpgCtx.fillRect(0, 0, jpgCanvas.width, jpgCanvas.height);
        jpgCtx.drawImage(img, 0, 0, jpgCanvas.width, jpgCanvas.height);
      }

      for (const quality of [0.85, 0.74, 0.62, 0.48, 0.36]) {
        const webpCandidate = canvas.toDataURL('image/webp', quality);
        if (webpCandidate.startsWith('data:image/webp')) {
          const item = {
            dataUrl: webpCandidate,
            width: canvas.width,
            height: canvas.height,
            mimeType: 'image/webp',
          };
          if (!smallestCandidate || item.dataUrl.length < smallestCandidate.dataUrl.length) {
            smallestCandidate = item;
          }
          if (webpCandidate.length <= maxBytes) {
            return item;
          }
        }

        const jpgCandidate = (jpgCtx ? jpgCanvas : canvas).toDataURL('image/jpeg', quality);
        const jpgItem = {
          dataUrl: jpgCandidate,
          width: canvas.width,
          height: canvas.height,
          mimeType: 'image/jpeg',
        };
        if (!smallestCandidate || jpgItem.dataUrl.length < smallestCandidate.dataUrl.length) {
          smallestCandidate = jpgItem;
        }
        if (jpgCandidate.length <= maxBytes) {
          return jpgItem;
        }
      }
    }

    if (smallestCandidate) {
      return smallestCandidate;
    }

    const fallbackUrl = await readFileAsDataUrl(file);
    return {
      dataUrl: fallbackUrl,
      width: img.width || 0,
      height: img.height || 0,
      mimeType: file.type || 'image/jpeg',
    };
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

export async function uploadCmsMediaFile(
  file: File,
  altText = '',
  maxBytes = 210_000
): Promise<MediaLibraryItem> {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  const fileType = file.type.toLowerCase();
  const hasAllowedExt = /\.(jpe?g|png|webp|gif)$/i.test(file.name);
  if (!allowedTypes.includes(fileType) && !hasAllowedExt) {
    throw new Error('Only JPG, PNG, WEBP, or GIF images are supported.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image size must be 5 MB or less.');
  }

  const maxWidth = maxBytes <= 90_000 ? 960 : 1280;
  const prepared = await compressImageToDataUrl(file, maxWidth, maxBytes);
  const title = file.name.replace(/\.[^.]+$/, '').slice(0, 120) || 'Uploaded Image';

  const uploadRes = await fetchAdminCmsWithAuth(
    '/api/admin/cms/media/upload',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fileName: file.name,
        mimeType: prepared.mimeType || file.type || 'image/webp',
        dataBase64: prepared.dataUrl,
        altText: altText.trim() || title,
        title,
        width: prepared.width,
        height: prepared.height,
      }),
    },
    'Admin sign-in is required to upload media.'
  );

  const uploadBody = (await uploadRes.json().catch(() => ({}))) as {
    item?: MediaLibraryItem;
    supabasePersisted?: boolean;
    error?: string;
  };
  if (!uploadRes.ok || !uploadBody.item) {
    throw new Error(uploadBody.error || 'Image upload failed.');
  }

  // Prefer permanent durable URL (Firebase Storage download URL, or inline compressed Data URL under cloud limits)
  let durableUrl = prepared.dataUrl.length <= 225_000 ? prepared.dataUrl : uploadBody.item.url;

  const fbUser = auth.currentUser;
  if (fbUser) {
    if (!firebaseStorageUnavailable || prepared.dataUrl.length > 225_000) {
      try {
        const safeName = slugifyText(file.name.replace(/\.[^.]+$/, ''), 48) || 'media';
        const storageRef = ref(storage, `blog-media/${Date.now()}-${safeName}`);
        const uploadPromise = uploadBytes(storageRef, file, { contentType: file.type }).then(() =>
          getDownloadURL(storageRef)
        );
        const timeoutPromise = new Promise<string>((_, reject) =>
          setTimeout(() => reject(new Error('storage-timeout')), 2500)
        );
        durableUrl = await Promise.race([uploadPromise, timeoutPromise]);
      } catch {
        firebaseStorageUnavailable = true;
      }
    }

    if (!durableUrl || durableUrl.startsWith('/cms-uploads/') || durableUrl.length > 249_000) {
      throw new Error(
        'Compressed image still exceeded cloud document size limits. Please try a smaller image or an external HTTPS image URL.'
      );
    }

    try {
      await setDoc(doc(db, 'media', uploadBody.item.id), {
        title: uploadBody.item.title.slice(0, 160),
        altText: (uploadBody.item.altText || uploadBody.item.title).slice(0, 240),
        url: durableUrl,
        mimeType: (prepared.mimeType || uploadBody.item.mimeType || 'image/webp').slice(0, 80),
        sizeBytes: uploadBody.item.sizeBytes || file.size,
        width: uploadBody.item.width || 0,
        height: uploadBody.item.height || 0,
        uploadedByUid: fbUser.uid,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      console.error('Cloud Firestore media save failed:', { id: uploadBody.item.id, detail });
      throw new Error(`Cloud Firestore media save failed: ${detail}`);
    }
  }

  const savedItem: MediaLibraryItem = {
    ...uploadBody.item,
    url: durableUrl,
  };

  serverCmsCache.media = [
    savedItem,
    ...serverCmsCache.media.filter((m) => m.id !== savedItem.id),
  ];
  emitServerCmsChange();

  const durableMediaList = serverCmsCache.media.filter(
    (m) => m.url && !m.url.startsWith('/cms-uploads/')
  );
  await persistMetaToSupabaseDirect(
    'media',
    durableMediaList,
    Boolean(uploadBody.supabasePersisted && durableUrl === uploadBody.item.url)
  );
  return savedItem;
}

export async function addMediaUrlEntry(
  url: string,
  title: string,
  altText: string
): Promise<MediaLibraryItem> {
  const cleanUrl = url.trim();
  if (!/^https?:\/\/|^\/(?!\/)|^data:image\//i.test(cleanUrl)) {
    throw new Error('Please enter a valid image URL (https://... or /assets/...).');
  }
  if (cleanUrl.length > 249_000) {
    throw new Error('Image URL / data URI exceeds maximum cloud length. Use file upload or a hosted HTTPS URL.');
  }

  const res = await fetchAdminCmsWithAuth(
    '/api/admin/cms/media/url',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ url: cleanUrl, title, altText }),
    },
    'Admin sign-in is required.'
  );
  const body = (await res.json().catch(() => ({}))) as {
    item?: MediaLibraryItem;
    supabasePersisted?: boolean;
    error?: string;
  };
  if (!res.ok || !body.item) {
    throw new Error(body.error || 'Unable to add image URL.');
  }

  serverCmsCache.media = [
    body.item,
    ...serverCmsCache.media.filter((m) => m.id !== body.item!.id),
  ];
  emitServerCmsChange();

  await persistMetaToSupabaseDirect(
    'media',
    serverCmsCache.media.filter((m) => m.url && !m.url.startsWith('/cms-uploads/')),
    body.supabasePersisted
  );

  if (auth.currentUser) {
    try {
      await setDoc(doc(db, 'media', body.item.id), {
        title: body.item.title.slice(0, 160),
        altText: (body.item.altText || '').slice(0, 240),
        url: body.item.url,
        uploadedByUid: auth.currentUser.uid,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      console.error('Cloud Firestore media URL save failed:', { id: body.item.id, detail });
      throw new Error(`Cloud Firestore media URL save failed: ${detail}`);
    }
  }

  return body.item;
}

export async function deleteMediaItem(id: string): Promise<void> {
  const res = await fetchAdminCmsWithAuth(
    `/api/admin/cms/media/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
    },
    'Admin sign-in is required.'
  );
  const deleteBody = (await res.json().catch(() => ({}))) as {
    supabasePersisted?: boolean;
    error?: string;
  };
  if (!res.ok) {
    throw new Error(deleteBody.error || 'Unable to delete media item.');
  }

  serverCmsCache.media = serverCmsCache.media.filter((m) => m.id !== id);
  emitServerCmsChange();

  await persistMetaToSupabaseDirect(
    'media',
    serverCmsCache.media.filter((m) => m.url && !m.url.startsWith('/cms-uploads/')),
    deleteBody.supabasePersisted
  );

  if (auth.currentUser) {
    try {
      await deleteDoc(doc(db, 'media', id));
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      console.error('Cloud Firestore media delete failed:', { id, detail });
      throw new Error(`Cloud Firestore media delete failed: ${detail}`);
    }
  }
}

// Settings CRUD
export function subscribeCmsSettings(onData: (settings: CmsSettingsDoc) => void): () => void {
  let latestFirestoreSettings: CmsSettingsDoc | null = null;
  const emit = () => {
    onData(serverCmsCache.settings || latestFirestoreSettings || DEFAULT_CMS_SETTINGS);
  };

  void hydratePublicServerCms().then(emit);
  const unsubServer = subscribeServerCache(emit);

  const unsubFirestore = onSnapshot(
    doc(db, 'settings', 'cms'),
    (snap) => {
      if (!snap.exists()) {
        latestFirestoreSettings = null;
        emit();
        return;
      }
      const d = snap.data();
      latestFirestoreSettings = {
        universityName: String(d.universityName || DEFAULT_CMS_SETTINGS.universityName),
        universitySlug: String(d.universitySlug || DEFAULT_CMS_SETTINGS.universitySlug),
        siteUrl: String(d.siteUrl || DEFAULT_CMS_SETTINGS.siteUrl),
        defaultMetaTitle: String(d.defaultMetaTitle || DEFAULT_CMS_SETTINGS.defaultMetaTitle),
        defaultMetaDescription: String(
          d.defaultMetaDescription || DEFAULT_CMS_SETTINGS.defaultMetaDescription
        ),
        defaultOgImage: d.defaultOgImage ? String(d.defaultOgImage) : DEFAULT_CMS_SETTINGS.defaultOgImage,
        globalCtaEnabled:
          typeof d.globalCtaEnabled === 'boolean'
            ? d.globalCtaEnabled
            : DEFAULT_CMS_SETTINGS.globalCtaEnabled,
        globalCtaHeading: String(d.globalCtaHeading || DEFAULT_CMS_SETTINGS.globalCtaHeading),
        globalCtaSubheading: String(
          d.globalCtaSubheading || DEFAULT_CMS_SETTINGS.globalCtaSubheading
        ),
        globalCtaButtonText: String(
          d.globalCtaButtonText || DEFAULT_CMS_SETTINGS.globalCtaButtonText
        ),
        globalLeadFormHeading: String(
          d.globalLeadFormHeading || DEFAULT_CMS_SETTINGS.globalLeadFormHeading
        ),
      };
      emit();
    },
    () => {
      emit();
    }
  );

  return () => {
    unsubServer();
    unsubFirestore();
  };
}

export async function saveCmsSettings(settings: CmsSettingsDoc): Promise<void> {
  const cleanSiteUrl = settings.siteUrl.trim();
  if (cleanSiteUrl && !isSafeHttpOrRelativeUrl(cleanSiteUrl, false)) {
    throw new Error('Primary Domain / Site URL must start with https:// or http://.');
  }
  const cleanDefaultOgImage = (settings.defaultOgImage || '').trim();
  if (cleanDefaultOgImage && !isSafeHttpOrRelativeUrl(cleanDefaultOgImage, false)) {
    throw new Error('Default OG Image URL must start with https://, http://, or /.');
  }

  const res = await fetchAdminCmsWithAuth(
    '/api/admin/cms/settings',
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...settings,
        siteUrl: cleanSiteUrl,
        defaultOgImage: cleanDefaultOgImage,
      }),
    },
    'Admin sign-in is required to save settings.'
  );
  const body = (await res.json().catch(() => ({}))) as {
    settings?: CmsSettingsDoc;
    supabasePersisted?: boolean;
    error?: string;
  };
  if (!res.ok || !body.settings) {
    throw new Error(body.error || 'Unable to save CMS settings.');
  }

  serverCmsCache.settings = body.settings;
  emitServerCmsChange();

  await persistMetaToSupabaseDirect('settings', body.settings, body.supabasePersisted);

  if (auth.currentUser) {
    try {
      await setDoc(doc(db, 'settings', 'cms'), {
        universityName: settings.universityName.trim().slice(0, 120),
        universitySlug: settings.universitySlug.trim().slice(0, 60),
        siteUrl: cleanSiteUrl.slice(0, 240),
        defaultMetaTitle: settings.defaultMetaTitle.trim().slice(0, 160),
        defaultMetaDescription: settings.defaultMetaDescription.trim().slice(0, 320),
        defaultOgImage:
          cleanDefaultOgImage.length <= 249000 ? cleanDefaultOgImage : '',
        globalCtaEnabled: settings.globalCtaEnabled,
        globalCtaHeading: settings.globalCtaHeading.trim().slice(0, 160),
        globalCtaSubheading: settings.globalCtaSubheading.trim().slice(0, 320),
        globalCtaButtonText: settings.globalCtaButtonText.trim().slice(0, 60),
        globalLeadFormHeading: settings.globalLeadFormHeading.trim().slice(0, 160),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      console.error('Cloud Firestore settings save failed:', { detail });
      throw new Error(`Cloud Firestore settings save failed: ${detail}`);
    }
  }
}

export async function syncLocalCmsToFirestore(): Promise<{ syncedBlogs: number }> {
  const user = auth.currentUser;
  if (!user || !isPrimaryAdminEmail(user.email)) {
    return { syncedBlogs: 0 };
  }

  await hydrateAdminServerCms();

  const localBackup = readLocalCmsBackup();
  const deletedSet = new Set(serverCmsCache.deletedBlogIds);
  const blogCandidates = new Map<string, CmsBlogPost>();
  for (const b of localBackup.blogs || []) {
    if (b?.id && !deletedSet.has(b.id)) blogCandidates.set(b.id, b);
  }
  for (const b of serverCmsCache.blogs) {
    if (b?.id && !deletedSet.has(b.id)) blogCandidates.set(b.id, b);
  }

  let existingSnapMap = new Map<string, number>();
  try {
    const fsSnap = await getDocs(collection(db, 'blogs'));
    existingSnapMap = new Map(
      fsSnap.docs.map((d) => {
        const u = d.data().updatedAt;
        const ms = u instanceof Timestamp ? u.toMillis() : 0;
        return [d.id, ms];
      })
    );
  } catch {
    return { syncedBlogs: 0 };
  }

  let syncedBlogs = 0;
  for (const candidate of blogCandidates.values()) {
    const id = (candidate.slug || candidate.id || '').replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
    if (!id || deletedSet.has(id)) continue;
    const localTs = getBlogVersionTimestamp(candidate);
    const fsTs = existingSnapMap.get(id);
    if (fsTs !== undefined && fsTs >= localTs) {
      continue;
    }

    try {
      const payload = buildFirestoreBlogPayload(candidate);
      const refDoc = doc(db, 'blogs', id);
      const snap = await getDoc(refDoc);
      if (snap.exists()) {
        await updateDoc(refDoc, payload);
      } else {
        await setDoc(refDoc, {
          ...payload,
          authorUid: user.uid,
          createdAt: serverTimestamp(),
        });
      }
      syncedBlogs += 1;
    } catch (err) {
      console.error('Auto-sync blog to Firestore failed:', { id, err });
    }
  }

  // Sync any pending custom categories & authors too
  const catList = [
    ...(localBackup.categories || []),
    ...serverCmsCache.categories,
  ];
  for (const cat of catList) {
    if (!cat?.slug || DEFAULT_CMS_CATEGORIES.some((d) => d.slug === cat.slug)) continue;
    try {
      const refDoc = doc(db, 'categories', cat.slug);
      const snap = await getDoc(refDoc);
      if (!snap.exists()) {
        await setDoc(refDoc, {
          name: cat.name.trim().slice(0, 80),
          slug: cat.slug.slice(0, 100),
          description: (cat.description || '').trim().slice(0, 400),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch {
      // Non-fatal
    }
  }

  return { syncedBlogs };
}

export async function syncAllCmsToServerCloud(): Promise<{
  ok: boolean;
  cloudBackend: CloudBackendMode;
  postgresTablesReady: boolean;
  syncedBlogs: number;
  totalBlogs: number;
  error?: string;
}> {
  const localBackup = readLocalCmsBackup();
  const payload = {
    blogs: localBackup.blogs || serverCmsCache.blogs,
    deletedBlogIds: Array.from(
      new Set([...(localBackup.deletedBlogIds || []), ...serverCmsCache.deletedBlogIds])
    ),
    deletedAtMap: {
      ...(localBackup.deletedAtMap || {}),
      ...(serverCmsCache.deletedAtMap || {}),
    },
    categories:
      localBackup.categories && localBackup.categories.length > 0
        ? localBackup.categories
        : serverCmsCache.categories,
    authors:
      localBackup.authors && localBackup.authors.length > 0
        ? localBackup.authors
        : serverCmsCache.authors,
    media:
      localBackup.media && localBackup.media.length > 0
        ? localBackup.media
        : serverCmsCache.media,
    settings: serverCmsCache.settings || localBackup.settings || null,
  };

  try {
    const res = await fetchAdminCmsWithAuth(
      '/api/admin/cms/cloud-sync',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      },
      'Admin sign-in is required to sync with Cloud.'
    );
    const body = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      cloudSynced?: boolean;
      cloudSyncReady?: boolean;
      postgresTablesReady?: boolean;
      cloudBackend?: CloudBackendMode;
      syncedBlogs?: number;
      totalBlogs?: number;
      store?: ServerCmsCache;
      error?: string;
    };

    if (!res.ok) {
      return {
        ok: false,
        cloudBackend: cloudBackendState,
        postgresTablesReady: Boolean(postgresTablesReadyState),
        syncedBlogs: 0,
        totalBlogs: serverCmsCache.blogs.length,
        error: body.error || `Cloud sync request failed (${res.status}).`,
      };
    }

    if (typeof body.postgresTablesReady === 'boolean') {
      postgresTablesReadyState = body.postgresTablesReady;
    }
    if (body.cloudBackend) {
      cloudBackendState = body.cloudBackend;
    }

    const synced = Boolean(body.cloudSynced || body.cloudSyncReady);
    if (synced) {
      setSupabaseCmsReady(true);
    }

    if (body.store) {
      if (body.store.deletedAtMap && typeof body.store.deletedAtMap === 'object') {
        serverCmsCache.deletedAtMap = body.store.deletedAtMap;
      }
      if (Array.isArray(body.store.deletedBlogIds)) {
        serverCmsCache.deletedBlogIds = body.store.deletedBlogIds;
        const deletedSet = new Set(body.store.deletedBlogIds);
        serverCmsCache.blogs = serverCmsCache.blogs.filter((b) => !deletedSet.has(b.id));
      }
      if (Array.isArray(body.store.blogs)) mergeBlogsIntoCache(body.store.blogs, false);
      if (Array.isArray(body.store.categories)) mergeCategoriesIntoCache(body.store.categories);
      if (Array.isArray(body.store.authors)) mergeAuthorsIntoCache(body.store.authors);
      if (Array.isArray(body.store.media)) mergeMediaIntoCache(body.store.media);
      if (body.store.settings) serverCmsCache.settings = body.store.settings;
      emitServerCmsChange();
    }

    return {
      ok: synced,
      cloudBackend: body.cloudBackend || cloudBackendState,
      postgresTablesReady: Boolean(body.postgresTablesReady),
      syncedBlogs: body.syncedBlogs ?? serverCmsCache.blogs.length,
      totalBlogs: body.totalBlogs ?? serverCmsCache.blogs.length,
    };
  } catch (err) {
    return {
      ok: false,
      cloudBackend: cloudBackendState,
      postgresTablesReady: Boolean(postgresTablesReadyState),
      syncedBlogs: 0,
      totalBlogs: serverCmsCache.blogs.length,
      error: err instanceof Error ? err.message : 'Unable to reach Cloud Sync server.',
    };
  }
}

export async function syncLocalCmsToSupabase(): Promise<{
  ready: boolean;
  syncedBlogs: number;
  cloudBackend?: CloudBackendMode;
}> {
  // 1. Try server-side unified Cloud Sync first (works via Supabase Cloud Storage & Postgres with zero SQL setup)
  const serverSync = await syncAllCmsToServerCloud();
  if (serverSync.ok) {
    return {
      ready: true,
      syncedBlogs: serverSync.syncedBlogs,
      cloudBackend: serverSync.cloudBackend,
    };
  }

  // 2. Fallback to direct Supabase Postgres sync if active
  const { data: sbSession } = await supabase.auth.getSession();
  if (!sbSession.session?.access_token) {
    return { ready: supabaseCmsReadyState === true, syncedBlogs: 0 };
  }

  const { data: existingRows, error: checkErr } = await supabase
    .from('cms_posts')
    .select('id,updated_at');

  if (checkErr) {
    if (isMissingSupabaseCmsTableError(checkErr)) {
      postgresTablesReadyState = false;
      if (supabaseCmsReadyState !== true) {
        setSupabaseCmsReady(false);
      }
    }
    return { ready: false, syncedBlogs: 0 };
  }

  postgresTablesReadyState = true;
  cloudBackendState = 'supabase-postgres';
  setSupabaseCmsReady(true);
  await hydrateAdminServerCms();

  const existingMap = new Map<string, number>();
  for (const r of existingRows || []) {
    const ms = typeof r.updated_at === 'string' ? Date.parse(r.updated_at) || 0 : 0;
    if (r.id) existingMap.set(String(r.id), ms);
  }

  const localBackup = readLocalCmsBackup();
  const deletedSet = new Set(serverCmsCache.deletedBlogIds);
  const candidates = new Map<string, CmsBlogPost>();
  for (const b of localBackup.blogs || []) {
    if (b?.id && !deletedSet.has(b.id)) candidates.set(b.id, b);
  }
  for (const b of serverCmsCache.blogs) {
    if (b?.id && !deletedSet.has(b.id)) candidates.set(b.id, b);
  }

  let syncedBlogs = 0;
  for (const blog of candidates.values()) {
    const cleanId = (blog.slug || blog.id || '').replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
    if (!cleanId || deletedSet.has(cleanId)) continue;
    const localTs = getBlogVersionTimestamp(blog);
    const remoteTs = existingMap.get(cleanId);
    if (remoteTs !== undefined && remoteTs >= localTs) continue;

    try {
      await persistBlogToSupabaseDirect(blog, false);
      syncedBlogs += 1;
    } catch {
      // Non-fatal individual sync retry on next save
    }
  }

  if (serverCmsCache.categories.length > 0) {
    await persistMetaToSupabaseDirect('categories', serverCmsCache.categories, false).catch(() => {});
  }
  if (serverCmsCache.authors.length > 0) {
    await persistMetaToSupabaseDirect('authors', serverCmsCache.authors, false).catch(() => {});
  }
  if (serverCmsCache.media.length > 0) {
    const durableMedia = serverCmsCache.media.filter(
      (m) => m.url && !m.url.startsWith('/cms-uploads/')
    );
    if (durableMedia.length > 0) {
      await persistMetaToSupabaseDirect('media', durableMedia, false).catch(() => {});
    }
  }
  if (serverCmsCache.settings) {
    await persistMetaToSupabaseDirect('settings', serverCmsCache.settings, false).catch(() => {});
  }

  return { ready: true, syncedBlogs, cloudBackend: 'supabase-postgres' };
}

export async function recheckSupabaseCmsReady(): Promise<boolean> {
  const result = await syncLocalCmsToSupabase();
  if (result.ready) return true;
  await hydratePublicServerCms(true);
  return supabaseCmsReadyState === true;
}

export async function checkSlugExistsInFirestore(slug: string): Promise<boolean> {
  const clean = slugifyText(slug, 90);
  if (!clean) return false;
  const deletedSet = new Set(serverCmsCache.deletedBlogIds);
  if (!deletedSet.has(clean) && BLOG_ARTICLES_LIST.some((b) => b.id === clean)) return true;
  if (serverCmsCache.blogs.some((b) => b.id === clean || b.slug === clean)) return true;

  try {
    const res = await fetchAdminCmsWithAuth(`/api/admin/cms/check-slug/${encodeURIComponent(clean)}`);
    if (res.ok) {
      const body = (await res.json()) as { exists?: boolean };
      if (body.exists) return true;
    }
  } catch {
    // Ignore
  }

  try {
    const docSnap = await getDoc(doc(db, 'blogs', clean));
    if (docSnap.exists()) return true;
    const user = auth.currentUser;
    if (user && isPrimaryAdminEmail(user.email)) {
      const snap = await getDocs(query(collection(db, 'blogs'), where('slug', '==', clean)));
      return !snap.empty;
    }
  } catch {
    // Ignore offline/rules errors for unlinked Firestore
  }
  return false;
}
