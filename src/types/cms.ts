export type BlogWorkflowStatus = 'published' | 'draft' | 'pending_review' | 'scheduled';

export interface BlogFaqItem {
  question: string;
  answer: string;
}

export interface CmsBlogPost {
  id: string;
  slug: string;
  title: string;
  category: string;
  categoryId?: string;
  categorySlug?: string;
  tags: string[];
  status: BlogWorkflowStatus;
  scheduledAt?: string;
  publishedAt?: string;
  date: string;
  readTime: string;
  author: string;
  authorId?: string;
  authorUid?: string;
  excerpt: string;
  featuredImage?: string;
  featuredImageAlt?: string;
  featuredImageTitle?: string;
  contentHtml?: string;
  paragraphs: string[];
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
  createdAt?: string;
  updatedAt?: string;
  fromFirestore?: boolean;
  sortTimestamp?: number;
}

export interface BlogCategoryItem {
  id: string;
  name: string;
  slug: string;
  description?: string;
  fromFirestore?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface BlogAuthorItem {
  id: string;
  name: string;
  slug: string;
  role?: string;
  bio?: string;
  avatarUrl?: string;
  email?: string;
  fromFirestore?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface MediaLibraryItem {
  id: string;
  title: string;
  altText?: string;
  url: string;
  mimeType?: string;
  sizeBytes?: number;
  width?: number;
  height?: number;
  uploadedByUid: string;
  createdAt?: string;
}

export interface CmsSettingsDoc {
  universityName: string;
  universitySlug: string;
  siteUrl: string;
  defaultMetaTitle: string;
  defaultMetaDescription: string;
  defaultOgImage?: string;
  globalCtaEnabled: boolean;
  globalCtaHeading: string;
  globalCtaSubheading: string;
  globalCtaButtonText: string;
  globalLeadFormHeading: string;
  updatedAt?: string;
}

export interface LeadSourceContext {
  sourceType: 'website' | 'blog' | 'landing_page' | 'admission_page';
  sourcePage: string;
  sourceBlogTitle?: string;
  sourceBlogSlug?: string;
  formName: string;
}

export type LeadStatusValue = 'New' | 'Contacted' | 'Qualified' | 'Enrolled' | 'Closed';

export interface LeadRecord {
  id: string | number;
  name: string;
  email: string;
  phone: string;
  course: string;
  qualification?: string;
  university_name?: string;
  university_slug?: string;
  source_type?: string;
  source_page?: string;
  source_url?: string;
  source_blog_title?: string;
  source_blog_slug?: string;
  form_name?: string;
  status?: LeadStatusValue | string;
  consent?: boolean;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  notes?: string;
  message?: string;
  city?: string;
  created_at: string;
  updated_at?: string;
}

export type AdminRouteSection =
  | 'dashboard'
  | 'blogs'
  | 'blog-editor'
  | 'categories'
  | 'authors'
  | 'media'
  | 'leads'
  | 'settings';
