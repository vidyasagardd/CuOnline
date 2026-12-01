import React, { useState } from 'react';
import { AlertCircle, Pencil, Plus, Trash2 } from 'lucide-react';
import { deleteCategory, saveCategory } from '../../services/cmsService';
import type { BlogCategoryItem } from '../../types/cms';
import { slugifyText } from '../../utils/seoScoring';

interface AdminCategoriesProps {
  categories: BlogCategoryItem[];
}

export const AdminCategories: React.FC<AdminCategoriesProps> = ({ categories }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setErrorMsg('Category name must be at least 2 characters.');
      return;
    }
    setSaving(true);
    setFeedback('');
    setErrorMsg('');
    try {
      await saveCategory(name, slug, description, editingId);
      setFeedback(editingId ? 'Category updated in Cloud Firestore.' : 'Category created.');
      setEditingId(null);
      setName('');
      setSlug('');
      setDescription('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save category.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: BlogCategoryItem) => {
    if (cat.fromFirestore === false) {
      setErrorMsg(
        'Built-in default categories cannot be deleted until customized, and remain available as fallbacks.'
      );
      setConfirmDeleteId(null);
      return;
    }
    if (confirmDeleteId !== cat.id) {
      setConfirmDeleteId(cat.id);
      return;
    }
    setErrorMsg('');
    setFeedback('');
    try {
      await deleteCategory(cat.id);
      setConfirmDeleteId(null);
      setFeedback(`Category "${cat.name}" deleted.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to delete category.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Blog Categories</h1>
        <p className="text-xs sm:text-sm text-gray-600">
          Organize university articles into SEO-friendly category archives (/blogs/category/slug).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-4"
        >
          <h3 className="text-sm font-bold text-gray-900">
            {editingId ? 'Edit Category' : 'Add New Category'}
          </h3>
          {feedback && (
            <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded p-2">
              {feedback}
            </p>
          )}
          {errorMsg && (
            <div className="text-xs font-medium text-[#d01d21] bg-red-50 border border-red-200 rounded p-2 flex items-start gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Category Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!editingId) setSlug(slugifyText(e.target.value, 60));
              }}
              placeholder="e.g., Online MBA Guides"
              className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Slug</label>
            <input
              type="text"
              disabled={Boolean(editingId)}
              value={slug}
              onChange={(e) => setSlug(slugifyText(e.target.value, 60))}
              placeholder="online-mba-guides"
              className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm disabled:bg-gray-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short archive description for SEO..."
              className="w-full rounded-md border border-gray-300 p-3 text-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={saving}
              className="btn-primary px-5 py-2 rounded-md text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : editingId ? 'Update Category' : 'Add Category'}</span>
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setName('');
                  setSlug('');
                  setDescription('');
                  setErrorMsg('');
                }}
                className="px-4 py-2 rounded-md border border-gray-300 text-xs font-semibold text-gray-700 cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-7 bg-white rounded-xl border border-gray-200 shadow-sm divide-y divide-gray-100">
          {categories.map((cat) => (
            <div key={cat.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-gray-900">{cat.name}</p>
                  {cat.fromFirestore === false && (
                    <span className="px-2 py-0.5 rounded bg-gray-100 text-[10px] font-semibold text-gray-600">
                      Built-in Default
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500">/blogs/category/{cat.slug}</p>
                {cat.description && (
                  <p className="text-xs text-gray-600 mt-1">{cat.description}</p>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  title="Edit category"
                  onClick={() => {
                    setEditingId(cat.id);
                    setName(cat.name);
                    setSlug(cat.slug);
                    setDescription(cat.description || '');
                    setConfirmDeleteId(null);
                    setErrorMsg('');
                  }}
                  className="p-1.5 rounded border border-gray-200 text-gray-600 hover:text-[#d01d21] cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                {cat.fromFirestore !== false && (
                  <button
                    type="button"
                    title={confirmDeleteId === cat.id ? 'Click again to confirm delete' : 'Delete category'}
                    onClick={() => void handleDelete(cat)}
                    className={`rounded border px-2 py-1.5 text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1 ${
                      confirmDeleteId === cat.id
                        ? 'bg-[#d01d21] text-white border-[#d01d21]'
                        : 'border-gray-200 text-gray-500 hover:text-[#d01d21]'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {confirmDeleteId === cat.id && <span>Confirm</span>}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

