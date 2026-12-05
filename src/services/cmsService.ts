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
import { supabase } from '../lib/supabase';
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

interface ServerCmsCache {
  blogs: CmsBlogPost[];
  categories: BlogCategoryItem[];
  authors: BlogAuthorItem[];
  media: MediaLibraryItem[];
  settings: CmsSettingsDoc | null;
}

const serverCmsCache: ServerCmsCache = {
  blogs: [],
  categories: [],
  authors: [],
  media: [],
  settings: null,
};

const serverCmsListeners = new Set<() => void>();

function emitServerCmsChange(): void {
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
  publicHydratePromise = fetch('/api/cms/public')
    .then(async (res) => {
      if (!res.ok) return;
      const data = (await res.json()) as Partial<ServerCmsCache>;
      if (Array.isArray(data.blogs)) {
        const published = data.blogs.filter((b) => b.status === 'published');
        const drafts = serverCmsCache.blogs.filter((b) => b.status !== 'published');
        const merged = new Map<string, CmsBlogPost>();
        for (const b of drafts) merged.set(b.id, b);
        for (const b of published) merged.set(b.id, { ...b, fromFirestore: true });
        serverCmsCache.blogs = Array.from(merged.values());
      }
      if (Array.isArray(data.categories)) {
        serverCmsCache.categories = data.categories.map((c) => ({ ...c, fromFirestore: true }));
      }
      if (Array.isArray(data.authors)) {
        serverCmsCache.authors = data.authors.map((a) => ({ ...a, fromFirestore: true }));
      }
      if (data.settings) {
        serverCmsCache.settings = data.settings;
      }
      emitServerCmsChange();
    })
    .catch(() => {
      // Graceful offline fallback
    })
    .finally(() => {
      publicHydratePromise = null;
    });
  return publicHydratePromise;
}

async function getCmsAdminSession(
  errorMessage = 'Admin sign-in is required.'
): Promise<{ authHeader: string; uid: string; hasFirebaseAuth: boolean }> {
  const fbUser = auth.currentUser;
  if (fbUser) {
    const token = await fbUser.getIdToken();
    return {
      authHeader: `Bearer ${token}`,
      uid: fbUser.uid,
      hasFirebaseAuth: true,
    };
  }

  const { data } = await supabase.auth.getSession();
  const session = data.session;
  if (session?.access_token && session.user?.id) {
    return {
      authHeader: `Bearer ${session.access_token}`,
      uid: session.user.id,
      hasFirebaseAuth: false,
    };
  }

  throw new Error(errorMessage);
}

async function hydrateAdminServerCms(): Promise<void> {
  try {
    const session = await getCmsAdminSession();
    const res = await fetch('/api/admin/cms/bootstrap', {
      headers: { Authorization: session.authHeader },
    });
    if (!res.ok) return;
    const data = (await res.json()) as Partial<ServerCmsCache>;
    if (Array.isArray(data.blogs)) {
      serverCmsCache.blogs = data.blogs.map((b) => ({ ...b, fromFirestore: true }));
    }
    if (Array.isArray(data.categories)) {
      serverCmsCache.categories = data.categories.map((c) => ({ ...c, fromFirestore: true }));
    }
    if (Array.isArray(data.authors)) {
      serverCmsCache.authors = data.authors.map((a) => ({ ...a, fromFirestore: true }));
    }
    if (Array.isArray(data.media)) {
      serverCmsCache.media = data.media;
    }
    if (data.settings) {
      serverCmsCache.settings = data.settings;
    }
    emitServerCmsChange();
  } catch {
    // Not signed in or offline
  }
}

