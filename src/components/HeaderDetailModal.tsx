import React, { useEffect } from 'react';
import { ArrowLeft, CheckCircle2, ChevronRight, X } from 'lucide-react';
import { HEADER_NAV_SECTIONS, HeaderDetailItem } from '../data/headerNavData';
import { getProgramLandingByCourseCode } from '../data/programLandingData';

interface HeaderDetailModalProps {
  item: HeaderDetailItem | null;
  onClose: () => void;
  onSelectItem: (item: HeaderDetailItem) => void;
  onApply: (courseCode?: string) => void;
  onViewProgramPage?: (slug: string) => void;
}

export const HeaderDetailModal: React.FC<HeaderDetailModalProps> = ({
  item,
  onClose,
  onSelectItem,
  onApply,
  onViewProgramPage,
}) => {
  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  if (!item) return null;

  const parentSection = HEADER_NAV_SECTIONS.find((s) => s.id === item.sectionId);
  const siblingItems = parentSection?.items || [];
  const matchedProgram = getProgramLandingByCourseCode(item.comprehensive.courseCode);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="header-detail-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[88vh] flex flex-col rounded-xl bg-white shadow-2xl border border-gray-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 border-b border-gray-200 px-5 py-4 bg-gray-50">
          <div className="flex items-center gap-2 text-xs font-medium text-gray-500 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 text-gray-600 hover:text-primary cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{parentSection?.label}</span>
            </button>
            <ChevronRight className="w-3.5 h-3.5 shrink-0 text-gray-400" />
            <span className="truncate text-gray-900 font-semibold">{item.title}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail view"
            className="rounded-md p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-200/60 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-12">
          {/* Left sidebar sibling links */}
          <aside className="col-span-12 md:col-span-4 border-b md:border-b-0 md:border-r border-gray-200 bg-gray-50/60 p-4 space-y-1.5">
            <p className="text-xs font-semibold text-gray-500 px-2 pb-1">
              More in {parentSection?.label}
            </p>
            {siblingItems.map((sib) => {
              const active = sib.id === item.id;
              return (
                <button
                  key={sib.id}
                  type="button"
                  onClick={() => onSelectItem(sib)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-xs sm:text-sm transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    active
                      ? 'bg-primary text-white font-medium shadow-xs'
                      : 'text-gray-700 hover:bg-gray-200/70'
                  }`}
                >
                  <span className="line-clamp-2">{sib.title}</span>
                  <ChevronRight
                    className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-white' : 'text-gray-400'}`}
                  />
                </button>
              );
            })}
          </aside>

          {/* Main comprehensive details */}
          <div className="col-span-12 md:col-span-8 p-5 sm:p-7 space-y-6">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-primary">{item.subtitle}</p>
              <h2 id="header-detail-title" className="text-xl sm:text-2xl font-bold text-gray-900">
                {item.title}
              </h2>
            </div>

            {/* Key highlights grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {item.comprehensive.highlights.map((h, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-gray-200 bg-gray-50 p-3 space-y-1"
                >
                  <p className="text-[11px] font-medium text-gray-500">{h.label}</p>
                  <p className="text-xs sm:text-sm font-semibold text-gray-900 tabular-nums">
                    {h.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Overview paragraphs */}
            <div className="space-y-3 text-sm sm:text-base text-gray-700 leading-relaxed">
              {item.comprehensive.overview.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            {/* Key points */}
            <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4 sm:p-5 space-y-3">
              <h3 className="text-sm sm:text-base font-semibold text-gray-900">
                {item.comprehensive.keyPointsTitle}
              </h3>
              <ul className="space-y-2.5">
                {item.comprehensive.keyPoints.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-700">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="border-t border-gray-200 px-5 py-3.5 bg-white flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-gray-600">
            Need guidance from an academic counsellor? Apply now for a free callback.
          </p>
          <div className="flex flex-wrap items-center gap-2 ml-auto">
            {matchedProgram && onViewProgramPage && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewProgramPage(matchedProgram.slug);
                }}
                className="h-9 px-4 rounded-md border border-gray-900 bg-gray-900 text-white text-xs sm:text-sm font-medium hover:bg-gray-800 cursor-pointer whitespace-nowrap"
              >
                View Full Program Page
              </button>
            )}
            {item.brochureUrl && (
              <a
                href={item.brochureUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md border border-primary text-xs sm:text-sm font-medium text-primary hover:bg-primary/5"
              >
                Download PDF
              </a>
            )}
            {item.externalUrl && (
              <a
                href={item.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md border border-gray-300 text-xs sm:text-sm font-medium text-gray-800 hover:bg-gray-50"
              >
                Visit Official Portal
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-md border border-gray-300 text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                const code = item.comprehensive.courseCode || '';
                onClose();
                onApply(code);
              }}
              className="btn-primary h-9 px-5 rounded-md font-medium whitespace-nowrap"
            >
              {item.comprehensive.ctaLabel || 'Apply Now'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
