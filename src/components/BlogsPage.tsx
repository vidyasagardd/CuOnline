import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  GraduationCap,
  Link2,
  ListTree,
  Pencil,
  PenSquare,
  Search,
  Tag,
  User,
} from 'lucide-react';
import type {
  BlogCategoryItem,
  CmsBlogPost,
  CmsSettingsDoc,
  LeadSourceContext,
} from '../types/cms';
import {
  parseCmsBlockAttributes,
  prepareArticleContentWithToc,
  slugifyText,
  splitHtmlWithCmsBlocks,
  syncDocumentSeoMeta,
} from '../utils/seoScoring';
import { ApplyModal } from './ApplyModal';

interface BlogsPageProps {
  blogs: CmsBlogPost[];
  categories: BlogCategoryItem[];
  settings: CmsSettingsDoc;
  loadingBlogs: boolean;
  isAdmin: boolean;
  previewPost?: CmsBlogPost | null;
  initialArticleSlug?: string | null;
  initialCategorySlug?: string | null;
  onBackHome: () => void;
  onApply: (courseCode?: string, sourceContext?: LeadSourceContext) => void;
  onNavigateBlog: (slug: string | null, categorySlug?: string | null) => void;
  onOpenAdmin: (editBlogId?: string | null) => void;
}

const CARDS_PER_PAGE = 9;