export function mapDefaultArticleToCms(item: BlogArticleItem): CmsBlogPost {
  const catSlug = slugifyText(item.category);
  return {
    id: item.id,
    slug: item.id,
    title: item.title,
    category: item.category,
    categoryId: catSlug,
    categorySlug: catSlug,
    tags: [item.category, item.recommendedProgram].filter(Boolean),
    status: 'published',
    date: item.date,
    readTime: item.readTime,
    author: item.author,
    excerpt: item.excerpt,
    contentHtml: paragraphsToHtml(item.paragraphs),
    paragraphs: item.paragraphs,
    keyTakeaways: item.keyTakeaways,
    faqs: [],
    recommendedProgram: item.recommendedProgram,
    courseCode: item.courseCode,
    ctaEnabled: true,
    ctaText: 'Apply Now',
    metaTitle: item.metaTitle || `${item.title} | Online Chandigarh`,
    metaDescription: item.metaDescription || item.excerpt,
    robotsMeta: 'index, follow',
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
  const byId = new Map<string, CmsBlogPost>();
  for (const def of BLOG_ARTICLES_LIST.map(mapDefaultArticleToCms)) {
    byId.set(def.id, def);
  }
  for (const fsDoc of firestoreDocs) {
    byId.set(fsDoc.id, fsDoc);
  }
  for (const srvDoc of serverCmsCache.blogs) {
    byId.set(srvDoc.id, srvDoc);
  }

  let list = Array.from(byId.values());
  if (onlyPublished) {
    list = list.filter((b) => b.status === 'published');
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

export async function saveBlogPostToFirestore(input: SaveBlogInput): Promise<string> {
  const session = await getCmsAdminSession(
    'You must be signed in as an admin to save blog posts.'
  );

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

  // 1. Save via authenticated Server CMS API (works for both Supabase Email/Password & Firebase Google)
  const serverRes = await fetch('/api/admin/cms/blogs', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: session.authHeader,
    },
    body: JSON.stringify({
      ...input,
      slug: cleanSlug,
      contentHtml: sanitizedHtml,
      paragraphs,
      readTime,
      date: displayDate,
    }),
  });

  const serverBody = (await serverRes.json().catch(() => ({}))) as {
    blog?: CmsBlogPost;
    error?: string;
  };
  if (!serverRes.ok || !serverBody.blog) {
    throw new Error(serverBody.error || 'Failed to save blog post.');
  }

  serverCmsCache.blogs = [
    serverBody.blog,
    ...serverCmsCache.blogs.filter((b) => b.id !== serverBody.blog!.id),
  ];
  emitServerCmsChange();

  // 2. Mirror to Firestore when Firebase Auth session is active
  const fbUser = auth.currentUser;
  if (fbUser) {
    try {
      const payload: Record<string, unknown> = {
        title: serverBody.blog.title,
        slug: cleanSlug,
        category: serverBody.blog.category,
        categoryId: serverBody.blog.categoryId || slugifyText(serverBody.blog.category),
        categorySlug: serverBody.blog.categorySlug || slugifyText(serverBody.blog.category),
        tags: serverBody.blog.tags,
        status: serverBody.blog.status,
        date: serverBody.blog.date,
        readTime: serverBody.blog.readTime,
        author: serverBody.blog.author,
        excerpt: serverBody.blog.excerpt,
        contentHtml: sanitizedHtml,
        paragraphs,
        keyTakeaways: serverBody.blog.keyTakeaways,
        faqs: serverBody.blog.faqs,
        recommendedProgram: serverBody.blog.recommendedProgram,
        ctaEnabled: serverBody.blog.ctaEnabled,
        robotsMeta: serverBody.blog.robotsMeta || 'index, follow',
        updatedAt: serverTimestamp(),
      };

      if (serverBody.blog.authorId) payload.authorId = serverBody.blog.authorId;
      if (serverBody.blog.scheduledAt) payload.scheduledAt = serverBody.blog.scheduledAt;
      if (serverBody.blog.status === 'published') {
        payload.publishedAt = serverBody.blog.publishedAt || new Date().toISOString();
      }
      if (serverBody.blog.featuredImage) payload.featuredImage = serverBody.blog.featuredImage.slice(0, 250000);
      if (serverBody.blog.featuredImageAlt) payload.featuredImageAlt = serverBody.blog.featuredImageAlt;
      if (serverBody.blog.featuredImageTitle) payload.featuredImageTitle = serverBody.blog.featuredImageTitle;
      if (serverBody.blog.courseCode) payload.courseCode = serverBody.blog.courseCode;
      if (serverBody.blog.ctaText) payload.ctaText = serverBody.blog.ctaText;
      if (serverBody.blog.metaTitle) payload.metaTitle = serverBody.blog.metaTitle;
      if (serverBody.blog.metaDescription) payload.metaDescription = serverBody.blog.metaDescription;
      if (serverBody.blog.focusKeyword) payload.focusKeyword = serverBody.blog.focusKeyword;
      if (serverBody.blog.primaryKeyword) payload.primaryKeyword = serverBody.blog.primaryKeyword;
      if (serverBody.blog.canonicalUrl) payload.canonicalUrl = serverBody.blog.canonicalUrl;
      if (serverBody.blog.ogTitle) payload.ogTitle = serverBody.blog.ogTitle;
      if (serverBody.blog.ogDescription) payload.ogDescription = serverBody.blog.ogDescription;
      if (serverBody.blog.ogImage) payload.ogImage = serverBody.blog.ogImage.slice(0, 250000);
      if (typeof serverBody.blog.seoScore === 'number') payload.seoScore = serverBody.blog.seoScore;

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
    } catch {
      // Server store already persisted cleanly
    }
  }

  return cleanSlug;
}

export async function updateBlogStatus(
  id: string,
  status: BlogWorkflowStatus,
  fallbackPost?: CmsBlogPost
): Promise<void> {
  const session = await getCmsAdminSession('Admin sign-in is required to update blog status.');
  const res = await fetch(`/api/admin/cms/blogs/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: session.authHeader,
    },
    body: JSON.stringify({ status, fallbackPost }),
  });
  const body = (await res.json().catch(() => ({}))) as {
    blog?: CmsBlogPost;
    error?: string;
  };
  if (!res.ok || !body.blog) {
    throw new Error(body.error || 'Unable to update blog status.');
  }

  serverCmsCache.blogs = [
    body.blog,
    ...serverCmsCache.blogs.filter((b) => b.id !== body.blog!.id),
  ];
  emitServerCmsChange();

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
      }
    } catch {
      // Server already persisted
    }
  }
}

export async function deleteBlogPost(id: string): Promise<void> {
  const session = await getCmsAdminSession('Admin sign-in is required to delete blog posts.');
  const res = await fetch(`/api/admin/cms/blogs/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: session.authHeader },
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || 'Unable to delete blog post.');
  }

  serverCmsCache.blogs = serverCmsCache.blogs.filter((b) => b.id !== id && b.slug !== id);
  emitServerCmsChange();

  if (auth.currentUser) {
    try {
      await deleteDoc(doc(db, 'blogs', id));
    } catch {
      // Server already deleted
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
  const session = await getCmsAdminSession('Admin sign-in is required to save categories.');
  const slug = existingId || slugifyText(slugInput || name, 80) || `cat-${Date.now()}`;

  const res = await fetch('/api/admin/cms/categories', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: session.authHeader,
    },
    body: JSON.stringify({
      existingId,
      name,
      slug,
      description,
    }),
  });
  const body = (await res.json().catch(() => ({}))) as {
    category?: BlogCategoryItem;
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
    } catch {
      // Server already saved
    }
  }
  return slug;
}

