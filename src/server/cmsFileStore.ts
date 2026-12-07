import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { BLOG_ARTICLES_LIST } from '../data/landingPagesData.ts';
import type {
  BlogAuthorItem,
  BlogCategoryItem,
  BlogWorkflowStatus,
  CmsBlogPost,
  CmsSettingsDoc,
  MediaLibraryItem,
} from '../types/cms.ts';

export interface ServerCmsStoreData {
  blogs: CmsBlogPost[];
  deletedBlogIds: string[];
  deletedAtMap?: Record<string, string>;
  categories: BlogCategoryItem[];
  authors: BlogAuthorItem[];
  media: MediaLibraryItem[];
  settings: CmsSettingsDoc | null;
  storeUpdatedAt?: string;
}

const CMS_DATA_DIR = path.resolve(process.cwd(), '.cms-data');
const CMS_UPLOADS_DIR = path.join(CMS_DATA_DIR, 'uploads');
const CMS_STORE_FILE = path.join(CMS_DATA_DIR, 'store.json');

function ensureCmsDirs(): void {
  if (!fs.existsSync(CMS_DATA_DIR)) {
    fs.mkdirSync(CMS_DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(CMS_UPLOADS_DIR)) {
    fs.mkdirSync(CMS_UPLOADS_DIR, { recursive: true });
  }
}

let cachedCmsStore: ServerCmsStoreData | null = null;

function emptyStore(): ServerCmsStoreData {
  return {
    blogs: [],
    deletedBlogIds: [],
    deletedAtMap: {},
    categories: [],
    authors: [],
    media: [],
    settings: null,
  };
}

function normalizeDeletedAtMap(
  rawMap: unknown,
  deletedIds: string[]
): Record<string, string> {
  const result: Record<string, string> = {};
  if (rawMap && typeof rawMap === 'object') {
    for (const [k, v] of Object.entries(rawMap as Record<string, unknown>)) {
      const cleanKey = String(k).trim();
      const cleanVal = typeof v === 'string' && v.trim() ? v.trim() : '';
      if (cleanKey && cleanVal) {
        result[cleanKey] = cleanVal;
      }
    }
  }
  for (const id of deletedIds) {
    if (id && !result[id]) {
      result[id] = new Date(0).toISOString();
    }
  }
  return result;
}

export function normalizeStoreShape(parsed: Partial<ServerCmsStoreData>): ServerCmsStoreData {
  const deletedBlogIds = Array.isArray(parsed.deletedBlogIds)
    ? Array.from(new Set(parsed.deletedBlogIds.map((id) => String(id).trim()).filter(Boolean)))
    : [];
  const deletedAtMap = normalizeDeletedAtMap(parsed.deletedAtMap, deletedBlogIds);
  for (const k of Object.keys(deletedAtMap)) {
    if (!deletedBlogIds.includes(k)) {
      deletedBlogIds.push(k);
    }
  }
  return {
    blogs: Array.isArray(parsed.blogs) ? parsed.blogs : [],
    deletedBlogIds,
    deletedAtMap,
    categories: Array.isArray(parsed.categories) ? parsed.categories : [],
    authors: Array.isArray(parsed.authors) ? parsed.authors : [],
    media: Array.isArray(parsed.media) ? parsed.media : [],
    settings: parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : null,
    storeUpdatedAt:
      typeof parsed.storeUpdatedAt === 'string' ? parsed.storeUpdatedAt : undefined,
  };
}

function cloneStore(store: ServerCmsStoreData): ServerCmsStoreData {
  return {
    blogs: [...store.blogs],
    deletedBlogIds: [...store.deletedBlogIds],
    deletedAtMap: store.deletedAtMap ? { ...store.deletedAtMap } : {},
    categories: [...store.categories],
    authors: [...store.authors],
    media: [...store.media],
    settings: store.settings ? { ...store.settings } : null,
    storeUpdatedAt: store.storeUpdatedAt,
  };
}

export function readCmsStore(): ServerCmsStoreData {
  if (cachedCmsStore) {
    return cloneStore(cachedCmsStore);
  }
  try {
    ensureCmsDirs();
    if (!fs.existsSync(CMS_STORE_FILE)) {
      const empty = emptyStore();
      cachedCmsStore = empty;
      return cloneStore(empty);
    }
    const raw = fs.readFileSync(CMS_STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<ServerCmsStoreData>;
    const normalized = normalizeStoreShape(parsed);
    cachedCmsStore = normalized;
    return cloneStore(normalized);
  } catch {
    return emptyStore();
  }
}

export function writeCmsStore(next: ServerCmsStoreData): void {
  ensureCmsDirs();
  const snapshot = cloneStore({
    ...normalizeStoreShape(next),
    storeUpdatedAt: new Date().toISOString(),
  });
  const tmpFile = `${CMS_STORE_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(snapshot, null, 2), 'utf8');
  fs.renameSync(tmpFile, CMS_STORE_FILE);
  cachedCmsStore = snapshot;
}

function getServerBlogTs(b: Partial<CmsBlogPost>): number {
  const candidates = [b.updatedAt, b.publishedAt, b.createdAt];
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim()) {
      const parsed = Date.parse(c);
      if (!Number.isNaN(parsed)) return parsed;
    }
  }
  return typeof b.sortTimestamp === 'number' ? b.sortTimestamp : 0;
}

export function mergeCmsStores(
  local: ServerCmsStoreData,
  remote: ServerCmsStoreData
): ServerCmsStoreData {
  const normLocal = normalizeStoreShape(local);
  const normRemote = normalizeStoreShape(remote);

  // Merge deletion timestamps (latest deletion timestamp wins for each ID)
  const deletedAtMap: Record<string, string> = { ...(normLocal.deletedAtMap || {}) };
  for (const [id, iso] of Object.entries(normRemote.deletedAtMap || {})) {
    const prevMs = deletedAtMap[id] ? Date.parse(deletedAtMap[id]) || 0 : -1;
    const nextMs = Date.parse(iso) || 0;
    if (prevMs < 0 || nextMs > prevMs) {
      deletedAtMap[id] = iso;
    }
  }

  // Merge blogs (latest update wins, unless deletion timestamp is strictly newer)
  const blogMap = new Map<string, CmsBlogPost>();
  for (const b of [...normLocal.blogs, ...normRemote.blogs]) {
    if (!b || !b.id) continue;
    const prev = blogMap.get(b.id);
    if (!prev || getServerBlogTs(b) >= getServerBlogTs(prev)) {
      blogMap.set(b.id, b);
    }
  }

  const finalDeletedIds: string[] = [];
  const finalDeletedMap: Record<string, string> = {};
  for (const [id, delIso] of Object.entries(deletedAtMap)) {
    const blog = blogMap.get(id);
    const delMs = Date.parse(delIso) || 0;
    const blogMs = blog ? getServerBlogTs(blog) : -1;
    // If deleted after last blog edit (or blog is not present), keep deleted
    if (!blog || delMs > blogMs || (delMs === 0 && !blog)) {
      blogMap.delete(id);
      finalDeletedIds.push(id);
      finalDeletedMap[id] = delIso;
    }
  }

  const catMap = new Map<string, BlogCategoryItem>();
  for (const c of [...normLocal.categories, ...normRemote.categories]) {
    if (!c?.slug) continue;
    const prev = catMap.get(c.slug);
    const nextTs = Date.parse(c.updatedAt || c.createdAt || '') || 0;
    const prevTs = prev ? Date.parse(prev.updatedAt || prev.createdAt || '') || 0 : -1;
    if (!prev || nextTs >= prevTs) catMap.set(c.slug, c);
  }

  const authMap = new Map<string, BlogAuthorItem>();
  for (const a of [...normLocal.authors, ...normRemote.authors]) {
    if (!a?.id) continue;
    const prev = authMap.get(a.id);
    const nextTs = Date.parse(a.updatedAt || a.createdAt || '') || 0;
    const prevTs = prev ? Date.parse(prev.updatedAt || prev.createdAt || '') || 0 : -1;
    if (!prev || nextTs >= prevTs) authMap.set(a.id, a);
  }

  const mediaMap = new Map<string, MediaLibraryItem>();
  for (const m of [...normLocal.media, ...normRemote.media]) {
    if (!m?.id) continue;
    const prev = mediaMap.get(m.id);
    const nextTs = Date.parse(m.createdAt || '') || 0;
    const prevTs = prev ? Date.parse(prev.createdAt || '') || 0 : -1;
    if (!prev || nextTs >= prevTs) mediaMap.set(m.id, m);
  }

  let settings = normLocal.settings;
  if (normRemote.settings) {
    if (!settings) {
      settings = normRemote.settings;
    } else {
      const lTs = Date.parse(settings.updatedAt || '') || 0;
      const rTs = Date.parse(normRemote.settings.updatedAt || '') || 0;
      if (rTs >= lTs) settings = normRemote.settings;
    }
  }

  return {
    blogs: Array.from(blogMap.values()),
    deletedBlogIds: finalDeletedIds.slice(0, 250),
    deletedAtMap: finalDeletedMap,
    categories: Array.from(catMap.values()),
    authors: Array.from(authMap.values()),
    media: Array.from(mediaMap.values()),
    settings,
    storeUpdatedAt: new Date().toISOString(),
  };
}

export function writeUploadedFileCache(filename: string, buffer: Buffer): {
  filePath: string;
  mimeType: string;
} | null {
  if (!/^[a-zA-Z0-9._-]{4,140}$/.test(filename) || filename.includes('..')) {
    return null;
  }
  const ext = path.extname(filename).toLowerCase();
  const mimeMap: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
  };
  const mimeType = mimeMap[ext];
  if (!mimeType) return null;
  ensureCmsDirs();
  const filePath = path.join(CMS_UPLOADS_DIR, filename);
  if (!filePath.startsWith(CMS_UPLOADS_DIR + path.sep)) return null;
  fs.writeFileSync(filePath, buffer);
  return { filePath, mimeType };
}

export function getHiddenBlogIds(
  store: ServerCmsStoreData,
  extraNonPublishedIds: string[] = []
): string[] {
  const hidden = new Set<string>(store.deletedBlogIds);
  const defaultIds = new Set(BLOG_ARTICLES_LIST.map((b) => b.id));
  for (const b of store.blogs) {
    if (defaultIds.has(b.id) && b.status !== 'published') {
      hidden.add(b.id);
    }
  }
  for (const id of extraNonPublishedIds) {
    if (id && defaultIds.has(id)) {
      hidden.add(id);
    }
  }
  return Array.from(hidden);
}

export function slugifyServerCms(input: string, maxLength = 90): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLength);
}

export function stripHtmlTagsServer(html: string): string {
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function sanitizeHtmlServer(rawHtml: string): string {
  if (!rawHtml) return '';
  let clean = rawHtml.slice(0, 120000);

  // Iteratively strip executable / embedded / form container tags & contents
  for (let i = 0; i < 3; i++) {
    clean = clean
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, '')
      .replace(/<object\b[^>]*>[\s\S]*?<\/object>/gi, '')
      .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, '')
      .replace(/<math\b[^>]*>[\s\S]*?<\/math>/gi, '')
      .replace(/<applet\b[^>]*>[\s\S]*?<\/applet>/gi, '')
      .replace(/<form\b[^>]*>[\s\S]*?<\/form>/gi, '')
      .replace(/<button\b[^>]*>[\s\S]*?<\/button>/gi, '')
      .replace(/<\/?(?:script|style|iframe|object|embed|svg|math|applet|form|input|textarea|select|option|meta|link|base)\b[^>]*>/gi, '');
  }

  // Strip inline event handlers (on*=), srcdoc, formaction, and risky CSS properties
  clean = clean
    .replace(/\s+on[a-z0-9_-]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s+(?:srcdoc|formaction)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s+style\s*=\s*(?:"[^"]*(?:expression|javascript:|vbscript:|behavior|-moz-binding|@import)[^"]*"|'[^']*(?:expression|javascript:|vbscript:|behavior|-moz-binding|@import)[^']*')/gi, '');

  // Enforce safe URI schemes on href / src / poster / xlink:href attributes
  clean = clean.replace(
    /\s(href|src|poster|xlink:href)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi,
    (_m, attr: string, q1?: string, q2?: string, q3?: string) => {
      const val = (q1 ?? q2 ?? q3 ?? '').trim();
      const normalized = val.replace(/[\u0000-\u0020]+/g, '');
      const isSafe =
        /^(?:https?:|mailto:|tel:)/i.test(normalized) ||
        (normalized.startsWith('/') && !normalized.startsWith('//')) ||
        normalized.startsWith('#') ||
        /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[a-z0-9+/=]+$/i.test(normalized);
      if (!isSafe) return ` ${attr}="#"`;
      return ` ${attr}="${val.replace(/"/g, '&quot;')}"`;
    }
  );

  return clean;
}