export const BlogsPage: React.FC<BlogsPageProps> = ({
  blogs,
  categories,
  settings,
  loadingBlogs,
  isAdmin,
  previewPost = null,
  initialArticleSlug = null,
  initialCategorySlug = null,
  onBackHome,
  onApply,
  onNavigateBlog,
  onOpenAdmin,
}) => {
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>(
    initialCategorySlug || 'ALL'
  );
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  useEffect(() => {
    setSelectedCategorySlug(initialCategorySlug || 'ALL');
    setPage(1);
  }, [initialCategorySlug]);

  // Strict Public Filter: NEVER display draft, pending_review, or scheduled blogs publicly
  const publicBlogs = useMemo(
    () => blogs.filter((b) => b.status === 'published'),
    [blogs]
  );

  const isAdminPreview = useMemo(() => {
    if (!isAdmin || !previewPost || !initialArticleSlug) return false;
    return previewPost.slug === initialArticleSlug || previewPost.id === initialArticleSlug;
  }, [isAdmin, previewPost, initialArticleSlug]);

  const activeArticle = useMemo(() => {
    if (!initialArticleSlug) return null;
    if (isAdminPreview && previewPost) return previewPost;
    return (
      publicBlogs.find((b) => b.slug === initialArticleSlug || b.id === initialArticleSlug) || null
    );
  }, [publicBlogs, initialArticleSlug, isAdminPreview, previewPost]);

  // Listing / Category filter kept unconditionally before early returns (Rules of Hooks)
  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publicBlogs.filter((article) => {
      const catSlug = article.categorySlug || slugifyText(article.category);
      const matchesCat =
        selectedCategorySlug === 'ALL' || catSlug === selectedCategorySlug;
      const matchesTag =
        !selectedTag || article.tags.some((t) => t.toLowerCase() === selectedTag.toLowerCase());
      const matchesSearch =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q) ||
        article.recommendedProgram.toLowerCase().includes(q);
      return matchesCat && matchesTag && matchesSearch;
    });
  }, [publicBlogs, selectedCategorySlug, selectedTag, searchQuery]);

  const preparedArticle = useMemo(() => {
    if (!activeArticle) return null;
    const raw =
      activeArticle.contentHtml ||
      activeArticle.paragraphs.map((p) => `<p>${p}</p>`).join('\n');
    return prepareArticleContentWithToc(raw);
  }, [activeArticle]);

  // Update SEO document head tags & JSON-LD schema
  useEffect(() => {
    const origin = window.location.origin;
    if (activeArticle) {
      const seoTitle = activeArticle.metaTitle || `${activeArticle.title} | Online Chandigarh`;
      const seoDesc = activeArticle.metaDescription || activeArticle.excerpt;
      const canonical =
        activeArticle.canonicalUrl || `${origin}/blogs/${activeArticle.slug}`;
      const ogImg =
        activeArticle.ogImage ||
        activeArticle.featuredImage ||
        settings.defaultOgImage ||
        '';
      const catSlug = activeArticle.categorySlug || slugifyText(activeArticle.category);

      const schemas: object[] = [
        {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: activeArticle.title,
          description: seoDesc,
          image: ogImg ? [ogImg] : undefined,
          author: { '@type': 'Person', name: activeArticle.author },
          publisher: {
            '@type': 'Organization',
            name: 'Chandigarh University Online',
          },
          datePublished: activeArticle.publishedAt || activeArticle.createdAt || activeArticle.date,
          dateModified: activeArticle.updatedAt || activeArticle.date,
          mainEntityOfPage: canonical,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Blogs', item: `${origin}/blogs` },
            {
              '@type': 'ListItem',
              position: 3,
              name: activeArticle.category,
              item: `${origin}/blogs/category/${catSlug}`,
            },
            {
              '@type': 'ListItem',
              position: 4,
              name: activeArticle.title,
              item: canonical,
            },
          ],
        },
      ];

      if (activeArticle.faqs.length > 0) {
        schemas.push({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: activeArticle.faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        });
      }

      syncDocumentSeoMeta({
        title: isAdminPreview ? `[Preview] ${seoTitle}` : seoTitle,
        description: seoDesc,
        canonicalUrl: isAdminPreview ? undefined : canonical,
        robots: isAdminPreview ? 'noindex, nofollow' : activeArticle.robotsMeta || 'index, follow',
        ogType: 'article',
        ogImage: ogImg,
        schemas: isAdminPreview ? [] : schemas,
      });
    } else if (initialArticleSlug && !loadingBlogs) {
      syncDocumentSeoMeta({
        title: 'Article Unavailable | Online Chandigarh',
        description: 'This blog article is unavailable or unpublished.',
        canonicalUrl: undefined,
        robots: 'noindex, nofollow',
        ogType: 'website',
        schemas: [],
      });
    } else {
      const catObj =
        selectedCategorySlug !== 'ALL'
          ? categories.find((c) => c.slug === selectedCategorySlug)
          : null;
      const title = catObj
        ? `${catObj.name} Blogs | Online Chandigarh University`
        : 'Blogs & Career Insights | Online Chandigarh University';
      const desc =
        catObj?.description ||
        'Explore career guides, interview prep, finance credentials, and UGC-DEB online degree updates from Chandigarh University Online.';
      const canonical = catObj
        ? `${origin}/blogs/category/${catObj.slug}`
        : `${origin}/blogs`;
      syncDocumentSeoMeta({
        title,
        description: desc,
        canonicalUrl: canonical,
        robots: 'index, follow',
        ogType: 'website',
        ogImage: settings.defaultOgImage || '',
        schemas: [],
      });
    }
  }, [
    activeArticle,
    isAdminPreview,
    initialArticleSlug,
    loadingBlogs,
    selectedCategorySlug,
    categories,
    settings.defaultOgImage,
  ]);

  const handleCopyShareLink = (slug: string) => {
    const url = `${window.location.origin}/blogs/${slug}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopiedId(slug);
      window.setTimeout(() => setCopiedId((prev) => (prev === slug ? null : prev)), 2500);
    });
  };

  // If visitor requests a non-existent or draft/pending/scheduled article URL
  if (initialArticleSlug && !loadingBlogs && !activeArticle) {
    return (
      <div className="bg-gray-50 min-h-[70vh] py-16">
        <div className="container max-w-2xl text-center space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm space-y-4">
            <h1 className="text-2xl font-bold text-gray-900">Article Not Found or Not Published</h1>
            <p className="text-sm text-gray-600">
              This blog post does not exist or has not been published publicly yet.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigateBlog(null)}
                className="btn-primary px-6 py-2.5 rounded-md text-sm font-semibold"
              >
                Browse Published Articles
              </button>
              <button
                type="button"
                onClick={onBackHome}
                className="px-5 py-2.5 rounded-md border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                Back to Home
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Article Detail View
  if (activeArticle && preparedArticle) {
    const articleSourceContext: LeadSourceContext = {
      sourceType: 'blog',
      sourcePage: `/blogs/${activeArticle.slug}`,
      sourceBlogTitle: activeArticle.title,
      sourceBlogSlug: activeArticle.slug,
      formName: 'Blog Article Enquiry Form',
    };

    const catSlug = activeArticle.categorySlug || slugifyText(activeArticle.category);
    const related = publicBlogs
      .filter((a) => a.id !== activeArticle.id && a.category === activeArticle.category)
      .slice(0, 3);

    // Split HTML cleanly on embedded CMS blocks ([data-cms-block="cta"] or [data-cms-block="lead-form"])
    const htmlSegments = splitHtmlWithCmsBlocks(preparedArticle.html);
    const hasInlineLeadBlock = /data-cms-block=["']lead-form["']/i.test(preparedArticle.html);

    return (
      <div className="bg-gray-50 min-h-[75vh]">
        {isAdminPreview && (
          <div className="bg-amber-50 border-b border-amber-300 text-amber-950 py-2.5 px-4">
            <div className="container max-w-5xl flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <p className="font-semibold">
                Admin Preview Mode ({activeArticle.status.replace('_', ' ')}) — Visible only to
                signed-in admins.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenAdmin(activeArticle.id)}
                  className="px-3 py-1 rounded bg-[#d01d21] text-white font-semibold hover:bg-[#b5171b] cursor-pointer"
                >
                  Edit in CMS
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateBlog(null, null)}
                  className="px-3 py-1 rounded border border-amber-400 bg-white font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
                >
                  Exit Preview
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Article Masthead */}
        <section className="bg-[#2b2b2b] text-white py-10 lg:py-14">
          <div className="container max-w-5xl">
            <div className="flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-gray-300 mb-5">
              {/* Breadcrumbs */}
              <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onBackHome}
                  className="text-gray-300 hover:text-white cursor-pointer"
                >
                  Home
                </button>
                <span className="text-gray-500">/</span>
                <button
                  type="button"
                  onClick={() => onNavigateBlog(null, null)}
                  className="text-white hover:text-[#ff8b8e] font-semibold cursor-pointer"
                >
                  Blogs
                </button>
                <span className="text-gray-500">/</span>
                <button
                  type="button"
                  onClick={() => onNavigateBlog(null, catSlug)}
                  className="text-[#ff8b8e] font-semibold hover:underline cursor-pointer"
                >
                  {activeArticle.category}
                </button>
              </nav>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyShareLink(activeArticle.slug)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-medium text-white cursor-pointer transition-colors"
                >
                  {copiedId === activeArticle.slug ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>SEO Link Copied!</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="w-3.5 h-3.5" />
                      <span>Copy SEO Link</span>
                    </>
                  )}
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => onOpenAdmin(activeArticle.id)}
                    className="inline-flex items-center gap-1.5 rounded-md bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-medium text-white cursor-pointer transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit in CMS</span>
                  </button>
                )}
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-snug mb-4">
              {activeArticle.title}
            </h1>

            <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm text-gray-300">
              <span className="inline-flex items-center gap-1.5">
                <User className="w-4 h-4 text-[#ff8b8e]" />
                {activeArticle.author}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#ff8b8e]" />
                {activeArticle.date}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#ff8b8e]" />
                {activeArticle.readTime}
              </span>
            </div>
          </div>
        </section>

        {/* Article Body + Sticky Sidebar */}
        <section className="py-10 lg:py-12">
          <div className="container max-w-6xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Main Article Column */}
              <div className="lg:col-span-8 bg-white rounded-xl border border-gray-200 p-6 sm:p-8 lg:p-10 shadow-sm space-y-7">
                {activeArticle.featuredImage && (
                  <img
                    src={activeArticle.featuredImage}
                    alt={activeArticle.featuredImageAlt || activeArticle.title}
                    title={activeArticle.featuredImageTitle || activeArticle.title}
                    fetchPriority="high"
                    decoding="async"
                    className="w-full max-h-[420px] object-cover rounded-xl border border-gray-200"
                  />
                )}

                <p className="text-base sm:text-lg font-medium text-gray-800 leading-relaxed border-l-4 border-[#d01d21] pl-4">
                  {activeArticle.excerpt}
                </p>

                {/* Auto-generated Table of Contents */}
                {preparedArticle.toc.length > 0 && (
                  <div className="rounded-xl bg-gray-50 border border-gray-200 p-5">
                    <h2 className="text-sm font-bold uppercase tracking-wide text-gray-900 flex items-center gap-2 mb-3">
                      <ListTree className="w-4 h-4 text-[#d01d21]" />
                      <span>Table of Contents</span>
                    </h2>
                    <ul className="space-y-1.5 text-sm">
                      {preparedArticle.toc.map((heading) => (
                        <li
                          key={heading.id}
                          style={{ paddingLeft: `${(heading.level - 2) * 14}px` }}
                        >
                          <a
                            href={`#${heading.id}`}
                            onClick={(e) => {
                              e.preventDefault();
                              document
                                .getElementById(heading.id)
                                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }}
                            className="text-gray-700 hover:text-[#d01d21] hover:underline font-medium"
                          >
                            {heading.text}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Sanitized Rich Content + Inline Interactive Blocks */}
                <div className="space-y-5">
                  {htmlSegments.map((segment, idx) => {
                    const parsedBlock = parseCmsBlockAttributes(segment);
                    if (parsedBlock.blockType === 'lead-form') {
                      const fallbackHeading =
                        activeArticle.recommendedProgram.replace(/^Online\s+/i, '').trim() ||
                        'Apply Now';
                      return (
                        <div key={idx} id="blog-inline-lead-form" className="my-6 scroll-mt-24">
                          <ApplyModal
                            variant="inline"
                            open={true}
                            defaultCourseCode={parsedBlock.courseCode || activeArticle.courseCode}
                            heading={parsedBlock.formHeadline || fallbackHeading}
                            subheading={
                              parsedBlock.formSubtext !== undefined
                                ? parsedBlock.formSubtext || undefined
                                : settings.globalLeadFormHeading ||
                                  `Get free counselling & fee details for ${activeArticle.recommendedProgram}`
                            }
                            submitLabel={parsedBlock.formButton || 'Apply Now'}
                            sourceContext={{
                              ...articleSourceContext,
                              formName: 'Inline Blog Article Lead Form',
                            }}
                          />
                        </div>
                      );
                    }
                    if (parsedBlock.blockType === 'cta') {
                      return (
                        <div
                          key={idx}
                          className="my-6 rounded-xl bg-gradient-to-r from-[#d01d21] to-[#a91418] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div>
                            <p className="text-xs uppercase tracking-wider font-semibold text-white/85">
                              {settings.universityName} Admissions
                            </p>
                            <h3 className="text-lg font-bold mt-0.5">
                              {activeArticle.recommendedProgram}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onApply(parsedBlock.courseCode || activeArticle.courseCode, {
                                ...articleSourceContext,
                                formName: 'Blog In-Article Apply CTA',
                              })
                            }
                            className="bg-white text-[#d01d21] hover:bg-gray-100 px-6 py-2.5 rounded-md font-bold text-sm shrink-0 cursor-pointer"
                          >
                            {parsedBlock.ctaLabel ||
                              activeArticle.ctaText ||
                              settings.globalCtaButtonText ||
                              'Apply Now'}
                          </button>
                        </div>
                      );
                    }
                    return (
                      <div
                        key={idx}
                        className="text-sm sm:text-base text-gray-700 leading-relaxed space-y-4 [&_h2]:text-xl sm:[&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-gray-900 [&_h2]:mt-6 [&_h2]:scroll-mt-24 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-gray-900 [&_h3]:mt-5 [&_h3]:scroll-mt-24 [&_h4]:text-base [&_h4]:font-bold [&_h4]:scroll-mt-24 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_blockquote]:border-l-4 [&_blockquote]:border-[#d01d21] [&_blockquote]:pl-4 [&_blockquote]:italic [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-gray-300 [&_th]:bg-gray-100 [&_th]:p-2.5 [&_th]:text-left [&_td]:border [&_td]:border-gray-300 [&_td]:p-2.5 [&_a]:text-[#d01d21] [&_a]:underline [&_img]:rounded-xl [&_img]:max-w-full"
                        dangerouslySetInnerHTML={{ __html: segment }}
                      />
                    );
                  })}
                </div>

                {/* Key Takeaways */}
                {activeArticle.keyTakeaways.length > 0 && (
                  <div className="rounded-xl bg-gray-50 border border-gray-200 p-5 sm:p-6">
                    <h2 className="text-base sm:text-lg font-bold text-gray-900 mb-3">
                      Key Takeaways for Learners
                    </h2>
                    <ul className="space-y-2.5">
                      {activeArticle.keyTakeaways.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-sm text-gray-700">
                          <CheckCircle2 className="w-4 h-4 text-[#d01d21] shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* FAQ Accordion */}
                {activeArticle.faqs.length > 0 && (
                  <div className="rounded-xl border border-gray-200 p-5 sm:p-6 space-y-3">
                    <h2 className="text-lg font-bold text-gray-900">
                      Frequently Asked Questions
                    </h2>
                    <div className="divide-y divide-gray-200">
                      {activeArticle.faqs.map((faq, idx) => {
                        const open = openFaqIdx === idx;
                        return (
                          <div key={idx} className="py-3">
                            <button
                              type="button"
                              onClick={() => setOpenFaqIdx(open ? null : idx)}
                              className="w-full flex items-center justify-between gap-3 text-left font-semibold text-sm sm:text-base text-gray-900 cursor-pointer"
                            >
                              <span>{faq.question}</span>
                              <ChevronDown
                                className={`w-4 h-4 shrink-0 transition-transform ${
                                  open ? 'rotate-180 text-[#d01d21]' : ''
                                }`}
                              />
                            </button>
                            {open && (
                              <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                                {faq.answer}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Tags */}
                {activeArticle.tags.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
                    <Tag className="w-3.5 h-3.5 text-gray-500" />
                    {activeArticle.tags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          setSelectedTag(tag);
                          onNavigateBlog(null, null);
                        }}
                        className="px-2.5 py-1 rounded bg-gray-100 hover:bg-gray-200 text-xs font-medium text-gray-700 cursor-pointer"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                )}

                {/* Recommended Program Banner */}
                {(activeArticle.ctaEnabled !== false && settings.globalCtaEnabled) && (
                  <div className="rounded-xl bg-gradient-to-r from-[#d01d21] to-[#a91418] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-wider font-semibold text-white/85 flex items-center gap-1.5">
                        <GraduationCap className="w-4 h-4" />
                        Recommended CU Online Program
                      </p>
                      <h3 className="text-lg sm:text-xl font-bold mt-1">
                        {activeArticle.recommendedProgram}
                      </h3>
                      <p className="text-xs sm:text-sm text-white/90 mt-0.5">
                        {settings.globalCtaSubheading}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onApply(activeArticle.courseCode, {
                          ...articleSourceContext,
                          formName: 'Blog Bottom Banner Apply CTA',
                        })
                      }
                      className="bg-white text-[#d01d21] hover:bg-gray-100 px-6 py-2.5 rounded-md font-bold text-sm shrink-0 cursor-pointer transition-colors"
                    >
                      {activeArticle.ctaText || settings.globalCtaButtonText || 'Apply Now'}
                    </button>
                  </div>
                )}

                {/* Mobile Inline Lead Form (shown only on <lg when no inline CMS lead form was placed) */}
                {!hasInlineLeadBlock && (
                  <div className="lg:hidden pt-2">
                    <ApplyModal
                      variant="inline"
                      open={true}
                      defaultCourseCode={activeArticle.courseCode}
                      heading={
                        activeArticle.recommendedProgram.replace(/^Online\s+/i, '').trim() ||
                        'Apply Now'
                      }
                      subheading={
                        settings.globalLeadFormHeading ||
                        `Request fee brochure & scholarship details for ${activeArticle.recommendedProgram}`
                      }
                      submitLabel="Apply Now"
                      sourceContext={{
                        ...articleSourceContext,
                        formName: 'Blog Mobile Apply Now Form',
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Sticky Desktop Sidebar: show Lead Form ONLY when no inline Lead Form exists in the article */}
              <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
                {hasInlineLeadBlock ? (
                  <div className="hidden lg:block rounded-2xl bg-[#0e1b33] p-6 text-white shadow-xl space-y-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#ff8b8e]">
                      {settings.universityName} Admissions
                    </p>
                    <h3 className="text-xl font-bold leading-snug">
                      {activeArticle.recommendedProgram}
                    </h3>
                    <ul className="space-y-2 text-xs text-slate-300">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>UGC-DEB Entitled Online Degree</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>Flexible Live &amp; Recorded Classes</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>No-Cost EMI &amp; Scholarship Support</span>
                      </li>
                    </ul>
                    <button
                      type="button"
                      onClick={() =>
                        document
                          .getElementById('blog-inline-lead-form')
                          ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                      }
                      className="w-full h-11 rounded-lg bg-[#dc2626] hover:bg-[#b91c1c] text-white text-sm font-bold cursor-pointer transition-colors"
                    >
                      Go to Application Form
                    </button>
                  </div>
                ) : (
                  <div className="hidden lg:block">
                    <ApplyModal
                      variant="inline"
                      compact={true}
                      open={true}
                      defaultCourseCode={activeArticle.courseCode}
                      heading={
                        activeArticle.recommendedProgram.replace(/^Online\s+/i, '').trim() ||
                        'Apply Now'
                      }
                      subheading={`Speak to a ${settings.universityName} Counsellor`}
                      submitLabel="Apply Now"
                      sourceContext={{
                        ...articleSourceContext,
                        formName: 'Blog Sidebar Admission Form',
                      }}
                    />
                  </div>
                )}
              </aside>
            </div>

            {related.length > 0 && (
              <div className="mt-10">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Related Articles</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {related.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => {
                        onNavigateBlog(rel.slug, null);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="text-left bg-white rounded-xl border border-gray-200 p-5 hover:border-[#d01d21]/50 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
                    >
                      <div>
                        <p className="text-[11px] font-semibold text-[#d01d21] uppercase tracking-wide mb-1.5">
                          {rel.category}
                        </p>
                        <h3 className="text-sm font-bold text-gray-900 leading-snug mb-2">
                          {rel.title}
                        </h3>
                      </div>
                      <span className="text-xs font-semibold text-[#d01d21] inline-flex items-center gap-1 mt-2">
                        Read Article <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    );
  }

  // Listing / Category Archive View (filteredArticles computed above early returns)

  const showSpotlight =
    selectedCategorySlug === 'ALL' && !selectedTag && !searchQuery.trim() && page === 1;
  const spotlightArticle = showSpotlight ? filteredArticles[0] : null;
  const remaining = showSpotlight ? filteredArticles.slice(1) : filteredArticles;
  const totalPages = Math.max(1, Math.ceil(remaining.length / CARDS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const gridArticles = remaining.slice(
    (safePage - 1) * CARDS_PER_PAGE,
    safePage * CARDS_PER_PAGE
  );

  return (
    <div className="bg-white">
      {/* Editorial Blog Header */}
      <section className="bg-gradient-to-br from-[#1f1f24] via-[#2b2b2b] to-[#4a1215] text-white py-12 lg:py-16">
        <div className="container">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-white/80 hover:text-white cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenAdmin(null)}
              className="inline-flex items-center gap-2 rounded-md border border-white/25 bg-white/10 hover:bg-white/20 px-4 py-2 text-xs sm:text-sm font-semibold text-white cursor-pointer transition-colors"
            >
              <PenSquare className="w-4 h-4 text-[#ff8b8e]" />
              <span>{isAdmin ? 'Open Admin CMS' : 'CMS Login'}</span>
            </button>
          </div>

          <div className="max-w-3xl space-y-4">
            <p className="text-xs uppercase tracking-[0.16em] font-semibold text-[#ff8b8e]">
              {settings.universityName} · Official Editorial
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight">
              CU Online Blogs &amp; Career Insights
            </h1>
            <p className="text-sm sm:text-base text-gray-200 leading-relaxed">
              Practical guides on UGC-entitled online degrees, interview preparation, salary
              benchmarks, finance certifications, and Academic Bank of Credits (ABC) policies.
            </p>

            {/* Search Bar */}
            <div className="pt-2 max-w-xl">
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search articles by topic, career, or degree (e.g. MBA, BCA, DigiLocker)..."
                  className="w-full h-11 rounded-md bg-white text-gray-900 pl-10 pr-4 text-sm placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#d01d21]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-10 lg:py-14 bg-gray-50">
        <div className="container">
          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedTag('');
                  setSelectedCategorySlug('ALL');
                  onNavigateBlog(null, null);
                }}
                className={`px-4 py-2 rounded-md text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                  selectedCategorySlug === 'ALL'
                    ? 'bg-[#d01d21] text-white border-[#d01d21] shadow-sm'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-[#d01d21]/50 hover:text-[#d01d21]'
                }`}
              >
                All Articles
              </button>
              {categories.map((cat) => {
                const active = selectedCategorySlug === cat.slug;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSelectedTag('');
                      setSelectedCategorySlug(cat.slug);
                      onNavigateBlog(null, cat.slug);
                    }}
                    className={`px-4 py-2 rounded-md text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#d01d21] text-white border-[#d01d21] shadow-sm'
                        : 'bg-white text-gray-700 border-gray-200 hover:border-[#d01d21]/50 hover:text-[#d01d21]'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
            <p className="text-xs font-semibold text-gray-500">
              {loadingBlogs
                ? 'Syncing live articles...'
                : `${filteredArticles.length} ${
                    filteredArticles.length === 1 ? 'article' : 'articles'
                  }`}
              {selectedTag && (
                <button
                  type="button"
                  onClick={() => setSelectedTag('')}
                  className="ml-2 text-[#d01d21] underline cursor-pointer"
                >
                  Clear tag: {selectedTag}
                </button>
              )}
            </p>
          </div>

          {/* Featured Editorial Spotlight */}
          {spotlightArticle && (
            <div className="mb-8 rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12">
              {spotlightArticle.featuredImage ? (
                <div className="lg:col-span-5 bg-gray-900 relative flex flex-col justify-between min-h-[260px]">
                  <img
                    src={spotlightArticle.featuredImage}
                    alt={spotlightArticle.featuredImageAlt || spotlightArticle.title}
                    decoding="async"
                    className="w-full h-full object-cover min-h-[260px]"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5 text-white">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-white/95">
                      <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider bg-[#d01d21] px-2.5 py-1 rounded">
                        <BookOpen className="w-3.5 h-3.5" />
                        Featured Guide
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {spotlightArticle.date}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {spotlightArticle.readTime}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="lg:col-span-5 bg-gradient-to-br from-[#d01d21] to-[#8a1114] text-white p-7 sm:p-9 flex flex-col justify-between">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-white/15 px-3 py-1 rounded">
                      <BookOpen className="w-3.5 h-3.5" />
                      Featured Guide
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold mt-4 leading-snug">
                      {spotlightArticle.title}
                    </h2>
                  </div>
                  <div className="pt-6 flex items-center gap-4 text-xs text-white/90">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {spotlightArticle.date}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {spotlightArticle.readTime}
                    </span>
                  </div>
                </div>
              )}

              <div className="lg:col-span-7 p-7 sm:p-9 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#d01d21] mb-2">
                    {spotlightArticle.category}
                  </p>
                  {spotlightArticle.featuredImage && (
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 leading-snug">
                      {spotlightArticle.title}
                    </h2>
                  )}
                  <p className="text-sm sm:text-base text-gray-700 leading-relaxed mb-5">
                    {spotlightArticle.excerpt}
                  </p>
                  {spotlightArticle.keyTakeaways.length > 0 && (
                    <ul className="space-y-2 mb-6">
                      {spotlightArticle.keyTakeaways.map((tip, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs sm:text-sm text-gray-600"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onNavigateBlog(spotlightArticle.slug, null);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="btn-primary px-6 py-2.5 rounded-md text-sm font-semibold inline-flex items-center gap-1.5"
                  >
                    <span>Read Full Article</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onApply(spotlightArticle.courseCode, {
                        sourceType: 'blog',
                        sourcePage: `/blogs/${spotlightArticle.slug}`,
                        sourceBlogTitle: spotlightArticle.title,
                        sourceBlogSlug: spotlightArticle.slug,
                        formName: 'Blog Spotlight Apply Now CTA',
                      })
                    }
                    className="px-5 py-2.5 rounded-md border border-gray-300 text-sm font-semibold text-gray-800 hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    Explore {spotlightArticle.recommendedProgram}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Articles Grid */}
          {gridArticles.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
              <p className="text-base font-semibold text-gray-900">No matching articles found</p>
              <p className="text-sm text-gray-600 mt-1">
                Try clearing your search or choosing another category tab.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedTag('');
                  setSelectedCategorySlug('ALL');
                  onNavigateBlog(null, null);
                }}
                className="mt-4 btn-primary px-5 py-2 rounded-md text-sm font-semibold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {gridArticles.map((article) => (
                <article
                  key={article.id}
                  className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm hover:shadow-md hover:border-[#d01d21]/30 transition-all"
                >
                  <div>
                    {article.featuredImage && (
                      <img
                        src={article.featuredImage}
                        alt={article.featuredImageAlt || article.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-44 object-cover bg-gray-100"
                      />
                    )}
                    <div className="p-6 pb-4">
                      <div className="flex items-center justify-between gap-2 text-xs mb-3">
                        <span className="font-bold text-[#d01d21] uppercase tracking-wide">
                          {article.category}
                        </span>
                        <span className="text-gray-500 inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {article.readTime}
                        </span>
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-gray-900 leading-snug mb-2.5">
                        {article.title}
                      </h3>

                      <p className="text-xs sm:text-sm text-gray-600 leading-relaxed line-clamp-3">
                        {article.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-3 border-t border-gray-100 flex items-center justify-between gap-3">
                    <span className="text-xs text-gray-500 inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {article.date}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigateBlog(article.slug, null);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="text-xs sm:text-sm font-bold text-[#d01d21] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>Read Article</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2 text-xs">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 200, behavior: 'smooth' });
                }}
                className="px-4 py-2 rounded-md border border-gray-300 bg-white font-semibold disabled:opacity-50 cursor-pointer"
              >
                Previous
              </button>
              <span className="px-3 font-semibold text-gray-600">
                Page {safePage} of {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => {
                  setPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 200, behavior: 'smooth' });
                }}
                className="px-4 py-2 rounded-md border border-gray-300 bg-white font-semibold disabled:opacity-50 cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-[#d01d21] text-white py-10 text-center">
        <div className="container max-w-3xl space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold">
            Ready to Take the Next Step in Your Career?
          </h2>
          <p className="text-sm sm:text-base text-white/90">
            Speak with an Online Chandigarh University academic advisor to match your career goals
            with the right UGC-entitled program.
          </p>
          <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                onApply('', {
                  sourceType: 'blog',
                  sourcePage: '/blogs',
                  formName: 'Blog Listing Bottom Apply CTA',
                })
              }
              className="bg-white text-[#d01d21] hover:bg-gray-100 px-8 py-2.5 rounded-md font-bold text-sm sm:text-base cursor-pointer transition-colors"
            >
              Apply Now
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="border border-white/50 text-white hover:bg-white/10 px-6 py-2.5 rounded-md font-semibold text-sm sm:text-base cursor-pointer transition-colors"
            >
              Back to Home
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