export async function deleteCategory(id: string): Promise<void> {
  const session = await getCmsAdminSession('Admin sign-in is required to delete categories.');
  const res = await fetch(`/api/admin/cms/categories/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: session.authHeader },
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || 'Unable to delete category.');
  }
  serverCmsCache.categories = serverCmsCache.categories.filter((c) => c.id !== id);
  emitServerCmsChange();

  if (auth.currentUser) {
    try {
      await deleteDoc(doc(db, 'categories', id));
    } catch {
      // Server already deleted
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
  const session = await getCmsAdminSession('Admin sign-in is required to save authors.');
  const cleanAvatar = (input.avatarUrl || '').trim();
  if (cleanAvatar && !isSafeHttpOrRelativeUrl(cleanAvatar, true)) {
    throw new Error('Avatar image URL must start with https://, http://, or /.');
  }

  const slug = input.id || slugifyText(input.name, 80) || `author-${Date.now()}`;
  const res = await fetch('/api/admin/cms/authors', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: session.authHeader,
    },
    body: JSON.stringify({ ...input, id: slug, avatarUrl: cleanAvatar }),
  });
  const body = (await res.json().catch(() => ({}))) as {
    author?: BlogAuthorItem;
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
      if (cleanAvatar) payload.avatarUrl = cleanAvatar.slice(0, 250000);

      if (snap.exists()) {
        await updateDoc(refDoc, payload);
      } else {
        await setDoc(refDoc, { ...payload, createdAt: serverTimestamp() });
      }
    } catch {
      // Server already saved
    }
  }
  return slug;
}

export async function deleteAuthor(id: string): Promise<void> {
  const session = await getCmsAdminSession('Admin sign-in is required to delete authors.');
  const res = await fetch(`/api/admin/cms/authors/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: session.authHeader },
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || 'Unable to delete author.');
  }
  serverCmsCache.authors = serverCmsCache.authors.filter((a) => a.id !== id);
  emitServerCmsChange();

  if (auth.currentUser) {
    try {
      await deleteDoc(doc(db, 'authors', id));
    } catch {
      // Server already deleted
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

async function compressImageToDataUrl(
  file: File,
  maxWidth = 1400,
  maxBytes = 420_000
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
      return {
        dataUrl: rawUrl,
        width: img.width || 0,
        height: img.height || 0,
        mimeType: 'image/gif',
      };
    }

    let targetWidth = img.width > maxWidth ? maxWidth : img.width;
    let targetHeight = Math.max(1, Math.round((img.height * targetWidth) / Math.max(1, img.width)));

    for (let step = 0; step < 3; step++) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(targetWidth));
      canvas.height = Math.max(1, Math.round(targetHeight));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context unavailable.');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      for (const quality of [0.88, 0.78, 0.65, 0.5]) {
        const candidate = canvas.toDataURL('image/webp', quality);
        if (candidate.startsWith('data:image/webp') && candidate.length <= maxBytes) {
          return {
            dataUrl: candidate,
            width: canvas.width,
            height: canvas.height,
            mimeType: 'image/webp',
          };
        }
        const jpgCandidate = canvas.toDataURL('image/jpeg', quality);
        if (jpgCandidate.length <= maxBytes) {
          return {
            dataUrl: jpgCandidate,
            width: canvas.width,
            height: canvas.height,
            mimeType: 'image/jpeg',
          };
        }
      }

      targetWidth = Math.round(targetWidth * 0.75);
      targetHeight = Math.round(targetHeight * 0.75);
    }

    const fallbackUrl = await readFileAsDataUrl(file);
    return {
      dataUrl: fallbackUrl,
      width: img.width || 0,
      height: img.height || 0,
      mimeType: file.type,
    };
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

