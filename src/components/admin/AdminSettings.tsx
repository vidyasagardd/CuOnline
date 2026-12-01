import React, { useEffect, useState } from 'react';
import { CheckCircle2, Globe, Save, ShieldCheck } from 'lucide-react';
import { saveCmsSettings } from '../../services/cmsService';
import type { CmsSettingsDoc } from '../../types/cms';

interface AdminSettingsProps {
  settings: CmsSettingsDoc;
}

export const AdminSettings: React.FC<AdminSettingsProps> = ({ settings }) => {
  const [form, setForm] = useState<CmsSettingsDoc>(settings);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    setErrorMsg('');
    try {
      await saveCmsSettings(form);
      setSavedMsg('CMS Settings saved permanently to Cloud Firestore!');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save CMS settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">CMS &amp; SEO Settings</h1>
        <p className="text-xs sm:text-sm text-gray-600">
          Configure global SEO metadata, university branding defaults, and blog CTA / Lead Form
          copy.
        </p>
      </div>

      {savedMsg && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs sm:text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs sm:text-sm text-[#d01d21]">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
            <Globe className="w-4 h-4 text-[#d01d21]" />
            <span>University Identity &amp; Default SEO</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                University Display Name
              </label>
              <input
                type="text"
                value={form.universityName}
                onChange={(e) => setForm({ ...form, universityName: e.target.value })}
                className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                University Slug ID (Leads Attribution)
              </label>
              <input
                type="text"
                value={form.universitySlug}
                onChange={(e) => setForm({ ...form, universitySlug: e.target.value })}
                className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Primary Domain / Canonical Site URL
              </label>
              <input
                type="url"
                value={form.siteUrl}
                onChange={(e) => setForm({ ...form, siteUrl: e.target.value })}
                placeholder="https://onlinecu.in"
                className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Default SEO Meta Title
              </label>
              <input
                type="text"
                value={form.defaultMetaTitle}
                onChange={(e) => setForm({ ...form, defaultMetaTitle: e.target.value })}
                className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Default SEO Meta Description
              </label>
              <textarea
                rows={2}
                value={form.defaultMetaDescription}
                onChange={(e) => setForm({ ...form, defaultMetaDescription: e.target.value })}
                className="w-full rounded-md border border-gray-300 p-3 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
            <ShieldCheck className="w-4 h-4 text-[#d01d21]" />
            <span>Global Blog CTA &amp; Inline Lead Form Defaults</span>
          </h2>

          <label className="flex items-center gap-2 text-xs font-semibold text-gray-800 cursor-pointer">
            <input
              type="checkbox"
              checked={form.globalCtaEnabled}
              onChange={(e) => setForm({ ...form, globalCtaEnabled: e.target.checked })}
              className="accent-[#d01d21]"
            />
            <span>Enable Global Apply Now CTA &amp; Inline Lead Form across Blog Articles</span>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Global CTA Heading
              </label>
              <input
                type="text"
                value={form.globalCtaHeading}
                onChange={(e) => setForm({ ...form, globalCtaHeading: e.target.value })}
                className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                CTA Button Text
              </label>
              <input
                type="text"
                value={form.globalCtaButtonText}
                onChange={(e) => setForm({ ...form, globalCtaButtonText: e.target.value })}
                className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Global CTA Subheading
              </label>
              <input
                type="text"
                value={form.globalCtaSubheading}
                onChange={(e) => setForm({ ...form, globalCtaSubheading: e.target.value })}
                className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Inline Blog Lead Form Header
              </label>
              <input
                type="text"
                value={form.globalLeadFormHeading}
                onChange={(e) => setForm({ ...form, globalLeadFormHeading: e.target.value })}
                className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="btn-primary px-6 py-2.5 rounded-md text-sm font-bold inline-flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Settings'}</span>
        </button>
      </form>
    </div>
  );
};
