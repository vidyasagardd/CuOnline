import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileEdit,
  FolderOpen,
  Mail,
  PenSquare,
  Users,
} from 'lucide-react';
import { fetchAdminLeads } from '../../services/leadsService';
import type {
  AdminRouteSection,
  BlogAuthorItem,
  BlogCategoryItem,
  CmsBlogPost,
  LeadRecord,
} from '../../types/cms';

interface AdminDashboardProps {
  blogs: CmsBlogPost[];
  categories: BlogCategoryItem[];
  authors: BlogAuthorItem[];
  onNavigateSection: (section: AdminRouteSection, editBlogId?: string | null) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  blogs,
  categories,
  authors,
  onNavigateSection,
}) => {
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [totalLeads, setTotalLeads] = useState<number | null>(null);
  const [leadsError, setLeadsError] = useState('');
  const [loadingLeads, setLoadingLeads] = useState(true);

  useEffect(() => {
    let active = true;
    setLoadingLeads(true);
    fetchAdminLeads({ university: 'cu' })
      .then((res) => {
        if (!active) return;
        setLeads(res.leads.slice(0, 5));
        setTotalLeads(res.total);
        setLeadsError('');
      })
      .catch((err) => {
        if (!active) return;
        setLeadsError(err instanceof Error ? err.message : 'Unable to load leads.');
      })
      .finally(() => {
        if (active) setLoadingLeads(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const publishedCount = blogs.filter((b) => b.status === 'published').length;
  const draftCount = blogs.filter((b) => b.status === 'draft').length;
  const pendingCount = blogs.filter((b) => b.status === 'pending_review').length;
  const scheduledCount = blogs.filter((b) => b.status === 'scheduled').length;

  const stats = [
    { label: 'Total Blogs', value: blogs.length, icon: BookOpen, color: 'bg-gray-900 text-white' },
    {
      label: 'Published',
      value: publishedCount,
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-700',
    },
    { label: 'Drafts', value: draftCount, icon: FileEdit, color: 'bg-amber-50 text-amber-700' },
    {
      label: 'Pending Review',
      value: pendingCount,
      icon: Clock,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Scheduled',
      value: scheduledCount,
      icon: CalendarClock,
      color: 'bg-purple-50 text-purple-700',
    },
    {
      label: 'Categories',
      value: categories.length,
      icon: FolderOpen,
      color: 'bg-gray-100 text-gray-800',
    },
    { label: 'Authors', value: authors.length, icon: Users, color: 'bg-gray-100 text-gray-800' },
    {
      label: 'Student Leads',
      value: loadingLeads ? '…' : totalLeads !== null ? totalLeads : '—',
      icon: Mail,
      color: 'bg-[#d01d21]/10 text-[#d01d21]',
    },
  ];

  const recentBlogs = blogs.slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Dashboard Overview</h1>
          <p className="text-xs sm:text-sm text-gray-600">
            Live editorial pipeline from Cloud Firestore &amp; student enquiries from Supabase.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateSection('blog-editor', null)}
          className="btn-primary px-4 py-2 rounded-md text-xs sm:text-sm font-semibold inline-flex items-center gap-2"
        >
          <PenSquare className="w-4 h-4" />
          <span>Write New Blog</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-xs font-medium text-gray-500">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1 tabular-nums">{stat.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${stat.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Blogs */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-sm sm:text-base font-bold text-gray-900">Recent Blogs</h3>
            <button
              type="button"
              onClick={() => onNavigateSection('blogs')}
              className="text-xs font-semibold text-[#d01d21] hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>
          <div className="divide-y divide-gray-100">
            {recentBlogs.map((blog) => (
              <div
                key={blog.id}
                className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-gray-50"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{blog.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {blog.category} · {blog.date} · {blog.readTime}
                    {typeof blog.seoScore === 'number' ? ` · SEO ${blog.seoScore}/100` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                      blog.status === 'published'
                        ? 'bg-emerald-100 text-emerald-800'
                        : blog.status === 'pending_review'
                          ? 'bg-blue-100 text-blue-800'
                          : blog.status === 'scheduled'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {blog.status.replace('_', ' ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('blog-editor', blog.id)}
                    className="text-xs font-semibold text-gray-700 hover:text-[#d01d21] px-2 py-1 rounded border border-gray-200 cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Leads */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-sm sm:text-base font-bold text-gray-900">
              Recent Leads (Supabase)
            </h3>
            <button
              type="button"
              onClick={() => onNavigateSection('leads')}
              className="text-xs font-semibold text-[#d01d21] hover:underline cursor-pointer"
            >
              Manage Leads
            </button>
          </div>

          {leadsError ? (
            <div className="p-5">
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 space-y-1.5">
                <p className="font-bold flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>Supabase Server Read Key Required</span>
                </p>
                <p className="leading-relaxed">{leadsError}</p>
              </div>
            </div>
          ) : loadingLeads ? (
            <div className="p-6 text-xs text-gray-500">Fetching live Supabase leads...</div>
          ) : leads.length === 0 ? (
            <div className="p-6 text-xs text-gray-500">
              No student enquiries recorded yet. Submit a test enquiry from Apply Now to verify
              live ingestion.
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {leads.map((lead) => (
                <div key={String(lead.id)} className="px-5 py-3.5 hover:bg-gray-50">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-gray-900 truncate">{lead.name}</p>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                      {lead.status || 'New'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mt-0.5">
                    {lead.course} · {lead.phone}
                  </p>
                  <p className="text-[11px] text-gray-400 mt-0.5 truncate">
                    {lead.source_blog_title || lead.source_page || lead.source_type || 'website'} ·{' '}
                    {new Date(lead.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
