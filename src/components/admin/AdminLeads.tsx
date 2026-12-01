import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Download,
  RefreshCw,
  Search,
} from 'lucide-react';
import {
  exportAdminLeadsCsv,
  fetchAdminLeads,
  updateAdminLeadStatus,
} from '../../services/leadsService';
import type { LeadRecord, LeadStatusValue } from '../../types/cms';

const LEAD_STATUS_OPTIONS: LeadStatusValue[] = [
  'New',
  'Contacted',
  'Qualified',
  'Enrolled',
  'Closed',
];

export const AdminLeads: React.FC = () => {
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [universityFilter, setUniversityFilter] = useState('cu');
  const [sourceTypeFilter, setSourceTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const loadLeads = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetchAdminLeads({
        university: universityFilter,
        sourceType: sourceTypeFilter,
        status: statusFilter,
        course: courseFilter,
        search,
        dateFrom,
        dateTo,
      });
      setLeads(res.leads);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to fetch leads.');
      setLeads([]);
    } finally {
      setLoading(false);
    }
  }, [universityFilter, sourceTypeFilter, statusFilter, courseFilter, search, dateFrom, dateTo]);

  useEffect(() => {
    void loadLeads();
  }, [loadLeads]);

  const handleStatusChange = async (leadId: string | number, nextStatus: LeadStatusValue) => {
    setUpdatingId(String(leadId));
    try {
      const updated = await updateAdminLeadStatus(leadId, nextStatus);
      setLeads((prev) =>
        prev.map((item) => (String(item.id) === String(leadId) ? { ...item, ...updated } : item))
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update lead status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      await exportAdminLeadsCsv({
        university: universityFilter,
        sourceType: sourceTypeFilter,
        status: statusFilter,
        course: courseFilter,
        search,
        dateFrom,
        dateTo,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'CSV export failed.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            Student Leads Management (Supabase)
          </h1>
          <p className="text-xs sm:text-sm text-gray-600">
            Centralized student enquiries captured from homepage forms, popups, and blog articles.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadLeads()}
            className="px-3.5 py-2 rounded-md border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            disabled={exporting || Boolean(errorMsg) || leads.length === 0}
            onClick={handleExportCsv}
            className="btn-primary px-4 py-2 rounded-md text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{exporting ? 'Exporting...' : 'Export CSV'}</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="lg:col-span-2 relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, email, blog..."
            className="w-full h-9 rounded-md border border-gray-300 pl-9 pr-3 text-xs"
          />
        </div>

        <select
          value={universityFilter}
          onChange={(e) => setUniversityFilter(e.target.value)}
          className="h-9 rounded-md border border-gray-300 px-2.5 text-xs bg-white"
        >
          <option value="cu">Online Chandigarh (CU)</option>
          <option value="all">All Universities</option>
        </select>

        <select
          value={sourceTypeFilter}
          onChange={(e) => setSourceTypeFilter(e.target.value)}
          className="h-9 rounded-md border border-gray-300 px-2.5 text-xs bg-white"
        >
          <option value="">All Sources</option>
          <option value="website">Main Website</option>
          <option value="blog">Blog Article</option>
          <option value="landing_page">Landing Page</option>
          <option value="admission_page">Admission Page</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-md border border-gray-300 px-2.5 text-xs bg-white"
        >
          <option value="">All Statuses</option>
          {LEAD_STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          placeholder="Filter course (e.g. MBA)"
          className="h-9 rounded-md border border-gray-300 px-2.5 text-xs"
        />

        <div className="sm:col-span-2 lg:col-span-3 flex items-center gap-2 text-xs text-gray-600">
          <span className="shrink-0">From:</span>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="h-9 rounded-md border border-gray-300 px-2.5 text-xs flex-1"
          />
          <span className="shrink-0">To:</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="h-9 rounded-md border border-gray-300 px-2.5 text-xs flex-1"
          />
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-5 text-xs sm:text-sm text-amber-950 space-y-2">
          <p className="font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
            <span>Supabase Server Configuration Needed for Admin Leads View</span>
          </p>
          <p>{errorMsg}</p>
          <p className="text-xs text-amber-900">
            Student lead form submissions from the public website work via Supabase REST insert. To
            read/manage leads privately inside this Admin Dashboard without exposing lead data
            publicly, set <code className="bg-amber-100 px-1 rounded">SUPABASE_SERVICE_ROLE_KEY</code>{' '}
            in AI Studio Secrets and run <code className="bg-amber-100 px-1 rounded">supabase/leads_migration.sql</code>{' '}
            in your Supabase SQL Editor.
          </p>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[960px]">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50 text-[11px] font-bold uppercase tracking-wider text-gray-600">
              <th className="py-3 px-4">Student</th>
              <th className="py-3 px-4">Program &amp; Qualification</th>
              <th className="py-3 px-4">Source / Blog Attribution</th>
              <th className="py-3 px-4">University</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs sm:text-sm">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-gray-500">
                  Loading leads from Supabase...
                </td>
              </tr>
            ) : leads.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-gray-500">
                  No matching leads found in Supabase.
                </td>
              </tr>
            ) : (
              leads.map((lead) => (
                <tr key={String(lead.id)} className="hover:bg-gray-50/70">
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-gray-900">{lead.name}</p>
                    <p className="text-xs text-gray-600">{lead.phone}</p>
                    <p className="text-xs text-gray-500">{lead.email}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-gray-900">{lead.course}</p>
                    {lead.qualification && (
                      <p className="text-xs text-gray-500 mt-0.5">{lead.qualification}</p>
                    )}
                  </td>
                  <td className="py-3.5 px-4 max-w-xs">
                    <span className="inline-block px-2 py-0.5 rounded bg-gray-100 text-[10px] font-bold uppercase text-gray-700">
                      {lead.source_type || 'website'}
                    </span>
                    <p className="text-xs font-medium text-gray-800 mt-1 truncate">
                      {lead.source_blog_title || lead.form_name || lead.source_page || 'Homepage'}
                    </p>
                    {lead.source_url && (
                      <p className="text-[11px] text-gray-400 truncate">{lead.source_url}</p>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-gray-700">
                    {lead.university_name || 'Online Chandigarh'}
                    <span className="block text-[10px] text-gray-400">
                      {lead.university_slug || 'cu'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-gray-600 whitespace-nowrap">
                    {new Date(lead.created_at).toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4">
                    <select
                      disabled={updatingId === String(lead.id)}
                      value={(lead.status as LeadStatusValue) || 'New'}
                      onChange={(e) =>
                        void handleStatusChange(lead.id, e.target.value as LeadStatusValue)
                      }
                      className="h-8 rounded border border-gray-300 bg-white px-2 text-xs font-semibold text-gray-800"
                    >
                      {LEAD_STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