export function detectImageFormat(
  buffer: Buffer,
  declaredMime: string
): { mimeType: string; ext: string } | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mimeType: 'image/jpeg', ext: 'jpg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { mimeType: 'image/png', ext: 'png' };
  }
  // GIF: GIF87a or GIF89a
  const header6 = buffer.subarray(0, 6).toString('ascii');
  if (header6 === 'GIF87a' || header6 === 'GIF89a') {
    return { mimeType: 'image/gif', ext: 'gif' };
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mimeType: 'image/webp', ext: 'webp' };
  }

  // Fallback only if declared MIME matches allowlist and non-empty
  if (declaredMime === 'image/webp') return { mimeType: 'image/webp', ext: 'webp' };
  return null;
}

export function saveUploadedMediaBinary(params: {
  buffer: Buffer;
  originalName: string;
  declaredMime: string;
  altText?: string;
  title?: string;
  width?: number;
  height?: number;
  uploadedByUid: string;
}): MediaLibraryItem {
  const detected = detectImageFormat(params.buffer, params.declaredMime);
  if (!detected) {
    throw new Error('Invalid image file. Only JPG, PNG, WEBP, and GIF images are allowed.');
  }
  if (params.buffer.length > 5 * 1024 * 1024) {
    throw new Error('Image size must be 5 MB or less.');
  }

  ensureCmsDirs();
  const baseSlug =
    slugifyServerCms(params.originalName.replace(/\.[^.]+$/, ''), 40) || 'blog-image';
  const rand = crypto.randomBytes(4).toString('hex');
  const id = `media-${Date.now()}-${rand}`;
  const fileName = `${Date.now()}-${rand}-${baseSlug}.${detected.ext}`;
  const filePath = path.join(CMS_UPLOADS_DIR, fileName);

  fs.writeFileSync(filePath, params.buffer);

  const cleanTitle =
    (params.title || params.originalName.replace(/\.[^.]+$/, '') || 'Uploaded Image')
      .trim()
      .slice(0, 120);
  const cleanAlt = (params.altText || cleanTitle).trim().slice(0, 240);

  const item: MediaLibraryItem = {
    id,
    title: cleanTitle,
    altText: cleanAlt,
    url: `/cms-uploads/${fileName}`,
    mimeType: detected.mimeType,
    sizeBytes: params.buffer.length,
    width: typeof params.width === 'number' && params.width > 0 ? params.width : 0,
    height: typeof params.height === 'number' && params.height > 0 ? params.height : 0,
    uploadedByUid: params.uploadedByUid,
    createdAt: new Date().toISOString(),
  };

  const store = readCmsStore();
  store.media = [item, ...store.media.filter((m) => m.id !== item.id)];
  writeCmsStore(store);

  return item;
}

