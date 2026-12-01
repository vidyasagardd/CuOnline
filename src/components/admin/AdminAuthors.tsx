import React, { useState } from 'react';
import { AlertCircle, Pencil, Plus, Trash2, UserCheck } from 'lucide-react';
import { deleteAuthor, saveAuthor } from '../../services/cmsService';
import type { BlogAuthorItem } from '../../types/cms';

interface AdminAuthorsProps {
  authors: BlogAuthorItem[];
}

export const AdminAuthors: React.FC<AdminAuthorsProps> = ({ authors }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [email, setEmail] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setErrorMsg('Author name must be at least 2 characters.');
      return;
    }
    setSaving(true);
    setFeedback('');
    setErrorMsg('');
    try {
      await saveAuthor({ id: editingId, name, role, bio, email, avatarUrl });
      setFeedback(editingId ? 'Author profile updated.' : 'Author added to Cloud Firestore.');
      setEditingId(null);
      setName('');
      setRole('');
      setEmail('');
      setBio('');
      setAvatarUrl('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save author profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (author: BlogAuthorItem) => {
    if (author.fromFirestore === false) {
      setErrorMsg('Built-in default author cannot be deleted until customized.');
      setConfirmDeleteId(null);
      return;
    }
    if (confirmDeleteId !== author.id) {
      setConfirmDeleteId(author.id);
      return;
    }
    setErrorMsg('');
    setFeedback('');
    try {
      await deleteAuthor(author.id);
      setConfirmDeleteId(null);
      setFeedback(`Author "${author.name}" deleted.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to delete author.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Editorial Authors</h1>
        <p className="text-xs sm:text-sm text-gray-600">
          Manage faculty and counsellor author profiles attached to blog posts and structured
          schema.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-3.5"
        >
          <h3 className="text-sm font-bold text-gray-900">
            {editingId ? 'Edit Author Profile' : 'Add Author'}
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
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name *"
            className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm"
          />
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Role / Designation (e.g., Academic Advisor)"
            className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email (optional)"
            className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm"
          />
          <input
            type="text"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="Avatar Image URL (optional)"
            className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm"
          />
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Short author bio..."
            className="w-full rounded-md border border-gray-300 p-3 text-sm"
          />
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={saving}
              className="btn-primary px-5 py-2 rounded-md text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Author'}</span>
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setName('');
                  setRole('');
                  setEmail('');
                  setBio('');
                  setAvatarUrl('');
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
          {authors.map((a) => (
            <div key={a.id} className="p-4 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-[#d01d21]/10 text-[#d01d21] flex items-center justify-center shrink-0">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-gray-900">{a.name}</p>
                    {a.fromFirestore === false && (
                      <span className="px-2 py-0.5 rounded bg-gray-100 text-[10px] font-semibold text-gray-600">
                        Built-in Default
                      </span>
                    )}
                  </div>
                  {a.role && <p className="text-xs font-medium text-[#d01d21]">{a.role}</p>}
                  {a.bio && <p className="text-xs text-gray-600 mt-1">{a.bio}</p>}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  title="Edit author"
                  onClick={() => {
                    setEditingId(a.id);
                    setName(a.name);
                    setRole(a.role || '');
                    setEmail(a.email || '');
                    setBio(a.bio || '');
                    setAvatarUrl(a.avatarUrl || '');
                    setConfirmDeleteId(null);
                    setErrorMsg('');
                  }}
                  className="p-1.5 rounded border border-gray-200 text-gray-600 hover:text-[#d01d21] cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                {a.fromFirestore !== false && (
                  <button
                    type="button"
                    title={confirmDeleteId === a.id ? 'Click again to confirm delete' : 'Delete author'}
                    onClick={() => void handleDelete(a)}
                    className={`rounded border px-2 py-1.5 text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1 ${
                      confirmDeleteId === a.id
                        ? 'bg-[#d01d21] text-white border-[#d01d21]'
                        : 'border-gray-200 text-gray-500 hover:text-[#d01d21]'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {confirmDeleteId === a.id && <span>Confirm</span>}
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

