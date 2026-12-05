import React, { useRef, useState } from 'react';
import { Check, Copy, Link2, Trash2, Upload } from 'lucide-react';
import {
  addMediaUrlEntry,
  deleteMediaItem,
  uploadCmsMediaFile,
} from '../../services/cmsService';
import type { MediaLibraryItem } from '../../types/cms';

interface AdminMediaProps {
  mediaItems: MediaLibraryItem[];
}

export const AdminMedia: React.FC<AdminMediaProps> = ({ mediaItems }) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [urlInput, setUrlInput] = useState('');
  const [titleInput, setTitleInput] = useState('');
  const [altInput, setAltInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});

  const handleFileUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    setError('');
    setBusy(true);
    try {
      for (const file of Array.from(files)) {
        await uploadCmsMediaFile(file, altInput);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    setError('');
    setBusy(true);
    try {
      await addMediaUrlEntry(urlInput, titleInput, altInput);
      setUrlInput('');
      setTitleInput('');
      setAltInput('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add image URL.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteMedia = async (id: string) => {
    setError('');
    try {
      await deleteMediaItem(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete media item.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Media Library</h1>
        <p className="text-xs sm:text-sm text-gray-600">
          Upload featured banners and article images (recommended 1200×628 px, max 5 MB) for reuse
          across blogs.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-[#d01d21]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void handleFileUpload(e.dataTransfer.files);
          }}
          onClick={() => inputRef.current?.click()}
          className="lg:col-span-5 border-2 border-dashed border-gray-300 bg-white rounded-xl p-6 text-center cursor-pointer hover:border-[#d01d21]/60 flex flex-col items-center justify-center"
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              const files = e.target.files;
              void handleFileUpload(files);
              e.currentTarget.value = '';
            }}
          />
          <Upload className="w-7 h-7 text-[#d01d21] mb-2" />
          <p className="text-sm font-bold text-gray-900">
            {busy ? 'Uploading & Optimizing...' : 'Drag & Drop or Click to Upload'}
          </p>
          <p className="text-xs text-gray-500 mt-1">JPG, PNG, WEBP, GIF · Max 5 MB</p>
        </div>

        <form
          onSubmit={handleAddUrl}
          className="lg:col-span-7 bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-3"
        >
          <p className="text-xs font-bold uppercase text-gray-700 flex items-center gap-1.5">
            <Link2 className="w-3.5 h-3.5 text-[#d01d21]" />
            <span>Register External / CDN Image URL</span>
          </p>
          <input
            type="text"
            required
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://example.com/banner.webp"
            className="w-full h-9 rounded-md border border-gray-300 px-3 text-xs"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              placeholder="Image Title"
              className="w-full h-9 rounded-md border border-gray-300 px-3 text-xs"
            />
            <input
              type="text"
              value={altInput}
              onChange={(e) => setAltInput(e.target.value)}
              placeholder="Default Alt Text"
              className="w-full h-9 rounded-md border border-gray-300 px-3 text-xs"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="btn-primary px-5 py-2 rounded-md text-xs font-bold"
          >
            Save to Media Library
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {mediaItems.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm flex flex-col justify-between"
          >
            {brokenIds[item.id] ? (
              <div className="w-full h-40 bg-gray-100 flex items-center justify-center text-xs text-gray-400 px-3 text-center">
                Image preview unavailable
              </div>
            ) : (
              <img
                src={item.url}
                alt={item.altText || item.title}
                onError={() => setBrokenIds((prev) => ({ ...prev, [item.id]: true }))}
                className="w-full h-40 object-cover bg-gray-100"
              />
            )}
            <div className="p-3 space-y-2">
              <p className="text-xs font-bold text-gray-900 truncate">{item.title}</p>
              {item.altText && (
                <p className="text-[11px] text-gray-500 truncate">Alt: {item.altText}</p>
              )}
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(item.url);
                    setCopiedId(item.id);
                    window.setTimeout(() => setCopiedId(null), 2000);
                  }}
                  className="text-[11px] font-semibold text-gray-700 hover:text-[#d01d21] inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedId === item.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy URL</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => void handleDeleteMedia(item.id)}
                  className="text-gray-400 hover:text-[#d01d21] cursor-pointer"
                  aria-label="Delete media item"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