export async function uploadCmsMediaFile(
  file: File,
  altText = ''
): Promise<MediaLibraryItem> {
  const session = await getCmsAdminSession('Admin sign-in is required to upload media.');

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  const fileType = file.type.toLowerCase();
  const hasAllowedExt = /\.(jpe?g|png|webp|gif)$/i.test(file.name);
  if (!allowedTypes.includes(fileType) && !hasAllowedExt) {
    throw new Error('Only JPG, PNG, WEBP, or GIF images are supported.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image size must be 5 MB or less.');
  }

  const prepared = await compressImageToDataUrl(file);
  const title = file.name.replace(/\.[^.]+$/, '').slice(0, 120) || 'Uploaded Image';

  const uploadRes = await fetch('/api/admin/cms/media/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: session.authHeader,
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
  });

  const uploadBody = (await uploadRes.json().catch(() => ({}))) as {
    item?: MediaLibraryItem;
    error?: string;
  };
  if (!uploadRes.ok || !uploadBody.item) {
    throw new Error(uploadBody.error || 'Image upload failed.');
  }

  let savedItem = uploadBody.item;

  // If Firebase Auth session is also active, optionally persist to Firebase Storage/Firestore too
  const fbUser = auth.currentUser;
  if (fbUser) {
    let firestoreUrl = savedItem.url;
    try {
      const safeName = slugifyText(file.name.replace(/\.[^.]+$/, ''), 48) || 'media';
      const storageRef = ref(storage, `blog-media/${Date.now()}-${safeName}`);
      const uploadPromise = uploadBytes(storageRef, file, { contentType: file.type }).then(() =>
        getDownloadURL(storageRef)
      );
      const timeoutPromise = new Promise<string>((_, reject) =>
        setTimeout(() => reject(new Error('storage-timeout')), 2500)
      );
      firestoreUrl = await Promise.race([uploadPromise, timeoutPromise]);
    } catch {
      // Keep fast local server URL (/cms-uploads/...) when Firebase Storage is unconfigured
    }

    try {
      await setDoc(doc(db, 'media', savedItem.id), {
        title: savedItem.title,
        altText: savedItem.altText || savedItem.title,
        url: firestoreUrl.slice(0, 250000),
        mimeType: (savedItem.mimeType || 'image/webp').slice(0, 80),
        sizeBytes: savedItem.sizeBytes || file.size,
        width: savedItem.width || 0,
        height: savedItem.height || 0,
        uploadedByUid: fbUser.uid,
        createdAt: serverTimestamp(),
      });
    } catch {
      // Server upload already succeeded cleanly
    }
  }

  serverCmsCache.media = [
    savedItem,
    ...serverCmsCache.media.filter((m) => m.id !== savedItem.id),
  ];
  emitServerCmsChange();
  return savedItem;
}

