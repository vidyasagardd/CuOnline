import React, { useMemo, useState } from 'react';
import {
  Copy,
  ExternalLink,
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  deleteBlogPost,
  saveBlogPostToFirestore,
  updateBlogStatus,
} from '../../services/cmsService';
import type {
  AdminRouteSection,
  BlogCategoryItem,
  BlogWorkflowStatus,
  CmsBlogPost,
} from '../../types/cms';

interface AdminBlogsListProps {
  blogs: CmsBlogPost[];
  categories: BlogCategoryItem[];
  onNavigateSection: (section: AdminRouteSection, editBlogId?: string | null) => void;
  onPreviewArticle: (post: CmsBlogPost) => void;
}

const PAGE_SIZE = 10;

export const AdminBlogsList: React.FC<AdminBlogsListProps> = ({
  blogs,
  categories,
  onNavigateSection,
  onPreviewArticle,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | BlogWorkflowStatus>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [page, setPage] = useState(1);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blogs.filter((b) => {
      const matchStatus = statusFilter === 'ALL' || b.status === statusFilter;
      const matchCat = categoryFilter === 'ALL' || b.category === categoryFilter;
      const matchSearch =
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.slug.toLowerCase().includes(q) ||
        (b.focusKeyword || '').toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q);
      return matchStatus && matchCat && matchSearch;
    });
  }, [blogs, search, statusFilter, categoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleTogglePublish = async (post: CmsBlogPost) => {
    setActionBusyId(post.id);
    setErrorMsg('');
    try {
      const nextStatus: BlogWorkflowStatus =
        post.status === 'published' ? 'draft' : 'published';
      await updateBlogStatus(post.id, nextStatus, post);
      setFeedback(`"${post.title}" moved to ${nextStatus}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update blog status.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleDuplicate = async (post: CmsBlogPost) => {
    setActionBusyId(post.id);
    setErrorMsg('');
    try {
      const copySlug = `${post.slug}-copy-${Date.now().toString().slice(-4)}`;
      await saveBlogPostToFirestore({
        existingDocId: null,
        existsInFirestore: false,
        title: `${post.title} (Copy)`.slice(0, 180),
        slug: copySlug,
        category: post.category,
        categoryId: post.categoryId,
        categorySlug: post.categorySlug,
        tags: post.tags,
        status: 'draft',
        author: post.author,
        authorId: post.authorId,
        excerpt: post.excerpt,
        featuredImage: post.featuredImage,
        featuredImageAlt: post.featuredImageAlt,
        featuredImageTitle: post.featuredImageTitle,
        contentHtml: post.contentHtml || '',
        keyTakeaways: post.keyTakeaways,
        faqs: post.faqs,
        recommendedProgram: post.recommendedProgram,
        courseCode: post.courseCode,
        ctaEnabled: post.ctaEnabled,
        ctaText: post.ctaText,
        metaTitle: post.metaTitle,
        metaDescription: post.metaDescription,
        focusKeyword: post.focusKeyword,
        primaryKeyword: post.primaryKeyword,
        robotsMeta: post.robotsMeta,
      });
      setFeedback(`Duplicated "${post.title}" as a draft.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to duplicate blog post.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setActionBusyId(id);
    setErrorMsg('');
    try {
      await deleteBlogPost(id);
      setConfirmDeleteId(null);
      setFeedback('Blog deleted.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to delete blog post.');
    } finally {
      setActionBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">All Blog Posts</h1>
          <p className="text-xs sm:text-sm text-gray-600">
            Manage published, draft, pending review, and scheduled articles ({filtered.length} shown).
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateSection('blog-editor', null)}
          className="btn-primary px-4 py-2 rounded-md text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Blog</span>
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-medium text-[#d01d21] flex items-center justify-between">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg('')}
            className="text-[#d01d21] font-bold cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {feedback && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-medium text-emerald-800 flex items-center justify-between">
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback('')}
            className="text-emerald-700 font-bold cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by title, slug, keyword, or author..."
            className="w-full h-10 rounded-md border border-gray-300 pl-9 pr-3 text-sm focus:outline-none focus:border-[#d01d21]"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'ALL' | BlogWorkflowStatus);
              setPage(1);
            }}
            className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm bg-white focus:outline-none focus:border-[#d01d21]"
          >
            <option value="ALL">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="pending_review">Pending Review</option>
            <option value="scheduled">Scheduled</option>
          </select>
        </div>
        <div className="md:col-span-4">
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm bg-white focus:outline-none focus:border-[#d01d21]"
          >
            <option value="ALL">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table (Desktop/Tablet) & Compact Cards (Mobile) */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-[11px] font-bold uppercase tracking-wider text-gray-600">
                <th className="py-3 px-4">Article</th>
                <th className="py-3 px-3 hidden xl:table-cell">Category</th>
                <th className="py-3 px-3 whitespace-nowrap">Status</th>
                <th className="py-3 px-3 whitespace-nowrap hidden sm:table-cell">SEO</th>
                <th className="py-3 px-3 whitespace-nowrap hidden md:table-cell">Date</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-gray-500 text-sm">
                    No blog posts match your filters.
                  </td>
                </tr>
              ) : (
                pageItems.map((post) => (
                  <tr key={post.id} className="hover:bg-gray-50/70">
                    <td className="py-3 px-4 min-w-[180px] max-w-[280px]">
                      <p className="font-semibold text-gray-900 truncate" title={post.title}>
                        {post.title}
                      </p>
                      <p className="text-xs text-gray-500 truncate mt-0.5">
                        /blogs/{post.slug} · <span className="xl:hidden font-medium text-gray-600">{post.category} · </span>{post.author}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-xs font-medium text-gray-700 hidden xl:table-cell whitespace-nowrap">
                      {post.category}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize whitespace-nowrap ${
                          post.status === 'published'
                            ? 'bg-emerald-100 text-emerald-800'
                            : post.status === 'pending_review'
                              ? 'bg-blue-100 text-blue-800'
                              : post.status === 'scheduled'
                                ? 'bg-purple-100 text-purple-800'
                                : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {post.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-xs font-semibold tabular-nums whitespace-nowrap hidden sm:table-cell">
                      {typeof post.seoScore === 'number' ? (
                        <span
                          className={
                            post.seoScore >= 80
                              ? 'text-emerald-700'
                              : post.seoScore >= 55
                                ? 'text-amber-700'
                                : 'text-red-700'
                          }
                        >
                          {post.seoScore}/100
                        </span>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-xs text-gray-600 whitespace-nowrap hidden md:table-cell">
                      {post.date}
                    </td>
                    <td className="py-3 px-4 w-[1%] whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onNavigateSection('blog-editor', post.id)}
                          title="Edit"
                          aria-label={`Edit ${post.title}`}
                          className="p-1.5 rounded border border-gray-200 text-gray-700 hover:text-[#d01d21] hover:border-[#d01d21]/40 cursor-pointer shrink-0"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onPreviewArticle(post)}
                          title="Preview"
                          aria-label={`Preview ${post.title}`}
                          className="p-1.5 rounded border border-gray-200 text-gray-700 hover:text-[#d01d21] cursor-pointer shrink-0"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={actionBusyId === post.id}
                          onClick={() => handleDuplicate(post)}
                          title="Duplicate as Draft"
                          aria-label={`Duplicate ${post.title}`}
                          className="p-1.5 rounded border border-gray-200 text-gray-700 hover:text-[#d01d21] cursor-pointer shrink-0 disabled:opacity-50"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={actionBusyId === post.id}
                          onClick={() => handleTogglePublish(post)}
                          className="px-2.5 py-1 rounded border border-gray-200 text-[11px] font-semibold text-gray-700 hover:bg-gray-100 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
                        >
                          {post.status === 'published' ? 'Unpublish' : 'Publish'}
                        </button>
                        {post.status === 'published' && (
                          <a
                            href={`/blogs/${post.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            title="Open Public URL"
                            aria-label={`Open ${post.title}`}
                            className="p-1.5 rounded border border-gray-200 text-gray-600 hover:text-[#d01d21] shrink-0"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {confirmDeleteId === post.id ? (
                          <button
                            type="button"
                            disabled={actionBusyId === post.id}
                            onClick={() => handleDelete(post.id)}
                            className="px-2.5 py-1 rounded bg-[#d01d21] text-white text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
                          >
                            Confirm?
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={actionBusyId === post.id}
                            onClick={() => setConfirmDeleteId(post.id)}
                            title="Delete"
                            aria-label={`Delete ${post.title}`}
                            className="p-1.5 rounded border border-gray-200 text-gray-500 hover:text-[#d01d21] cursor-pointer shrink-0 disabled:opacity-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-gray-600">
          <span>
            Page {safePage} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded border border-gray-300 bg-white disabled:opacity-50 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded border border-gray-300 bg-white disabled:opacity-50 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
