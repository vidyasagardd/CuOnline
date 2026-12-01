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
  handleFirestoreError,
  isPrimaryAdminEmail,
  OperationType,
  storage,
} from '../firebase';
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

export function subscribePublicPublishedBlogs(
  onData: (blogs: CmsBlogPost[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const q = query(collection(db, 'blogs'), where('status', '==', 'published'));
  return onSnapshot(
    q,
    (snapshot) => {
      const firestoreDocs = snapshot.docs.map((d) => mapFirestoreDocToCms(d.id, d.data()));
      firestoreDocs.sort((a, b) => (b.sortTimestamp || 0) - (a.sortTimestamp || 0));

      const fsIds = new Set(firestoreDocs.map((d) => d.id));
      const defaults = BLOG_ARTICLES_LIST.filter((b) => !fsIds.has(b.id)).map(
        mapDefaultArticleToCms
      );
      onData([...firestoreDocs, ...defaults]);
    },
    (error) => {
      onError?.(error);
    }
  );
}

export function subscribeAdminAllBlogs(
  onData: (blogs: CmsBlogPost[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const user = auth.currentUser;
  const q =
    user && isPrimaryAdminEmail(user.email)
      ? collection(db, 'blogs')
      : query(collection(db, 'blogs'), where('authorUid', '==', user?.uid || '__none__'));

  return onSnapshot(
    q,
    (snapshot) => {
      const firestoreDocs = snapshot.docs.map((d) => mapFirestoreDocToCms(d.id, d.data()));
      firestoreDocs.sort((a, b) => (b.sortTimestamp || 0) - (a.sortTimestamp || 0));

      const fsIds = new Set(firestoreDocs.map((d) => d.id));
      const defaults = BLOG_ARTICLES_LIST.filter((b) => !fsIds.has(b.id)).map(
        mapDefaultArticleToCms
      );
      onData([...firestoreDocs, ...defaults]);
    },
    (error) => {
      onError?.(error);
    }
  );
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
  const user = auth.currentUser;
  if (!user) throw new Error('You must be signed in as an admin to save blog posts.');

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

  const payload: Record<string, unknown> = {
    title: input.title.trim().slice(0, 180),
    slug: cleanSlug,
    category: (input.category.trim() || 'Career Strategy').slice(0, 80),
    categoryId: (input.categoryId || slugifyText(input.category)).slice(0, 128),
    categorySlug: (input.categorySlug || slugifyText(input.category)).slice(0, 128),
    tags: input.tags.map((t) => t.trim()).filter(Boolean).slice(0, 15),
    status: input.status,
    date: displayDate.slice(0, 40),
    readTime: readTime.slice(0, 30),
    author: (input.author.trim() || 'Chandigarh University Online').slice(0, 100),
    excerpt: input.excerpt.trim().slice(0, 500),
    contentHtml: sanitizedHtml,
    paragraphs,
    keyTakeaways: input.keyTakeaways.map((k) => k.trim().slice(0, 300)).filter(Boolean).slice(0, 15),
    faqs: input.faqs
      .filter((f) => f.question.trim() && f.answer.trim())
      .slice(0, 20)
      .map((f) => ({
        question: f.question.trim().slice(0, 300),
        answer: f.answer.trim().slice(0, 1500),
      })),
    recommendedProgram: (input.recommendedProgram.trim() || 'Online MBA').slice(0, 120),
    ctaEnabled: input.ctaEnabled,
    robotsMeta: input.robotsMeta || 'index, follow',
    updatedAt: serverTimestamp(),
  };

  if (input.authorId) payload.authorId = input.authorId.slice(0, 128);
  if (input.scheduledAt) payload.scheduledAt = input.scheduledAt.slice(0, 60);
  if (input.status === 'published') {
    payload.publishedAt = new Date().toISOString();
  }
  if (input.featuredImage) payload.featuredImage = input.featuredImage.slice(0, 250000);
  if (input.featuredImageAlt) payload.featuredImageAlt = input.featuredImageAlt.slice(0, 240);
  if (input.featuredImageTitle) payload.featuredImageTitle = input.featuredImageTitle.slice(0, 240);
  if (input.courseCode) payload.courseCode = input.courseCode.slice(0, 80);
  if (input.ctaText) payload.ctaText = input.ctaText.slice(0, 120);
  if (input.metaTitle) payload.metaTitle = input.metaTitle.slice(0, 160);
  if (input.metaDescription) payload.metaDescription = input.metaDescription.slice(0, 320);
  if (input.focusKeyword) payload.focusKeyword = input.focusKeyword.slice(0, 120);
  if (input.primaryKeyword) payload.primaryKeyword = input.primaryKeyword.slice(0, 120);
  if (input.canonicalUrl) payload.canonicalUrl = input.canonicalUrl.slice(0, 300);
  if (input.ogTitle) payload.ogTitle = input.ogTitle.slice(0, 160);
  if (input.ogDescription) payload.ogDescription = input.ogDescription.slice(0, 320);
  if (input.ogImage) payload.ogImage = input.ogImage.slice(0, 250000);
  if (typeof input.seoScore === 'number') payload.seoScore = Math.round(input.seoScore);

  const blogRef = doc(db, 'blogs', cleanSlug);

  try {
    if (input.existingDocId && input.existsInFirestore) {
      await updateDoc(blogRef, payload);
    } else {
      await setDoc(blogRef, {
        ...payload,
        authorUid: user.uid,
        createdAt: serverTimestamp(),
      });
    }
    return cleanSlug;
  } catch (error) {
    handleFirestoreError(
      error,
      input.existingDocId && input.existsInFirestore
        ? OperationType.UPDATE
        : OperationType.CREATE,
      `blogs/${cleanSlug}`
    );
  }
}

export async function updateBlogStatus(
  id: string,
  status: BlogWorkflowStatus,
  fallbackPost?: CmsBlogPost
): Promise<void> {
  const blogRef = doc(db, 'blogs', id);
  try {
    const snap = await getDoc(blogRef);
    if (snap.exists()) {
      await updateDoc(blogRef, {
        status,
        ...(status === 'published' ? { publishedAt: new Date().toISOString() } : {}),
        updatedAt: serverTimestamp(),
      });
    } else if (fallbackPost) {
      await saveBlogPostToFirestore({
        existingDocId: id,
        existsInFirestore: false,
        title: fallbackPost.title,
        slug: fallbackPost.slug || id,
        category: fallbackPost.category,
        categoryId: fallbackPost.categoryId,
        categorySlug: fallbackPost.categorySlug,
        tags: fallbackPost.tags,
        status,
        date: fallbackPost.date,
        author: fallbackPost.author,
        excerpt: fallbackPost.excerpt,
        contentHtml: fallbackPost.contentHtml || paragraphsToHtml(fallbackPost.paragraphs),
        keyTakeaways: fallbackPost.keyTakeaways,
        faqs: fallbackPost.faqs,
        recommendedProgram: fallbackPost.recommendedProgram,
        courseCode: fallbackPost.courseCode,
        ctaEnabled: fallbackPost.ctaEnabled,
        ctaText: fallbackPost.ctaText,
        metaTitle: fallbackPost.metaTitle,
        metaDescription: fallbackPost.metaDescription,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `blogs/${id}`);
  }
}

export async function deleteBlogPost(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'blogs', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `blogs/${id}`);
  }
}

// Categories CRUD
export function subscribeCategories(
  onData: (items: BlogCategoryItem[]) => void
): () => void {
  const q = query(collection(db, 'categories'), where('slug', '>', ''));
  return onSnapshot(
    q,
    (snap) => {
      const docs: BlogCategoryItem[] = snap.docs.map((d) => ({
        id: d.id,
        name: String(d.data().name || ''),
        slug: String(d.data().slug || d.id),
        description: d.data().description ? String(d.data().description) : '',
        fromFirestore: true,
      }));
      if (docs.length === 0) {
        onData(DEFAULT_CMS_CATEGORIES);
      } else {
        const existingSlugs = new Set(docs.map((d) => d.slug));
        const merged = [
          ...docs,
          ...DEFAULT_CMS_CATEGORIES.filter((def) => !existingSlugs.has(def.slug)),
        ];
        onData(merged);
      }
    },
    () => {
      onData(DEFAULT_CMS_CATEGORIES);
    }
  );
}

export async function saveCategory(
  name: string,
  slugInput: string,
  description: string,
  existingId?: string | null
): Promise<string> {
  const slug = existingId || slugifyText(slugInput || name, 80) || `cat-${Date.now()}`;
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
  return slug;
}

export async function deleteCategory(id: string): Promise<void> {
  await deleteDoc(doc(db, 'categories', id));
}

// Authors CRUD
export function subscribeAuthors(onData: (items: BlogAuthorItem[]) => void): () => void {
  const q = query(collection(db, 'authors'), where('slug', '>', ''));
  return onSnapshot(
    q,
    (snap) => {
      const docs: BlogAuthorItem[] = snap.docs.map((d) => ({
        id: d.id,
        name: String(d.data().name || ''),
        slug: String(d.data().slug || d.id),
        role: d.data().role ? String(d.data().role) : '',
        bio: d.data().bio ? String(d.data().bio) : '',
        avatarUrl: d.data().avatarUrl ? String(d.data().avatarUrl) : '',
        email: d.data().email ? String(d.data().email) : '',
        fromFirestore: true,
      }));
      onData(docs.length > 0 ? docs : DEFAULT_CMS_AUTHORS);
    },
    () => {
      onData(DEFAULT_CMS_AUTHORS);
    }
  );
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
  return slug;
}

export async function deleteAuthor(id: string): Promise<void> {
  await deleteDoc(doc(db, 'authors', id));
}

// Media Library CRUD + Image Compression / Storage Upload
export function subscribeMediaLibrary(
  onData: (items: MediaLibraryItem[]) => void
): () => void {
  const user = auth.currentUser;
  const q =
    user && isPrimaryAdminEmail(user.email)
      ? collection(db, 'media')
      : query(collection(db, 'media'), where('uploadedByUid', '==', user?.uid || '__none__'));

  return onSnapshot(
    q,
    (snap) => {
      const docs: MediaLibraryItem[] = snap.docs.map((d) => ({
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
      docs.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      onData(docs);
    },
    () => {
      onData([]);
    }
  );
}

async function compressImageToDataUrl(
  file: File,
  maxWidth = 1200,
  maxBytes = 190_000
): Promise<{ dataUrl: string; width: number; height: number }> {
  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Invalid image file.'));
      el.src = bitmapUrl;
    });

    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable.');
    ctx.drawImage(img, 0, 0, width, height);

    for (const quality of [0.82, 0.7, 0.56, 0.42]) {
      const candidate = canvas.toDataURL('image/webp', quality);
      if (candidate.length <= maxBytes) {
        return { dataUrl: candidate, width, height };
      }
    }
    return { dataUrl: canvas.toDataURL('image/jpeg', 0.5), width, height };
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

export async function uploadCmsMediaFile(
  file: File,
  altText = ''
): Promise<MediaLibraryItem> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin sign-in is required to upload media.');

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Only JPG, PNG, WEBP, or GIF images are supported.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image size must be 5 MB or less.');
  }

  const compressed = await compressImageToDataUrl(file);
  let finalUrl = compressed.dataUrl;

  // Try Firebase Storage first with short timeout; fall back gracefully to optimized WebP URI
  try {
    const safeName = slugifyText(file.name.replace(/\.[^.]+$/, ''), 48) || 'media';
    const storageRef = ref(storage, `blog-media/${Date.now()}-${safeName}`);
    const uploadPromise = uploadBytes(storageRef, file, { contentType: file.type }).then(() =>
      getDownloadURL(storageRef)
    );
    const timeoutPromise = new Promise<string>((_, reject) =>
      setTimeout(() => reject(new Error('storage-timeout')), 3500)
    );
    finalUrl = await Promise.race([uploadPromise, timeoutPromise]);
  } catch {
    // Storage bucket rules or CORS unavailable; use optimized compressed URI (guaranteed < 250KB rule cap)
  }

  const id = `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const docRef = doc(db, 'media', id);
  const title = file.name.replace(/\.[^.]+$/, '').slice(0, 120) || 'Uploaded Image';

  await setDoc(docRef, {
    title,
    altText: altText.trim().slice(0, 240) || title,
    url: finalUrl.slice(0, 250000),
    mimeType: file.type.slice(0, 80),
    sizeBytes: file.size,
    width: compressed.width,
    height: compressed.height,
    uploadedByUid: user.uid,
    createdAt: serverTimestamp(),
  });

  return {
    id,
    title,
    altText: altText.trim() || title,
    url: finalUrl,
    mimeType: file.type,
    sizeBytes: file.size,
    width: compressed.width,
    height: compressed.height,
    uploadedByUid: user.uid,
  };
}

export async function addMediaUrlEntry(
  url: string,
  title: string,
  altText: string
): Promise<MediaLibraryItem> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin sign-in is required.');
  const cleanUrl = url.trim();
  if (!/^https?:\/\/|^\/|^data:image\//i.test(cleanUrl)) {
    throw new Error('Please enter a valid image URL (https://... or /assets/...).');
  }
  const id = `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  await setDoc(doc(db, 'media', id), {
    title: title.trim().slice(0, 160) || 'External Image',
    altText: altText.trim().slice(0, 240),
    url: cleanUrl.slice(0, 250000),
    uploadedByUid: user.uid,
    createdAt: serverTimestamp(),
  });
  return {
    id,
    title: title.trim() || 'External Image',
    altText,
    url: cleanUrl,
    uploadedByUid: user.uid,
  };
}

export async function deleteMediaItem(id: string): Promise<void> {
  await deleteDoc(doc(db, 'media', id));
}

// Settings CRUD
export function subscribeCmsSettings(onData: (settings: CmsSettingsDoc) => void): () => void {
  return onSnapshot(
    doc(db, 'settings', 'cms'),
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_CMS_SETTINGS);
        return;
      }
      const d = snap.data();
      onData({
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
      });
    },
    () => {
      onData(DEFAULT_CMS_SETTINGS);
    }
  );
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
}

export async function checkSlugExistsInFirestore(slug: string): Promise<boolean> {
  const clean = slugifyText(slug, 90);
  if (!clean) return false;
  if (BLOG_ARTICLES_LIST.some((b) => b.id === clean)) return true;
  const docSnap = await getDoc(doc(db, 'blogs', clean));
  if (docSnap.exists()) return true;
  const user = auth.currentUser;
  if (user && isPrimaryAdminEmail(user.email)) {
    const snap = await getDocs(query(collection(db, 'blogs'), where('slug', '==', clean)));
    return !snap.empty;
  }
  return false;
}