export async function addMediaUrlEntry(
  url: string,
  title: string,
  altText: string
): Promise<MediaLibraryItem> {
  const session = await getCmsAdminSession('Admin sign-in is required.');
  const cleanUrl = url.trim();
  if (!/^https?:\/\/|^\/(?!\/)|^data:image\//i.test(cleanUrl)) {
    throw new Error('Please enter a valid image URL (https://... or /assets/...).');
  }

  const res = await fetch('/api/admin/cms/media/url', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: session.authHeader,
    },
    body: JSON.stringify({ url: cleanUrl, title, altText }),
  });
  const body = (await res.json().catch(() => ({}))) as {
    item?: MediaLibraryItem;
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

  if (auth.currentUser) {
    try {
      await setDoc(doc(db, 'media', body.item.id), {
        title: body.item.title.slice(0, 160),
        altText: (body.item.altText || '').slice(0, 240),
        url: body.item.url.slice(0, 250000),
        uploadedByUid: auth.currentUser.uid,
        createdAt: serverTimestamp(),
      });
    } catch {
      // Server already stored
    }
  }

  return body.item;
}

export async function deleteMediaItem(id: string): Promise<void> {
  const session = await getCmsAdminSession('Admin sign-in is required.');
  const res = await fetch(`/api/admin/cms/media/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: session.authHeader },
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || 'Unable to delete media item.');
  }

  serverCmsCache.media = serverCmsCache.media.filter((m) => m.id !== id);
  emitServerCmsChange();

  if (auth.currentUser) {
    try {
      await deleteDoc(doc(db, 'media', id));
    } catch {
      // Server already deleted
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
  const session = await getCmsAdminSession('Admin sign-in is required to save settings.');
  const cleanSiteUrl = settings.siteUrl.trim();
  if (cleanSiteUrl && !isSafeHttpOrRelativeUrl(cleanSiteUrl, false)) {
    throw new Error('Primary Domain / Site URL must start with https:// or http://.');
  }
  const cleanDefaultOgImage = (settings.defaultOgImage || '').trim();
  if (cleanDefaultOgImage && !isSafeHttpOrRelativeUrl(cleanDefaultOgImage, false)) {
    throw new Error('Default OG Image URL must start with https://, http://, or /.');
  }

  const res = await fetch('/api/admin/cms/settings', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: session.authHeader,
    },
    body: JSON.stringify({
      ...settings,
      siteUrl: cleanSiteUrl,
      defaultOgImage: cleanDefaultOgImage,
    }),
  });
  const body = (await res.json().catch(() => ({}))) as {
    settings?: CmsSettingsDoc;
    error?: string;
  };
  if (!res.ok || !body.settings) {
    throw new Error(body.error || 'Unable to save CMS settings.');
  }

  serverCmsCache.settings = body.settings;
  emitServerCmsChange();

  if (auth.currentUser) {
    try {
      await setDoc(doc(db, 'settings', 'cms'), {
        universityName: settings.universityName.trim().slice(0, 120),
        universitySlug: settings.universitySlug.trim().slice(0, 60),
        siteUrl: cleanSiteUrl.slice(0, 240),
        defaultMetaTitle: settings.defaultMetaTitle.trim().slice(0, 160),
        defaultMetaDescription: settings.defaultMetaDescription.trim().slice(0, 320),
        defaultOgImage: cleanDefaultOgImage.slice(0, 250000),
        globalCtaEnabled: settings.globalCtaEnabled,
        globalCtaHeading: settings.globalCtaHeading.trim().slice(0, 160),
        globalCtaSubheading: settings.globalCtaSubheading.trim().slice(0, 320),
        globalCtaButtonText: settings.globalCtaButtonText.trim().slice(0, 60),
        globalLeadFormHeading: settings.globalLeadFormHeading.trim().slice(0, 160),
        updatedAt: serverTimestamp(),
      });
    } catch {
      // Server already saved
    }
  }
}

export async function checkSlugExistsInFirestore(slug: string): Promise<boolean> {
  const clean = slugifyText(slug, 90);
  if (!clean) return false;
  if (BLOG_ARTICLES_LIST.some((b) => b.id === clean)) return true;
  if (serverCmsCache.blogs.some((b) => b.id === clean || b.slug === clean)) return true;

  try {
    const session = await getCmsAdminSession();
    const res = await fetch(`/api/admin/cms/check-slug/${encodeURIComponent(clean)}`, {
      headers: { Authorization: session.authHeader },
    });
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