export function resolveUploadedFilePath(filename: string): {
  filePath: string;
  mimeType: string;
} | null {
  if (!/^[a-zA-Z0-9._-]{4,140}$/.test(filename) || filename.includes('..')) {
    return null;
  }
  ensureCmsDirs();
  const filePath = path.join(CMS_UPLOADS_DIR, filename);
  if (!filePath.startsWith(CMS_UPLOADS_DIR + path.sep) || !fs.existsSync(filePath)) {
    return null;
  }
  const ext = path.extname(filename).toLowerCase();
  const mimeMap: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
  };
  const mimeType = mimeMap[ext];
  if (!mimeType) return null;
  return { filePath, mimeType };
}

export function addServerMediaUrl(params: {
  url: string;
  title: string;
  altText: string;
  uploadedByUid: string;
}): MediaLibraryItem {
  const cleanUrl = params.url.trim();
  if (!/^https?:\/\/|^\/(?!\/)|^data:image\//i.test(cleanUrl)) {
    throw new Error('Please enter a valid image URL (https://... or /assets/...).');
  }
  const item: MediaLibraryItem = {
    id: `media-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    title: (params.title || 'External Image').trim().slice(0, 160),
    altText: (params.altText || '').trim().slice(0, 240),
    url: cleanUrl.slice(0, 250000),
    uploadedByUid: params.uploadedByUid,
    createdAt: new Date().toISOString(),
  };
  const store = readCmsStore();
  store.media = [item, ...store.media];
  writeCmsStore(store);
  return item;
}

export function deleteServerMediaItem(id: string): void {
  const store = readCmsStore();
  const target = store.media.find((m) => m.id === id);
  if (target?.url?.startsWith('/cms-uploads/')) {
    const fileName = target.url.slice('/cms-uploads/'.length);
    const resolved = resolveUploadedFilePath(fileName);
    if (resolved) {
      try {
        fs.unlinkSync(resolved.filePath);
      } catch {
        // Ignore if already removed
      }
    }
  }
  store.media = store.media.filter((m) => m.id !== id);
  writeCmsStore(store);
}

export function upsertServerBlog(
  input: Partial<CmsBlogPost> & { existingDocId?: string | null },
  adminUid: string
): CmsBlogPost {
  const store = readCmsStore();
  const cleanTitle = String(input.title || '').trim().slice(0, 180);
  if (cleanTitle.length < 5) {
    throw new Error('Blog Title (H1) must be at least 5 characters.');
  }

  const rawSlug = String(input.existingDocId || input.slug || cleanTitle);
  const cleanSlug = slugifyServerCms(rawSlug, 90) || `blog-${Date.now()}`;
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleanSlug)) {
    throw new Error('URL slug may only contain letters, numbers, underscores, and hyphens.');
  }

  const allowedStatuses: BlogWorkflowStatus[] = [
    'published',
    'draft',
    'pending_review',
    'scheduled',
  ];
  const status: BlogWorkflowStatus = allowedStatuses.includes(input.status as BlogWorkflowStatus)
    ? (input.status as BlogWorkflowStatus)
    : 'draft';

  const existing = store.blogs.find((b) => b.id === cleanSlug || b.slug === cleanSlug);
  const sanitizedHtml = sanitizeHtmlServer(String(input.contentHtml || ''));
  const plainText = stripHtmlTagsServer(sanitizedHtml);
  const rawParagraphs = Array.isArray(input.paragraphs)
    ? input.paragraphs.map((p) => String(p).trim()).filter(Boolean).slice(0, 50)
    : plainText
      ? [plainText.slice(0, 8000)]
      : [];
  const words = plainText.split(/\s+/).filter(Boolean).length;
  const readTime =
    String(input.readTime || '').trim() || `${Math.max(2, Math.ceil(words / 180))} min read`;

  let cleanExcerpt = String(input.excerpt || '').trim().slice(0, 500);
  if (cleanExcerpt.length < 10) {
    if (status === 'draft') {
      cleanExcerpt = (plainText.slice(0, 220) || `${cleanTitle} — Draft article`).slice(0, 500);
    } else {
      throw new Error('Short Description / Excerpt must be between 10 and 500 characters.');
    }
  }

  const category = (String(input.category || '').trim() || 'Career Guidance').slice(0, 80);
  const nowIso = new Date().toISOString();
  const displayDate =
    String(input.date || existing?.date || '').trim() ||
    new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: '2-digit',
      year: 'numeric',
    });

  const saved: CmsBlogPost = {
    id: cleanSlug,
    slug: cleanSlug,
    title: cleanTitle,
    category,
    categoryId: String(input.categoryId || slugifyServerCms(category, 80)).slice(0, 128),
    categorySlug: String(input.categorySlug || slugifyServerCms(category, 80)).slice(0, 128),
    tags: Array.isArray(input.tags)
      ? input.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 15)
      : [],
    status,
    scheduledAt: input.scheduledAt ? String(input.scheduledAt).slice(0, 60) : undefined,
    publishedAt:
      status === 'published'
        ? existing?.publishedAt || nowIso
        : existing?.publishedAt,
    date: displayDate.slice(0, 40),
    readTime: readTime.slice(0, 30),
    author: (String(input.author || '').trim() || 'Chandigarh University Online').slice(0, 100),
    authorId: input.authorId ? String(input.authorId).slice(0, 128) : undefined,
    authorUid: existing?.authorUid || adminUid,
    excerpt: cleanExcerpt,
    featuredImage: input.featuredImage ? String(input.featuredImage).slice(0, 250000) : undefined,
    featuredImageAlt: input.featuredImageAlt
      ? String(input.featuredImageAlt).slice(0, 240)
      : undefined,
    featuredImageTitle: input.featuredImageTitle
      ? String(input.featuredImageTitle).slice(0, 240)
      : undefined,
    contentHtml: sanitizedHtml,
    paragraphs: rawParagraphs,
    keyTakeaways: Array.isArray(input.keyTakeaways)
      ? input.keyTakeaways.map((k) => String(k).trim().slice(0, 300)).filter(Boolean).slice(0, 15)
      : [],
    faqs: Array.isArray(input.faqs)
      ? input.faqs
          .filter((f) => f && typeof f.question === 'string' && typeof f.answer === 'string')
          .map((f) => ({
            question: f.question.trim().slice(0, 300),
            answer: f.answer.trim().slice(0, 1500),
          }))
          .filter((f) => f.question && f.answer)
          .slice(0, 20)
      : [],
    recommendedProgram: (
      String(input.recommendedProgram || '').trim() || 'Online MBA'
    ).slice(0, 120),
    courseCode: input.courseCode ? String(input.courseCode).slice(0, 80) : undefined,
    ctaEnabled: typeof input.ctaEnabled === 'boolean' ? input.ctaEnabled : true,
    ctaText: input.ctaText ? String(input.ctaText).slice(0, 120) : 'Apply Now',
    metaTitle: input.metaTitle ? String(input.metaTitle).slice(0, 160) : undefined,
    metaDescription: input.metaDescription
      ? String(input.metaDescription).slice(0, 320)
      : undefined,
    focusKeyword: input.focusKeyword ? String(input.focusKeyword).slice(0, 120) : undefined,
    primaryKeyword: input.primaryKeyword ? String(input.primaryKeyword).slice(0, 120) : undefined,
    canonicalUrl: input.canonicalUrl ? String(input.canonicalUrl).slice(0, 300) : undefined,
    robotsMeta: input.robotsMeta || 'index, follow',
    ogTitle: input.ogTitle ? String(input.ogTitle).slice(0, 160) : undefined,
    ogDescription: input.ogDescription ? String(input.ogDescription).slice(0, 320) : undefined,
    ogImage: input.ogImage ? String(input.ogImage).slice(0, 250000) : undefined,
    seoScore: typeof input.seoScore === 'number' ? Math.round(input.seoScore) : undefined,
    createdAt: existing?.createdAt || nowIso,
    updatedAt: nowIso,
    fromFirestore: true,
    sortTimestamp: existing?.sortTimestamp || Date.now(),
  };

  store.blogs = [saved, ...store.blogs.filter((b) => b.id !== cleanSlug)];
  store.deletedBlogIds = store.deletedBlogIds.filter((delId) => delId !== cleanSlug);
  if (store.deletedAtMap) {
    delete store.deletedAtMap[cleanSlug];
  }
  writeCmsStore(store);
  return saved;
}

export function updateServerBlogStatus(
  id: string,
  status: BlogWorkflowStatus,
  fallbackPost: Partial<CmsBlogPost> | undefined,
  adminUid: string
): CmsBlogPost | null {
  const store = readCmsStore();
  const idx = store.blogs.findIndex((b) => b.id === id || b.slug === id);
  const nowIso = new Date().toISOString();

  if (idx >= 0) {
    const existing = store.blogs[idx];
    const updated: CmsBlogPost = {
      ...existing,
      status,
      ...(status === 'published' ? { publishedAt: existing.publishedAt || nowIso } : {}),
      updatedAt: nowIso,
    };
    store.blogs[idx] = updated;
    store.deletedBlogIds = store.deletedBlogIds.filter(
      (delId) => delId !== existing.id && delId !== existing.slug && delId !== id
    );
    if (store.deletedAtMap) {
      delete store.deletedAtMap[existing.id];
      if (existing.slug) delete store.deletedAtMap[existing.slug];
      delete store.deletedAtMap[id];
    }
    writeCmsStore(store);
    return updated;
  }

  if (fallbackPost) {
    return upsertServerBlog({ ...fallbackPost, existingDocId: id, status }, adminUid);
  }
  return null;
}

export function deleteServerBlog(id: string): void {
  const cleanId = String(id || '').trim();
  const store = readCmsStore();
  store.blogs = store.blogs.filter((b) => b.id !== cleanId && b.slug !== cleanId);
  if (cleanId) {
    if (!store.deletedBlogIds.includes(cleanId)) {
      store.deletedBlogIds = [cleanId, ...store.deletedBlogIds].slice(0, 200);
    }
    store.deletedAtMap = {
      ...(store.deletedAtMap || {}),
      [cleanId]: new Date().toISOString(),
    };
  }
  writeCmsStore(store);
}

export function upsertServerCategory(params: {
  existingId?: string | null;
  name: string;
  slug?: string;
  description?: string;
}): BlogCategoryItem {
  const store = readCmsStore();
  const cleanName = params.name.trim().slice(0, 80);
  if (cleanName.length < 2) {
    throw new Error('Category name must be at least 2 characters.');
  }
  const slug =
    params.existingId ||
    slugifyServerCms(params.slug || cleanName, 80) ||
    `cat-${Date.now()}`;
  const existing = store.categories.find((c) => c.id === slug || c.slug === slug);
  const nowIso = new Date().toISOString();
  const item: BlogCategoryItem = {
    id: slug,
    name: cleanName,
    slug,
    description: (params.description || '').trim().slice(0, 400),
    fromFirestore: true,
    createdAt: existing?.createdAt || nowIso,
    updatedAt: nowIso,
  };
  store.categories = [item, ...store.categories.filter((c) => c.id !== slug)];
  writeCmsStore(store);
  return item;
}

export function deleteServerCategory(id: string): void {
  const store = readCmsStore();
  store.categories = store.categories.filter((c) => c.id !== id);
  writeCmsStore(store);
}

export function upsertServerAuthor(params: {
  id?: string | null;
  name: string;
  role?: string;
  bio?: string;
  email?: string;
  avatarUrl?: string;
}): BlogAuthorItem {
  const store = readCmsStore();
  const cleanName = params.name.trim().slice(0, 100);
  if (cleanName.length < 2) {
    throw new Error('Author name must be at least 2 characters.');
  }
  const slug = params.id || slugifyServerCms(cleanName, 80) || `author-${Date.now()}`;
  const existing = store.authors.find((a) => a.id === slug || a.slug === slug);
  const nowIso = new Date().toISOString();
  const item: BlogAuthorItem = {
    id: slug,
    name: cleanName,
    slug,
    role: (params.role || '').trim().slice(0, 100),
    bio: (params.bio || '').trim().slice(0, 600),
    email: (params.email || '').trim().slice(0, 160),
    avatarUrl: params.avatarUrl ? params.avatarUrl.trim().slice(0, 250000) : '',
    fromFirestore: true,
    createdAt: existing?.createdAt || nowIso,
    updatedAt: nowIso,
  };
  store.authors = [item, ...store.authors.filter((a) => a.id !== slug)];
  writeCmsStore(store);
  return item;
}

export function deleteServerAuthor(id: string): void {
  const store = readCmsStore();
  store.authors = store.authors.filter((a) => a.id !== id);
  writeCmsStore(store);
}

export function saveServerCmsSettings(settings: CmsSettingsDoc): CmsSettingsDoc {
  const store = readCmsStore();
  const saved: CmsSettingsDoc = {
    universityName: String(settings.universityName || '').trim().slice(0, 120),
    universitySlug: String(settings.universitySlug || 'cu').trim().slice(0, 60),
    siteUrl: String(settings.siteUrl || '').trim().slice(0, 240),
    defaultMetaTitle: String(settings.defaultMetaTitle || '').trim().slice(0, 160),
    defaultMetaDescription: String(settings.defaultMetaDescription || '').trim().slice(0, 320),
    defaultOgImage: settings.defaultOgImage
      ? String(settings.defaultOgImage).trim().slice(0, 250000)
      : undefined,
    globalCtaEnabled: Boolean(settings.globalCtaEnabled),
    globalCtaHeading: String(settings.globalCtaHeading || '').trim().slice(0, 160),
    globalCtaSubheading: String(settings.globalCtaSubheading || '').trim().slice(0, 320),
    globalCtaButtonText: String(settings.globalCtaButtonText || '').trim().slice(0, 60),
    globalLeadFormHeading: String(settings.globalLeadFormHeading || '').trim().slice(0, 160),
    updatedAt: new Date().toISOString(),
  };
  store.settings = saved;
  writeCmsStore(store);
  return saved;
}
