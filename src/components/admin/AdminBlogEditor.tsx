import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ArrowLeft,
  Bold,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  CloudUpload,
  Code2,
  Eye,
  FileText,
  Folder,
  Heading,
  HelpCircle,
  Highlighter,
  Hourglass,
  Image as ImageIcon,
  Indent,
  Italic,
  Link2,
  List,
  ListOrdered,
  Maximize2,
  Minimize2,
  Outdent,
  PenTool,
  Plus,
  Redo2,
  RemoveFormatting,
  Save,
  Search,
  Sparkles,
  Strikethrough,
  Table2,
  Tag,
  Trash2,
  Underline,
  Undo2,
  Unlink,
  UserPen,
  X,
  Zap,
} from 'lucide-react';
import { ENQUIRY_COURSES } from '../../data/cuolData';
import {
  checkSlugExistsInFirestore,
  saveAuthor,
  saveBlogPostToFirestore,
  saveCategory,
  uploadCmsMediaFile,
} from '../../services/cmsService';
import type {
  BlogAuthorItem,
  BlogCategoryItem,
  BlogFaqItem,
  BlogWorkflowStatus,
  CmsBlogPost,
  MediaLibraryItem,
} from '../../types/cms';
import {
  evaluateSeoAudit,
  isSafeHttpOrRelativeUrl,
  paragraphsToHtml,
  parseCmsBlockAttributes,
  prepareArticleContentWithToc,
  sanitizeBlogHtml,
  slugifyText,
  splitHtmlWithCmsBlocks,
} from '../../utils/seoScoring';
import { ApplyModal } from '../ApplyModal';

interface AdminBlogEditorProps {
  existingPost: CmsBlogPost | null;
  categories: BlogCategoryItem[];
  authors: BlogAuthorItem[];
  mediaItems: MediaLibraryItem[];
  onBack: () => void;
  onSaved: (slug: string, status: BlogWorkflowStatus) => void;
}

const PROGRAM_COURSE_OPTIONS = [
  { label: 'Online MBA', code: '51605bf7-170e-477c-916d-6ab8bd653e80' },
  { label: 'Online BBA', code: 'b9a9d8e7-8ba6-40b3-a496-18b43b1fc385' },
  { label: 'Online BCA', code: '32cf113a-a383-48d3-8f3d-4ac7fd5d22a7' },
  { label: 'Online MCA', code: 'e65ff216-4bd8-460e-a6b9-6d1e8dca9202' },
  { label: 'Online MA', code: '43317054-b882-4c7f-88cd-0c327bb79a13' },
  { label: 'Online BA', code: '75e99af2-d5c8-43c4-9bc5-9b42320b8cce' },
  { label: 'Online M.Sc.', code: '6a4139fd-8f9a-4de7-92f6-acfd2372a81c' },
];

type ToolbarMenuKey = 'File' | 'Edit' | 'View' | 'Insert' | 'Format' | 'Tools' | 'Table';

export const AdminBlogEditor: React.FC<AdminBlogEditorProps> = ({
  existingPost,
  categories,
  authors,
  mediaItems,
  onBack,
  onSaved,
}) => {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const modalFileInputRef = useRef<HTMLInputElement | null>(null);
  const errorBannerRef = useRef<HTMLDivElement | null>(null);
  const faqSectionRef = useRef<HTMLDivElement | null>(null);
  const scheduleInputRef = useRef<HTMLInputElement | null>(null);
  const textColorInputRef = useRef<HTMLInputElement | null>(null);
  const highlightColorInputRef = useRef<HTMLInputElement | null>(null);

  const [title, setTitle] = useState(existingPost?.title || '');
  const [slug, setSlug] = useState(existingPost?.slug || '');
  const [slugTouched, setSlugTouched] = useState(Boolean(existingPost));
  const [slugTaken, setSlugTaken] = useState(false);

  // Selected categories (primary checked item -> `category`, extra checked items synced cleanly with tags)
  const categoryNameSet = useMemo(() => new Set(categories.map((c) => c.name)), [categories]);

  const [selectedCategories, setSelectedCategories] = useState<string[]>(() => {
    if (!existingPost) return [];
    const matchedExtras = (existingPost.tags || []).filter((t) =>
      categories.some((c) => c.name === t)
    );
    const merged = [existingPost.category, ...matchedExtras].filter(Boolean);
    return Array.from(new Set(merged));
  });

  // Separate user-entered tags (excluding category duplicates)
  const [tagsList, setTagsList] = useState<string[]>(() => {
    if (!existingPost?.tags) return [];
    const catNames = new Set(categories.map((c) => c.name));
    if (existingPost.category) catNames.add(existingPost.category);
    return existingPost.tags.filter((t) => t && !catNames.has(t));
  });
  const [tagDraft, setTagDraft] = useState('');

  // Inline Quick-Add Category
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [addingCategory, setAddingCategory] = useState(false);

  // Author selection + inline Quick-Add Author
  const [author, setAuthor] = useState(existingPost?.author || '');
  const [authorId, setAuthorId] = useState(existingPost?.authorId || '');
  const [showAddAuthor, setShowAddAuthor] = useState(false);
  const [newAuthorName, setNewAuthorName] = useState('');
  const [newAuthorRole, setNewAuthorRole] = useState('Academic Counsellor');
  const [addingAuthor, setAddingAuthor] = useState(false);

  const [status, setStatus] = useState<BlogWorkflowStatus>(existingPost?.status || 'draft');
  const [scheduledAt, setScheduledAt] = useState(existingPost?.scheduledAt || '');
  const [excerpt, setExcerpt] = useState(existingPost?.excerpt || '');

  const initialHtml = useMemo(() => {
    if (!existingPost) return '';
    return existingPost.contentHtml?.trim()
      ? existingPost.contentHtml
      : paragraphsToHtml(existingPost.paragraphs);
  }, [existingPost]);

  const [contentHtml, setContentHtml] = useState(initialHtml);
  const [blockFormat, setBlockFormat] = useState('P');
  const [sourceMode, setSourceMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [openMenu, setOpenMenu] = useState<ToolbarMenuKey | null>(null);
  const [showShortcutHelp, setShowShortcutHelp] = useState(false);

  const [featuredImage, setFeaturedImage] = useState(existingPost?.featuredImage || '');
  const [featuredImageAlt, setFeaturedImageAlt] = useState(
    existingPost?.featuredImageAlt || ''
  );
  const [featuredImageTitle, setFeaturedImageTitle] = useState(
    existingPost?.featuredImageTitle || ''
  );
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [featuredImageLoadError, setFeaturedImageLoadError] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showMediaModal, setShowMediaModal] = useState<'featured' | 'inline' | null>(null);
  const [modalBusy, setModalBusy] = useState(false);
  const [modalError, setModalError] = useState('');
  const [modalImageUrl, setModalImageUrl] = useState('');
  const [modalImageAlt, setModalImageAlt] = useState('');

  const [showLinkPrompt, setShowLinkPrompt] = useState(false);
  const [linkUrlInput, setLinkUrlInput] = useState('https://');
  const [linkTextInput, setLinkTextInput] = useState('');
  const [linkError, setLinkError] = useState('');

  // Screenshot 1 Lead Capture Form Modal State
  const [showLeadFormModal, setShowLeadFormModal] = useState(false);
  const [leadFormHeadline, setLeadFormHeadline] = useState('');
  const [leadFormSubtext, setLeadFormSubtext] = useState('');
  const [leadFormButtonText, setLeadFormButtonText] = useState('');

  const [keyTakeawaysText, setKeyTakeawaysText] = useState(
    (existingPost?.keyTakeaways || []).join('\n')
  );
  const [faqs, setFaqs] = useState<BlogFaqItem[]>(existingPost?.faqs || []);
  const [faqDrawerOpen, setFaqDrawerOpen] = useState(
    Boolean((existingPost?.faqs?.length || 0) > 0 || (existingPost?.keyTakeaways?.length || 0) > 0)
  );

  const [recommendedProgram, setRecommendedProgram] = useState(
    existingPost?.recommendedProgram || 'Online MBA'
  );
  const [courseCode, setCourseCode] = useState(
    existingPost?.courseCode || '51605bf7-170e-477c-916d-6ab8bd653e80'
  );
  const [ctaEnabled, setCtaEnabled] = useState(existingPost?.ctaEnabled !== false);
  const [ctaText, setCtaText] = useState(existingPost?.ctaText || 'Apply Now');

  // SEO fields
  const [focusKeyword, setFocusKeyword] = useState(existingPost?.focusKeyword || '');
  const [primaryKeyword, setPrimaryKeyword] = useState(existingPost?.primaryKeyword || '');
  const [metaTitle, setMetaTitle] = useState(existingPost?.metaTitle || '');
  const [metaDescription, setMetaDescription] = useState(existingPost?.metaDescription || '');
  const [canonicalUrl, setCanonicalUrl] = useState(existingPost?.canonicalUrl || '');
  const [robotsMeta, setRobotsMeta] = useState<
    'index, follow' | 'noindex, follow' | 'noindex, nofollow'
  >(existingPost?.robotsMeta || 'index, follow');
  const [ogTitle, setOgTitle] = useState(existingPost?.ogTitle || '');
  const [ogDescription, setOgDescription] = useState(existingPost?.ogDescription || '');
  const [ogImage, setOgImage] = useState(existingPost?.ogImage || '');
  const [showAdvancedSeo, setShowAdvancedSeo] = useState(false);

  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (!sourceMode && editorRef.current && editorRef.current.innerHTML !== contentHtml) {
      editorRef.current.innerHTML = contentHtml;
    }
  }, [sourceMode, existingPost?.id]);

  useEffect(() => {
    setFeaturedImageLoadError(false);
  }, [featuredImage]);

  // Close editor menu dropdown on Escape or outside click
  useEffect(() => {
    if (!openMenu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    const onDocClick = () => setOpenMenu(null);
    window.addEventListener('keydown', onKey);
    document.addEventListener('click', onDocClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onDocClick);
    };
  }, [openMenu]);

  // Live slug uniqueness check for new posts
  useEffect(() => {
    if (existingPost) {
      setSlugTaken(false);
      return;
    }
    const clean = slugifyText(slug, 90);
    if (!clean) {
      setSlugTaken(false);
      return;
    }
    let active = true;
    const t = window.setTimeout(() => {
      checkSlugExistsInFirestore(clean)
        .then((exists) => {
          if (active) setSlugTaken(exists);
        })
        .catch(() => {
          if (active) setSlugTaken(false);
        });
    }, 350);
    return () => {
      active = false;
      window.clearTimeout(t);
    };
  }, [slug, existingPost]);

  const seoAudit = useMemo(
    () =>
      evaluateSeoAudit({
        title,
        slug,
        excerpt,
        contentHtml,
        metaTitle,
        metaDescription,
        focusKeyword,
        featuredImage,
        featuredImageAlt,
        faqs,
        ctaEnabled,
      }),
    [
      title,
      slug,
      excerpt,
      contentHtml,
      metaTitle,
      metaDescription,
      focusKeyword,
      featuredImage,
      featuredImageAlt,
      faqs,
      ctaEnabled,
    ]
  );

  const previewPrepared = useMemo(
    () => prepareArticleContentWithToc(contentHtml),
    [contentHtml]
  );

  const showEditorError = (msg: string) => {
    setErrorMsg(msg);
    setSuccessMsg('');
    window.setTimeout(() => {
      errorBannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 40);
  };

  const syncFromEditable = () => {
    if (editorRef.current) {
      setContentHtml(editorRef.current.innerHTML);
    }
  };

  const captureEditorSelection = () => {
    if (sourceMode || !editorRef.current || typeof window === 'undefined') return;
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const range = sel.getRangeAt(0);
      if (editorRef.current.contains(range.commonAncestorContainer)) {
        savedRangeRef.current = range.cloneRange();
      }
    }
  };

  const restoreEditorSelection = () => {
    if (sourceMode || !editorRef.current || typeof window === 'undefined') return;
    editorRef.current.focus();
    const sel = window.getSelection();
    if (!sel) return;
    if (
      savedRangeRef.current &&
      editorRef.current.contains(savedRangeRef.current.commonAncestorContainer)
    ) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
      return;
    }
    const endRange = document.createRange();
    endRange.selectNodeContents(editorRef.current);
    endRange.collapse(false);
    sel.removeAllRanges();
    sel.addRange(endRange);
    savedRangeRef.current = endRange.cloneRange();
  };

  const execFormat = (command: string, value?: string) => {
    if (sourceMode) return;
    restoreEditorSelection();
    document.execCommand(command, false, value);
    captureEditorSelection();
    syncFromEditable();
  };

  const insertHtmlSnippet = (snippet: string) => {
    if (sourceMode) {
      setContentHtml((prev) => `${prev}\n${snippet}`);
      return;
    }
    restoreEditorSelection();
    const ok = document.execCommand('insertHTML', false, snippet);
    if (!ok && editorRef.current) {
      editorRef.current.innerHTML += snippet;
    }
    captureEditorSelection();
    syncFromEditable();
  };

  const openMediaPickerModal = (target: 'featured' | 'inline') => {
    if (target === 'inline') {
      captureEditorSelection();
    }
    setModalError('');
    setModalImageUrl('');
    setModalImageAlt('');
    setShowMediaModal(target);
  };

  const openLinkPromptBar = () => {
    captureEditorSelection();
    setLinkError('');
    if (!showLinkPrompt && !sourceMode && typeof window !== 'undefined') {
      const sel = window.getSelection();
      const selectedText = sel ? sel.toString().trim() : '';
      if (selectedText) {
        setLinkTextInput(selectedText);
      }
    }
    setShowLinkPrompt((prev) => !prev);
  };

  const handleInsertTable = () => {
    insertHtmlSnippet(
      '<table><thead><tr><th>Program Aspect</th><th>Details</th></tr></thead><tbody><tr><td>Eligibility</td><td>50% in Bachelor&apos;s / 10+2</td></tr><tr><td>Duration</td><td>24 Months (4 Semesters)</td></tr></tbody></table><p></p>'
    );
  };

  const escapeAttr = (v: string) =>
    v
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const handleInsertCtaBlock = () => {
    const safeCourse = escapeAttr(courseCode || '51605bf7-170e-477c-916d-6ab8bd653e80');
    const safeLabel = escapeAttr(ctaText || 'Apply Now');
    const safeProgram = escapeAttr(recommendedProgram || 'Online MBA');
    insertHtmlSnippet(
      `<div data-cms-block="cta" data-course-code="${safeCourse}" data-cta-label="${safeLabel}" contenteditable="false" class="my-5 relative rounded-xl border border-[#dc2626]/30 bg-red-50/70 p-4 pr-20 text-center"><button type="button" data-cms-remove="1" class="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-black/75 hover:bg-[#dc2626] text-white text-[11px] font-semibold cursor-pointer">Remove</button><p><strong>CTA Block: ${safeProgram}</strong> — Renders interactive "${safeLabel}" button on published article.</p></div><p></p>`
    );
  };

  const handleInsertLeadFormBlock = () => {
    captureEditorSelection();
    setLeadFormHeadline('');
    setLeadFormSubtext('');
    setLeadFormButtonText('');
    setShowLeadFormModal(true);
  };

  const handleConfirmInsertLeadForm = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!showLeadFormModal) return;

    const finalHeadline = leadFormHeadline.trim() || 'Get Free Counseling';
    const finalSubtext = leadFormSubtext.trim();
    const finalButton = leadFormButtonText.trim() || 'Apply Now';

    const safeCourse = escapeAttr(courseCode || '51605bf7-170e-477c-916d-6ab8bd653e80');
    const safeHeadline = escapeAttr(finalHeadline);
    const safeSubtext = escapeAttr(finalSubtext);
    const safeButton = escapeAttr(finalButton);

    const subtextHtml = finalSubtext
      ? `<p class="mt-1.5 text-xs sm:text-sm text-[#cbd5e1] leading-relaxed text-center mb-5">${safeSubtext}</p>`
      : '';

    const leadCardHtml = `<div data-cms-block="lead-form" data-course-code="${safeCourse}" data-form-headline="${safeHeadline}" data-form-subtext="${safeSubtext}" data-form-button="${safeButton}" contenteditable="false" class="my-6 relative w-full overflow-hidden rounded-2xl bg-[#0e1b33] px-5 py-6 sm:px-8 sm:py-8 shadow-xl select-none"><button type="button" data-cms-remove="1" class="absolute top-3 right-3 z-20 px-2.5 py-1 rounded-md bg-white/15 hover:bg-[#dc2626] text-white text-[11px] font-semibold cursor-pointer">Remove</button><div aria-hidden="true" class="pointer-events-none absolute -top-12 -right-8 h-40 w-40 rounded-full bg-[#242040]/65">&nbsp;</div><div class="relative z-10"><h3 class="text-xl sm:text-[26px] font-bold text-white tracking-tight text-center m-0">${safeHeadline}</h3>${subtextHtml}<div class="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left"><div class="w-full h-11 rounded-lg bg-[#f8fafc] border border-gray-200 px-3.5 flex items-center text-sm text-gray-500">Your Name *</div><div class="w-full h-11 rounded-lg bg-[#f8fafc] border border-gray-200 px-3.5 flex items-center text-sm text-gray-500">Phone Number *</div><div class="w-full h-11 rounded-lg bg-[#f8fafc] border border-gray-200 px-3.5 flex items-center text-sm text-gray-500">Email Address *</div><div class="w-full h-11 rounded-lg bg-[#f8fafc] border border-gray-200 px-3.5 flex items-center justify-between text-sm text-gray-800"><span>Select Course *</span><span class="text-gray-600 text-xs">▾</span></div></div><div class="mt-3.5 w-full h-12 rounded-lg bg-[#dc2626] text-white font-bold text-sm sm:text-base flex items-center justify-center">${safeButton}</div></div></div>`;

    setShowLeadFormModal(false);

    if (!sourceMode && editorRef.current) {
      const temp = document.createElement('div');
      temp.innerHTML = leadCardHtml;
      const cardEl = temp.firstElementChild;
      const trailingP = document.createElement('p');
      trailingP.innerHTML = '<br>';

      if (cardEl) {
        const range = savedRangeRef.current;
        savedRangeRef.current = null;
        let insertRefNode: Node | null = null;

        if (range && editorRef.current.contains(range.commonAncestorContainer)) {
          let topNode: Node | null = range.commonAncestorContainer;
          while (topNode && topNode.parentNode !== editorRef.current) {
            topNode = topNode.parentNode;
          }
          if (topNode && topNode.parentNode === editorRef.current) {
            insertRefNode = topNode.nextSibling;
          }
        }

        if (insertRefNode) {
          editorRef.current.insertBefore(cardEl, insertRefNode);
          editorRef.current.insertBefore(trailingP, cardEl.nextSibling);
        } else {
          editorRef.current.appendChild(cardEl);
          editorRef.current.appendChild(trailingP);
        }

        editorRef.current.focus();
      }
      syncFromEditable();
    } else {
      insertHtmlSnippet(`${leadCardHtml}<p><br></p>`);
    }
  };

  const handleInsertFaqBlock = () => {
    setFaqDrawerOpen(true);
    setFaqs((prev) => (prev.length === 0 ? [{ question: '', answer: '' }] : prev));
    window.setTimeout(() => {
      faqSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
  };

  const handleUploadFeaturedFile = async (file: File) => {
    setErrorMsg('');
    setUploadingImage(true);
    try {
      const item = await uploadCmsMediaFile(file, featuredImageAlt || title || file.name);
      setFeaturedImage(item.url);
      setFeaturedImageLoadError(false);
      if (!featuredImageAlt) setFeaturedImageAlt(item.altText || title || item.title);
      if (!featuredImageTitle) setFeaturedImageTitle(item.title);
    } catch (err) {
      showEditorError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleModalFileUpload = async (file: File) => {
    setModalError('');
    setModalBusy(true);
    try {
      const altHint = modalImageAlt.trim() || featuredImageAlt || title || file.name;
      const targetMaxBytes = showMediaModal === 'inline' ? 75_000 : 210_000;
      const item = await uploadCmsMediaFile(file, altHint, targetMaxBytes);
      if (showMediaModal === 'featured') {
        setFeaturedImage(item.url);
        setFeaturedImageLoadError(false);
        if (!featuredImageAlt) setFeaturedImageAlt(item.altText || title || item.title);
        if (!featuredImageTitle) setFeaturedImageTitle(item.title);
      } else {
        const safeAlt = escapeAttr(modalImageAlt.trim() || item.altText || item.title);
        insertHtmlSnippet(
          `<p><img src="${escapeAttr(item.url)}" alt="${safeAlt}" class="rounded-lg max-w-full h-auto my-4" /></p><p></p>`
        );
      }
      setShowMediaModal(null);
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setModalBusy(false);
    }
  };

  const handleModalUrlInsert = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUrl = modalImageUrl.trim();
    if (!isSafeHttpOrRelativeUrl(cleanUrl, true)) {
      setModalError('Enter a valid image URL starting with https://, http://, or /.');
      return;
    }
    setModalError('');
    const altVal = modalImageAlt.trim() || title.trim() || 'Blog image';
    if (showMediaModal === 'featured') {
      setFeaturedImage(cleanUrl);
      setFeaturedImageLoadError(false);
      if (!featuredImageAlt && modalImageAlt.trim()) {
        setFeaturedImageAlt(modalImageAlt.trim());
      }
    } else {
      insertHtmlSnippet(
        `<p><img src="${escapeAttr(cleanUrl)}" alt="${escapeAttr(altVal)}" class="rounded-lg max-w-full h-auto my-4" /></p><p></p>`
      );
    }
    setShowMediaModal(null);
  };

  const handleAutoFillSeo = () => {
    const cleanTitle = title.trim();
    const cleanExcerpt = excerpt.trim();
    if (cleanTitle && !metaTitle.trim()) {
      setMetaTitle(cleanTitle.slice(0, 60));
    }
    if (cleanExcerpt && !metaDescription.trim()) {
      setMetaDescription(cleanExcerpt.slice(0, 160));
    } else if (cleanTitle && !metaDescription.trim()) {
      setMetaDescription(
        `Read complete details on ${cleanTitle} including eligibility, fees, syllabus, and career scope at Online Chandigarh University.`.slice(
          0,
          160
        )
      );
    }
    if (!focusKeyword.trim() && cleanTitle) {
      setFocusKeyword(cleanTitle.split(':')[0].split('|')[0].trim().slice(0, 50));
    }
  };

  const toggleCategoryCheck = (catName: string) => {
    setSelectedCategories((prev) =>
      prev.includes(catName) ? prev.filter((c) => c !== catName) : [...prev, catName]
    );
  };

  const handleCreateQuickCategory = async () => {
    const trimmed = newCategoryName.trim();
    if (trimmed.length < 2) return;
    setAddingCategory(true);
    try {
      await saveCategory(trimmed, slugifyText(trimmed, 80), '');
      setSelectedCategories((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
      setNewCategoryName('');
      setShowAddCategory(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to add category.');
    } finally {
      setAddingCategory(false);
    }
  };

  const handleCreateQuickAuthor = async () => {
    const trimmed = newAuthorName.trim();
    if (trimmed.length < 2) return;
    setAddingAuthor(true);
    try {
      const id = await saveAuthor({
        name: trimmed,
        role: newAuthorRole.trim() || 'Academic Counsellor',
        bio: `${trimmed} contributes academic and career guides on Online Chandigarh University.`,
        email: '',
      });
      setAuthor(trimmed);
      setAuthorId(id);
      setNewAuthorName('');
      setShowAddAuthor(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to add author.');
    } finally {
      setAddingAuthor(false);
    }
  };

  const commitTagDraft = (raw: string) => {
    const parts = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    setTagsList((prev) => {
      const next = [...prev];
      for (const p of parts) {
        if (!next.includes(p) && next.length < 12) next.push(p);
      }
      return next;
    });
    setTagDraft('');
  };

  const handleSaveWithStatus = async (targetStatus: BlogWorkflowStatus) => {
    setErrorMsg('');
    setSuccessMsg('');
    const currentHtml = sourceMode
      ? contentHtml
      : editorRef.current?.innerHTML || contentHtml;

    const cleanTitle = title.trim();
    const cleanExcerpt = excerpt.trim();
    const cleanSlug = existingPost ? existingPost.id : slugifyText(slug || cleanTitle, 90);
    const primaryCategory =
      selectedCategories[0] || categories[0]?.name || 'Career Guidance';
    const isDraftSave = targetStatus === 'draft';

    if (cleanTitle.length < 5 || cleanTitle.length > 180) {
      showEditorError('Blog Title (H1) must be between 5 and 180 characters.');
      return;
    }
    if (!isDraftSave && (cleanExcerpt.length < 10 || cleanExcerpt.length > 500)) {
      showEditorError('Short Description / Excerpt must be between 10 and 500 characters.');
      return;
    }
    if (!isDraftSave && selectedCategories.length === 0) {
      showEditorError('Please select at least one category under Categories *.');
      return;
    }
    if (!cleanSlug || !/^[a-zA-Z0-9_-]{1,128}$/.test(cleanSlug)) {
      showEditorError('Please provide a valid lowercase hyphenated URL slug.');
      return;
    }
    if (!existingPost && slugTaken) {
      showEditorError(`Slug "/blogs/${cleanSlug}" already exists. Please customize the URL slug.`);
      return;
    }
    if (targetStatus === 'scheduled' && !scheduledAt) {
      setStatus('scheduled');
      showEditorError('Please pick a Scheduled Date & Time under Publish Settings before scheduling.');
      window.setTimeout(() => {
        scheduleInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        scheduleInputRef.current?.focus();
      }, 60);
      return;
    }
    if (canonicalUrl.trim() && !isSafeHttpOrRelativeUrl(canonicalUrl.trim(), false)) {
      showEditorError('Canonical URL must start with https://, http://, or /.');
      return;
    }
    if (featuredImage.trim() && !isSafeHttpOrRelativeUrl(featuredImage.trim(), true)) {
      showEditorError('Feature Image URL must be a valid https://, http://, /, or uploaded image.');
      return;
    }

    const effectiveExcerpt =
      cleanExcerpt.length >= 10 ? cleanExcerpt : `${cleanTitle} — Draft article.`.slice(0, 500);

    setSaving(true);
    try {
      const matchedCat = categories.find((c) => c.name === primaryCategory);
      const extraCategories = selectedCategories.slice(1).filter((c) => c !== primaryCategory);
      const pendingTag = tagDraft.trim() ? [tagDraft.trim()] : [];
      const mergedTags = Array.from(
        new Set([...tagsList.filter((t) => !categoryNameSet.has(t)), ...extraCategories, ...pendingTag])
      ).slice(0, 15);

      const resolvedAuthor =
        author.trim() || authors[0]?.name || 'Chandigarh University Online';

      const savedSlug = await saveBlogPostToFirestore({
        existingDocId: existingPost?.id || null,
        existsInFirestore: Boolean(existingPost?.fromFirestore),
        title: cleanTitle,
        slug: cleanSlug,
        category: primaryCategory,
        categoryId: matchedCat?.id || slugifyText(primaryCategory),
        categorySlug: matchedCat?.slug || slugifyText(primaryCategory),
        tags: mergedTags,
        status: targetStatus,
        scheduledAt: targetStatus === 'scheduled' ? scheduledAt : undefined,
        date: existingPost?.date,
        author: resolvedAuthor,
        authorId: authorId || authors.find((a) => a.name === resolvedAuthor)?.id || undefined,
        excerpt: effectiveExcerpt,
        featuredImage: featuredImage.trim() || undefined,
        featuredImageAlt: featuredImageAlt.trim() || undefined,
        featuredImageTitle: featuredImageTitle.trim() || undefined,
        contentHtml: sanitizeBlogHtml(currentHtml),
        keyTakeaways: keyTakeawaysText
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
        faqs: faqs.filter((f) => f.question.trim() && f.answer.trim()),
        recommendedProgram,
        courseCode: courseCode.trim() || undefined,
        ctaEnabled,
        ctaText: ctaText.trim() || 'Apply Now',
        metaTitle: metaTitle.trim() || undefined,
        metaDescription: metaDescription.trim() || undefined,
        focusKeyword: focusKeyword.trim() || undefined,
        primaryKeyword: primaryKeyword.trim() || undefined,
        canonicalUrl: canonicalUrl.trim() || undefined,
        robotsMeta,
        ogTitle: ogTitle.trim() || undefined,
        ogDescription: ogDescription.trim() || undefined,
        ogImage: (ogImage || featuredImage).trim() || undefined,
        seoScore: seoAudit.score,
      });

      setStatus(targetStatus);
      setSuccessMsg(
        targetStatus === 'published'
          ? 'Blog published live!'
          : `Blog saved with status: ${targetStatus.replace('_', ' ')}.`
      );
      onSaved(savedSlug, targetStatus);
    } catch (err) {
      showEditorError(err instanceof Error ? err.message : 'Failed to save blog post.');
    } finally {
      setSaving(false);
    }
  };

  const serpTitle = (metaTitle || title || 'Article Title | Online Chandigarh').slice(0, 65);
  const serpDesc = (metaDescription || excerpt || 'Meta description snippet preview...').slice(
    0,
    160
  );
  const serpUrl = `${typeof window !== 'undefined' ? window.location.origin : 'https://onlinecu.in'}/blogs/${slug || 'your-article-slug'}`;

  const metaTitlePct = Math.min(100, Math.round((metaTitle.length / 60) * 100));
  const metaDescPct = Math.min(100, Math.round((metaDescription.length / 250) * 100));

  const statusSummaryLabel = existingPost
    ? `${existingPost.status === 'published' ? 'Published' : existingPost.status === 'pending_review' ? 'Pending Review' : existingPost.status === 'scheduled' ? 'Scheduled' : 'Draft'} · ${seoAudit.wordCount} words`
    : 'Not saved yet';

  return (
    <div className="space-y-5 pb-14">
      {/* Sub-header Action Bar matching Screenshots 1-5 */}
      <div className="sticky top-16 z-10 -mx-4 sm:-mx-6 lg:-mx-7 -mt-4 sm:-mt-6 lg:-mt-6 mb-5 bg-[#f4f6f9]/95 backdrop-blur border-b border-gray-200 px-4 sm:px-6 lg:px-7 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-medium text-[#4b5563] hover:text-[#111827] cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Blogs</span>
          </button>
          <span className="text-xs sm:text-[13px] text-[#9ca3af] font-normal">
            {statusSummaryLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSaveWithStatus('draft')}
            className="px-3.5 py-2 rounded-lg border border-gray-300 bg-white text-xs sm:text-[13px] font-semibold text-gray-800 hover:bg-gray-50 inline-flex items-center gap-2 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.03)] disabled:opacity-50"
          >
            <FileText className="w-4 h-4 text-gray-700" />
            <span>Save Draft</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSaveWithStatus('pending_review')}
            className="px-3.5 py-2 rounded-lg border border-[#f59e0b] bg-white text-xs sm:text-[13px] font-semibold text-[#d97706] hover:bg-amber-50 inline-flex items-center gap-2 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.03)] disabled:opacity-50"
          >
            <Hourglass className="w-4 h-4 text-[#d97706]" />
            <span>Submit for Review</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSaveWithStatus('published')}
            className="px-4 py-2 rounded-lg bg-[#dc2626] hover:bg-[#b91c1c] text-white text-xs sm:text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Publish'}</span>
          </button>
        </div>
      </div>

      <div ref={errorBannerRef}>
        {errorMsg && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs sm:text-sm text-[#dc2626] flex items-center justify-between gap-2">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg('')}
              className="text-red-500 hover:text-red-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        {successMsg && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}
      </div>

      {/* Two-Column CMS Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (Main Editor Cards) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Card 1: Blog Title & Excerpt */}
          <section className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-5">
            <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3.5">
              <Heading className="w-4 h-4 text-[#dc2626] shrink-0" />
              <h2 className="text-[15px] font-bold text-[#111827]">Blog Title &amp; Excerpt</h2>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs sm:text-[13px] font-semibold text-[#111827]">
                  Blog Title (H1) <span className="text-[#dc2626]">*</span>
                </label>
                <span className="text-xs font-medium text-[#d97706]">{title.length}/70</span>
              </div>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  const val = e.target.value;
                  setTitle(val);
                  if (!slugTouched && !existingPost) {
                    setSlug(slugifyText(val, 90));
                  }
                }}
                placeholder="Enter blog title (displays as H1 on page)"
                className="w-full h-11 rounded-lg border border-gray-200 px-3.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#dc2626]"
              />
              <p className="mt-1.5 text-xs text-gray-500">
                This will be rendered as the main <strong className="text-gray-700">H1</strong>{' '}
                heading on the blog page.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs sm:text-[13px] font-semibold text-[#111827]">
                  Short Description / Excerpt <span className="text-[#dc2626]">*</span>
                </label>
                <span className="text-xs font-medium text-[#d97706]">{excerpt.length}/250</span>
              </div>
              <textarea
                rows={3}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="A brief summary shown in blog listing and meta description..."
                className="w-full rounded-lg border border-gray-200 p-3.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#dc2626]"
              />
            </div>
          </section>

          {/* Card 2: Feature Image */}
          <section className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3.5">
              <div className="flex items-center gap-2.5">
                <ImageIcon className="w-4 h-4 text-[#dc2626] shrink-0" />
                <h2 className="text-[15px] font-bold text-[#111827]">Feature Image</h2>
              </div>
              <div className="flex items-center gap-3 text-xs font-medium text-gray-500">
                <button
                  type="button"
                  onClick={() => openMediaPickerModal('featured')}
                  className="hover:text-[#dc2626] cursor-pointer"
                >
                  Media Library
                </button>
                <span className="text-gray-300">·</span>
                <button
                  type="button"
                  onClick={() => setShowUrlInput((v) => !v)}
                  className="hover:text-[#dc2626] cursor-pointer"
                >
                  {showUrlInput ? 'Hide URL' : 'Image URL'}
                </button>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.currentTarget.value = '';
                if (file) void handleUploadFeaturedFile(file);
              }}
            />

            {featuredImage ? (
              <div className="relative rounded-xl overflow-hidden border border-gray-200 bg-gray-100">
                {featuredImageLoadError ? (
                  <div className="w-full h-44 bg-amber-50 flex flex-col items-center justify-center p-4 text-center">
                    <p className="text-xs font-semibold text-amber-900">
                      Unable to preview this image URL
                    </p>
                    <p className="text-[11px] text-amber-700 mt-1 truncate max-w-full">
                      {featuredImage}
                    </p>
                  </div>
                ) : (
                  <img
                    src={featuredImage}
                    alt={featuredImageAlt || title}
                    onError={() => setFeaturedImageLoadError(true)}
                    className="w-full max-h-[260px] object-cover"
                  />
                )}
                <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-lg bg-black/70 text-white px-2.5 py-1 text-xs font-semibold hover:bg-black cursor-pointer"
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFeaturedImage('');
                      setFeaturedImageLoadError(false);
                    }}
                    className="rounded-lg bg-black/70 text-white p-1.5 hover:bg-black cursor-pointer"
                    aria-label="Remove featured image"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files?.[0];
                  if (file) void handleUploadFeaturedFile(file);
                }}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-200 rounded-xl py-9 px-6 text-center cursor-pointer hover:border-[#dc2626]/50 bg-white transition-colors"
              >
                <CloudUpload className="w-10 h-10 text-[#cbd5e1] mx-auto mb-2.5" />
                <p className="text-sm font-medium text-gray-700">
                  {uploadingImage ? (
                    'Uploading & optimizing image...'
                  ) : (
                    <>
                      Drag &amp; drop image or{' '}
                      <span className="text-[#dc2626] font-semibold">browse</span>
                    </>
                  )}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  JPG, WebP · Max 5MB · Recommended 1200×628px
                </p>
              </div>
            )}

            {showUrlInput && (
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Image URL (Optional)
                </label>
                <input
                  type="text"
                  value={featuredImage}
                  onChange={(e) => setFeaturedImage(e.target.value)}
                  placeholder="https://... or /assets/..."
                  className="w-full h-10 rounded-lg border border-gray-200 px-3 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#dc2626]"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs sm:text-[13px] font-semibold text-[#111827] mb-1.5">
                  Image Alt Text <span className="text-[#dc2626]">*</span>
                </label>
                <input
                  type="text"
                  value={featuredImageAlt}
                  onChange={(e) => setFeaturedImageAlt(e.target.value)}
                  placeholder="Describe the image for SEO & accessibility"
                  className="w-full h-10 rounded-lg border border-gray-200 px-3.5 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#dc2626]"
                />
              </div>
              <div>
                <label className="block text-xs sm:text-[13px] font-semibold text-[#111827] mb-1.5">
                  Image Title <span className="text-gray-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={featuredImageTitle}
                  onChange={(e) => setFeaturedImageTitle(e.target.value)}
                  placeholder="Image title attribute"
                  className="w-full h-10 rounded-lg border border-gray-200 px-3.5 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#dc2626]"
                />
              </div>
            </div>
          </section>

          {/* Card 3: Blog Content (TinyMCE-style Shell matching Screenshots 2-4) */}
          <section
            className={`bg-white rounded-xl border border-gray-200 p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-4 ${
              isFullscreen ? 'fixed inset-3 z-50 flex flex-col overflow-hidden shadow-2xl' : ''
            }`}
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3.5">
              <div className="flex items-center gap-2.5">
                <PenTool className="w-4 h-4 text-[#dc2626] shrink-0" />
                <h2 className="text-[15px] font-bold text-[#111827]">Blog Content</h2>
              </div>
              <span className="text-xs font-medium text-gray-400">
                {previewPrepared.toc.length} headings
              </span>
            </div>

            <div className="rounded-xl border border-gray-200 overflow-hidden bg-white flex flex-col flex-1 min-h-0">
              {/* Top Menu Bar: File Edit View Insert Format Tools Table */}
              <div
                className="px-3.5 py-2 border-b border-gray-100 flex flex-wrap items-center gap-1 sm:gap-2 relative text-xs sm:text-[13px] text-gray-700"
                onClick={(e) => e.stopPropagation()}
              >
                {(['File', 'Edit', 'View', 'Insert', 'Format', 'Tools', 'Table'] as ToolbarMenuKey[]).map(
                  (menu) => (
                    <div key={menu} className="relative">
                      <button
                        type="button"
                        onClick={() => setOpenMenu((m) => (m === menu ? null : menu))}
                        className={`px-2 py-1 rounded hover:bg-gray-100 font-medium cursor-pointer ${
                          openMenu === menu ? 'bg-gray-100 text-gray-900' : 'text-gray-700'
                        }`}
                      >
                        {menu}
                      </button>

                      {openMenu === menu && (
                        <div className="absolute left-0 top-full mt-1 w-48 rounded-lg border border-gray-200 bg-white shadow-lg py-1.5 z-30 text-xs">
                          {menu === 'File' && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  syncFromEditable();
                                  setShowPreview(true);
                                  setOpenMenu(null);
                                }}
                                className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer"
                              >
                                Preview Article
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenu(null);
                                  void handleSaveWithStatus('draft');
                                }}
                                className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer"
                              >
                                Save as Draft
                              </button>
                            </>
                          )}
                          {menu === 'Edit' && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  execFormat('undo');
                                  setOpenMenu(null);
                                }}
                                className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer"
                              >
                                Undo
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  execFormat('redo');
                                  setOpenMenu(null);
                                }}
                                className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer"
                              >
                                Redo
                              </button>
                            </>
                          )}
                          {menu === 'View' && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  if (!sourceMode) syncFromEditable();
                                  setSourceMode((s) => !s);
                                  setOpenMenu(null);
                                }}
                                className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer"
                              >
                                {sourceMode ? 'Rich Text Mode' : 'Source Code (</>)'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setIsFullscreen((f) => !f);
                                  setOpenMenu(null);
                                }}
                                className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer"
                              >
                                {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Editor'}
                              </button>
                            </>
                          )}
                          {menu === 'Insert' && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  openLinkPromptBar();
                                  setOpenMenu(null);
                                }}
                                className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer"
                              >
                                Insert Link
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  openMediaPickerModal('inline');
                                  setOpenMenu(null);
                                }}
                                className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer"
                              >
                                Upload / Insert Image
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  handleInsertLeadFormBlock();
                                  setOpenMenu(null);
                                }}
                                className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer"
                              >
                                Supabase Lead Form Block
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  handleInsertCtaBlock();
                                  setOpenMenu(null);
                                }}
                                className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer"
                              >
                                Apply Now Banner CTA
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  handleInsertFaqBlock();
                                  setOpenMenu(null);
                                }}
                                className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer"
                              >
                                FAQ Schema Block
                              </button>
                            </>
                          )}
                          {menu === 'Format' && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  execFormat('formatBlock', 'H2');
                                  setOpenMenu(null);
                                }}
                                className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer font-bold"
                              >
                                Heading 2
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  execFormat('formatBlock', 'H3');
                                  setOpenMenu(null);
                                }}
                                className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer font-semibold"
                              >
                                Heading 3
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  execFormat('removeFormat');
                                  setOpenMenu(null);
                                }}
                                className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer"
                              >
                                Clear Formatting
                              </button>
                            </>
                          )}
                          {menu === 'Tools' && (
                            <button
                              type="button"
                              onClick={() => {
                                setShowAdvancedSeo(true);
                                setOpenMenu(null);
                              }}
                              className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer"
                            >
                              SEO Score Audit ({seoAudit.score}/100)
                            </button>
                          )}
                          {menu === 'Table' && (
                            <button
                              type="button"
                              onClick={() => {
                                handleInsertTable();
                                setOpenMenu(null);
                              }}
                              className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer"
                            >
                              Insert 2×3 Table
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )
                )}
              </div>

              {/* Toolbar Row 1 */}
              <div className="px-3 py-2 border-b border-gray-100 flex flex-wrap items-center gap-1 text-gray-700">
                <button
                  type="button"
                  onClick={() => execFormat('undo')}
                  title="Undo"
                  className="p-1.5 rounded hover:bg-gray-100 cursor-pointer"
                >
                  <Undo2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat('redo')}
                  title="Redo"
                  className="p-1.5 rounded hover:bg-gray-100 cursor-pointer"
                >
                  <Redo2 className="w-4 h-4" />
                </button>

                <select
                  aria-label="Block Format"
                  value={blockFormat}
                  onChange={(e) => {
                    const val = e.target.value;
                    setBlockFormat(val);
                    execFormat('formatBlock', val);
                  }}
                  className="h-8 mx-1.5 rounded-md border border-gray-200 bg-gray-50 px-2.5 text-xs font-medium text-gray-800 focus:outline-none cursor-pointer"
                >
                  <option value="P">Paragraph</option>
                  <option value="H2">Heading 2</option>
                  <option value="H3">Heading 3</option>
                  <option value="H4">Heading 4</option>
                  <option value="BLOCKQUOTE">Blockquote</option>
                </select>

                <button
                  type="button"
                  onClick={() => execFormat('bold')}
                  title="Bold"
                  className="p-1.5 rounded hover:bg-gray-100 cursor-pointer"
                >
                  <Bold className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat('italic')}
                  title="Italic"
                  className="p-1.5 rounded hover:bg-gray-100 cursor-pointer"
                >
                  <Italic className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat('underline')}
                  title="Underline"
                  className="p-1.5 rounded hover:bg-gray-100 cursor-pointer"
                >
                  <Underline className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat('strikeThrough')}
                  title="Strikethrough"
                  className="p-1.5 rounded hover:bg-gray-100 cursor-pointer"
                >
                  <Strikethrough className="w-4 h-4" />
                </button>

                {/* Text Color */}
                <button
                  type="button"
                  onClick={() => textColorInputRef.current?.click()}
                  title="Text Color"
                  className="px-1.5 py-1 rounded hover:bg-gray-100 cursor-pointer inline-flex items-center gap-0.5 text-xs font-bold"
                >
                  <span className="border-b-2 border-[#111827] leading-none px-0.5">A</span>
                  <ChevronDown className="w-3 h-3 text-gray-400" />
                </button>
                <input
                  ref={textColorInputRef}
                  type="color"
                  className="sr-only"
                  defaultValue="#111827"
                  onChange={(e) => execFormat('foreColor', e.target.value)}
                />

                {/* Highlight Color */}
                <button
                  type="button"
                  onClick={() => highlightColorInputRef.current?.click()}
                  title="Highlight Color"
                  className="px-1.5 py-1 rounded hover:bg-gray-100 cursor-pointer inline-flex items-center gap-0.5"
                >
                  <Highlighter className="w-4 h-4" />
                  <ChevronDown className="w-3 h-3 text-gray-400" />
                </button>
                <input
                  ref={highlightColorInputRef}
                  type="color"
                  className="sr-only"
                  defaultValue="#fef08a"
                  onChange={(e) => execFormat('hiliteColor', e.target.value)}
                />

                <span className="w-px h-5 bg-gray-200 mx-1" />

                <button
                  type="button"
                  onClick={() => execFormat('justifyLeft')}
                  title="Align Left"
                  className="p-1.5 rounded hover:bg-gray-100 cursor-pointer"
                >
                  <AlignLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat('justifyCenter')}
                  title="Align Center"
                  className="p-1.5 rounded hover:bg-gray-100 cursor-pointer"
                >
                  <AlignCenter className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat('justifyRight')}
                  title="Align Right"
                  className="p-1.5 rounded hover:bg-gray-100 cursor-pointer"
                >
                  <AlignRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat('justifyFull')}
                  title="Justify"
                  className="p-1.5 rounded hover:bg-gray-100 cursor-pointer"
                >
                  <AlignJustify className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => execFormat('insertUnorderedList')}
                  title="Bullet List"
                  className="p-1.5 rounded hover:bg-gray-100 cursor-pointer inline-flex items-center gap-0.5"
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat('insertOrderedList')}
                  title="Numbered List"
                  className="p-1.5 rounded hover:bg-gray-100 cursor-pointer inline-flex items-center gap-0.5"
                >
                  <ListOrdered className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat('outdent')}
                  title="Decrease Indent"
                  className="p-1.5 rounded hover:bg-gray-100 cursor-pointer"
                >
                  <Outdent className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat('indent')}
                  title="Increase Indent"
                  className="p-1.5 rounded hover:bg-gray-100 cursor-pointer"
                >
                  <Indent className="w-4 h-4" />
                </button>
              </div>

              {/* Toolbar Row 2 */}
              <div className="px-3 py-2 border-b border-gray-100 flex flex-wrap items-center gap-2 text-gray-700">
                <button
                  type="button"
                  onClick={openLinkPromptBar}
                  title="Insert / Edit Link"
                  className="p-1.5 rounded hover:bg-gray-100 cursor-pointer"
                >
                  <Link2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat('unlink')}
                  title="Remove Link"
                  className="p-1.5 rounded hover:bg-gray-100 cursor-pointer"
                >
                  <Unlink className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => openMediaPickerModal('inline')}
                  title="Upload / Insert Image"
                  className="p-1.5 rounded hover:bg-gray-100 cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleInsertTable}
                  title="Insert Table"
                  className="p-1.5 rounded hover:bg-gray-100 cursor-pointer inline-flex items-center gap-0.5"
                >
                  <Table2 className="w-4 h-4" />
                  <ChevronDown className="w-3 h-3 text-gray-400" />
                </button>

                <button
                  type="button"
                  onClick={handleInsertFaqBlock}
                  className="px-2.5 py-1 rounded hover:bg-gray-100 text-xs sm:text-[13px] font-medium text-gray-800 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4 text-gray-700" />
                  <span>FAQ Block</span>
                </button>

                <button
                  type="button"
                  onClick={handleInsertLeadFormBlock}
                  className="px-2.5 py-1 rounded hover:bg-gray-100 text-xs sm:text-[13px] font-medium text-gray-800 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-gray-700" />
                  <span>Lead Form</span>
                </button>
              </div>

              {/* Toolbar Row 3 */}
              <div className="px-3 py-2 border-b border-gray-200 flex items-center gap-2 text-gray-700">
                <button
                  type="button"
                  onClick={() => {
                    if (!sourceMode) syncFromEditable();
                    setSourceMode((s) => !s);
                  }}
                  title="Source Code"
                  className={`p-1.5 rounded cursor-pointer ${
                    sourceMode ? 'bg-gray-900 text-white' : 'hover:bg-gray-100'
                  }`}
                >
                  <Code2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsFullscreen((f) => !f)}
                  title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                  className="p-1.5 rounded hover:bg-gray-100 cursor-pointer"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    syncFromEditable();
                    setShowPreview(true);
                  }}
                  title="Preview"
                  className="p-1.5 rounded hover:bg-gray-100 cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat('removeFormat')}
                  title="Clear Formatting"
                  className="p-1.5 rounded hover:bg-gray-100 cursor-pointer"
                >
                  <RemoveFormatting className="w-4 h-4" />
                </button>
              </div>

              {showLinkPrompt && (
                <div className="border-b border-gray-200 bg-amber-50/70 px-4 py-2.5 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={linkTextInput}
                      onChange={(e) => setLinkTextInput(e.target.value)}
                      placeholder="Anchor text (e.g. Explore Online MBA)"
                      className="h-8 rounded border border-gray-300 px-2.5 text-xs bg-white flex-1 min-w-[160px]"
                    />
                    <input
                      type="text"
                      value={linkUrlInput}
                      onChange={(e) => {
                        setLinkUrlInput(e.target.value);
                        if (linkError) setLinkError('');
                      }}
                      placeholder="https://... or /programs/online-mba"
                      className="h-8 rounded border border-gray-300 px-2.5 text-xs bg-white flex-1 min-w-[200px]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const cleanHref = linkUrlInput.trim();
                        if (!/^https?:\/\/|^\/(?!\/)|^#/i.test(cleanHref)) {
                          setLinkError('Link URL must start with https://, http://, /, or #.');
                          return;
                        }
                        const safeText = escapeAttr(linkTextInput.trim() || cleanHref);
                        const safeHref = escapeAttr(cleanHref);
                        insertHtmlSnippet(
                          `<a href="${safeHref}" target="_blank" rel="noopener noreferrer">${safeText}</a> `
                        );
                        setLinkError('');
                        setShowLinkPrompt(false);
                        setLinkTextInput('');
                        setLinkUrlInput('https://');
                      }}
                      className="px-3 py-1 rounded bg-[#dc2626] text-white text-xs font-semibold cursor-pointer"
                    >
                      Insert Link
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowLinkPrompt(false);
                        setLinkError('');
                      }}
                      className="p-1 text-gray-500 hover:text-gray-800 cursor-pointer"
                      aria-label="Close link bar"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {linkError && <p className="text-[11px] font-medium text-[#dc2626]">{linkError}</p>}
                </div>
              )}

              {sourceMode ? (
                <textarea
                  rows={18}
                  value={contentHtml}
                  onChange={(e) => setContentHtml(e.target.value)}
                  className="w-full p-5 font-mono text-xs text-gray-800 focus:outline-none flex-1 min-h-[380px]"
                  placeholder="<h2>Subheading</h2><p>Write your article content here...</p>"
                />
              ) : (
                <div
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={syncFromEditable}
                  onMouseUp={captureEditorSelection}
                  onKeyUp={captureEditorSelection}
                  onBlur={captureEditorSelection}
                  onClick={(e) => {
                    const target = e.target as HTMLElement | null;
                    const removeBtn = target?.closest('[data-cms-remove="1"]');
                    if (removeBtn) {
                      e.preventDefault();
                      e.stopPropagation();
                      const blockEl = removeBtn.closest('[data-cms-block]');
                      if (blockEl) {
                        blockEl.remove();
                        syncFromEditable();
                      }
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.altKey && e.key === '0') {
                      e.preventDefault();
                      setShowShortcutHelp((s) => !s);
                    }
                  }}
                  className="flex-1 min-h-[380px] max-h-[680px] overflow-y-auto p-5 text-sm sm:text-base text-gray-800 leading-relaxed focus:outline-none [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-5 [&_h2]:mb-2 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:mt-4 [&_h3]:mb-1.5 [&_h4]:text-base [&_h4]:font-bold [&_h4]:mt-3 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-3 [&_blockquote]:border-l-4 [&_blockquote]:border-[#dc2626] [&_blockquote]:pl-4 [&_blockquote]:italic [&_table]:w-full [&_table]:border-collapse [&_table]:my-3 [&_th]:border [&_th]:border-gray-300 [&_th]:bg-gray-100 [&_th]:p-2 [&_td]:border [&_td]:border-gray-300 [&_td]:p-2 [&_a]:text-[#dc2626] [&_a]:underline [&_div[data-cms-block='lead-form']_h3]:!text-white [&_div[data-cms-block='lead-form']_h3]:!text-[24px] [&_div[data-cms-block='lead-form']_h3]:!mt-0 [&_div[data-cms-block='lead-form']_h3]:!mb-0 [&_div[data-cms-block='lead-form']_p]:!text-[#cbd5e1] [&_div[data-cms-block='lead-form']_p]:!text-center [&_div[data-cms-block='lead-form']_p]:!mb-5"
                />
              )}

              {/* Bottom Status Bar matching Screenshot 4 */}
              <div className="border-t border-gray-200 px-3.5 py-2 bg-white flex items-center justify-between text-[11px] sm:text-xs text-gray-500">
                <span className="w-16" />
                <button
                  type="button"
                  onClick={() => setShowShortcutHelp((s) => !s)}
                  className="text-gray-500 hover:text-gray-800 cursor-pointer"
                >
                  Press Alt+0 for help
                </button>
                <span className="font-medium text-gray-500 tabular-nums">
                  {seoAudit.wordCount} {seoAudit.wordCount === 1 ? 'word' : 'words'}
                </span>
              </div>

              {showShortcutHelp && (
                <div className="border-t border-gray-100 bg-gray-50 px-4 py-2 text-[11px] text-gray-600 flex flex-wrap gap-x-5 gap-y-1">
                  <span>
                    <strong>Ctrl/Cmd + B</strong> Bold
                  </span>
                  <span>
                    <strong>Ctrl/Cmd + I</strong> Italic
                  </span>
                  <span>
                    <strong>Ctrl/Cmd + Z</strong> Undo
                  </span>
                  <span>
                    <strong>Alt + 0</strong> Toggle Shortcut Help
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* Expandable FAQ Block & Key Takeaways Card (auto-opens via "? FAQ Block") */}
          <section
            ref={faqSectionRef}
            className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
          >
            <button
              type="button"
              onClick={() => setFaqDrawerOpen((o) => !o)}
              className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <HelpCircle className="w-4 h-4 text-[#dc2626] shrink-0" />
                <div>
                  <h3 className="text-[15px] font-bold text-[#111827]">
                    FAQ Schema &amp; Key Takeaways
                  </h3>
                  <p className="text-xs text-gray-500">
                    {faqs.length} FAQ item{faqs.length === 1 ? '' : 's'} · Auto-generates FAQPage
                    JSON-LD rich snippets
                  </p>
                </div>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-gray-500 transition-transform ${
                  faqDrawerOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {faqDrawerOpen && (
              <div className="mt-5 pt-4 border-t border-gray-100 space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                    Key Takeaways (1 bullet per line)
                  </label>
                  <textarea
                    rows={3}
                    value={keyTakeawaysText}
                    onChange={(e) => setKeyTakeawaysText(e.target.value)}
                    placeholder={
                      'UGC-DEB entitled degree valid for govt & private jobs\n100% online flexible live + recorded classes'
                    }
                    className="w-full rounded-lg border border-gray-200 p-3 text-sm focus:outline-none focus:border-[#dc2626]"
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-800">
                      Frequently Asked Questions
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setFaqs((prev) => [...prev, { question: '', answer: '' }])
                      }
                      className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-800 hover:bg-gray-50 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add FAQ</span>
                    </button>
                  </div>

                  {faqs.map((faq, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-gray-200 bg-gray-50 p-3 space-y-2 relative"
                    >
                      <button
                        type="button"
                        onClick={() => setFaqs((prev) => prev.filter((_, i) => i !== idx))}
                        className="absolute top-2.5 right-2.5 text-gray-400 hover:text-[#dc2626] cursor-pointer"
                        aria-label="Remove FAQ"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <input
                        type="text"
                        value={faq.question}
                        onChange={(e) =>
                          setFaqs((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, question: e.target.value } : item
                            )
                          )
                        }
                        placeholder={`FAQ Question #${idx + 1}`}
                        className="w-full h-9 rounded-lg border border-gray-200 bg-white px-3 pr-8 text-xs font-semibold focus:outline-none focus:border-[#dc2626]"
                      />
                      <textarea
                        rows={2}
                        value={faq.answer}
                        onChange={(e) =>
                          setFaqs((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, answer: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Concise, helpful answer..."
                        className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs focus:outline-none focus:border-[#dc2626]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* RIGHT SIDEBAR (Screenshots 1-5 Exact Cards + Action Stack) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Card 1: SEO & Meta */}
          <section className="bg-white rounded-xl border border-gray-200 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-3.5">
              <div className="flex items-center gap-2.5">
                <Search className="w-4 h-4 text-[#dc2626] shrink-0" />
                <h3 className="text-[15px] font-bold text-[#111827]">SEO &amp; Meta</h3>
              </div>
              <button
                type="button"
                onClick={handleAutoFillSeo}
                className="text-[11px] font-semibold text-[#dc2626] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                <span>Auto-fill</span>
              </button>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs sm:text-[13px] font-semibold text-[#111827]">
                  Meta Title <span className="text-[#dc2626]">*</span>
                </label>
                <span className="text-xs font-medium text-[#d97706]">{metaTitle.length}/60</span>
              </div>
              <input
                type="text"
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
                placeholder="SEO title (60 chars ideal)"
                className="w-full h-10 rounded-lg border border-gray-200 px-3.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#dc2626]"
              />
              <div className="mt-2 h-1 w-full rounded-full bg-gray-100 overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    metaTitle.length === 0
                      ? 'bg-gray-200'
                      : metaTitle.length <= 60
                        ? 'bg-emerald-500'
                        : 'bg-[#dc2626]'
                  }`}
                  style={{ width: `${metaTitlePct}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-gray-500">
                60 characters ideal for Google display.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs sm:text-[13px] font-semibold text-[#111827]">
                  Meta Description <span className="text-[#dc2626]">*</span>
                </label>
                <span className="text-xs font-medium text-[#d97706]">
                  {metaDescription.length}/250
                </span>
              </div>
              <textarea
                rows={3}
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                placeholder="200–250 chars. Used in search results & blog listing."
                className="w-full rounded-lg border border-gray-200 p-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#dc2626]"
              />
              <div className="mt-1.5 h-1 w-full rounded-full bg-gray-100 overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    metaDescription.length === 0
                      ? 'bg-gray-200'
                      : metaDescription.length <= 250
                        ? 'bg-emerald-500'
                        : 'bg-[#dc2626]'
                  }`}
                  style={{ width: `${metaDescPct}%` }}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-[13px] font-semibold text-[#111827] mb-1.5">
                Focus Keyword <span className="text-[#dc2626]">*</span>
              </label>
              <input
                type="text"
                value={focusKeyword}
                onChange={(e) => setFocusKeyword(e.target.value)}
                placeholder="e.g. online MBA course 2025"
                className="w-full h-10 rounded-lg border border-gray-200 px-3.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#dc2626]"
              />
            </div>

            <div>
              <label className="block text-xs sm:text-[13px] font-semibold text-[#111827] mb-1.5">
                Primary Keyword <span className="text-gray-500 font-normal">(SEO Analytics)</span>
              </label>
              <input
                type="text"
                value={primaryKeyword}
                onChange={(e) => setPrimaryKeyword(e.target.value)}
                placeholder="Primary target keyword"
                className="w-full h-10 rounded-lg border border-gray-200 px-3.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#dc2626]"
              />
            </div>

            {/* Compact Collapsible SERP / Robots / OG Drawer */}
            <div className="pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setShowAdvancedSeo((s) => !s)}
                className="w-full flex items-center justify-between text-xs font-semibold text-gray-600 hover:text-gray-900 cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#dc2626]" />
                  <span>SERP Preview &amp; Advanced SEO ({seoAudit.score}/100)</span>
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    showAdvancedSeo ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showAdvancedSeo && (
                <div className="mt-3 space-y-3">
                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                      Google SERP Preview
                    </p>
                    <p className="text-[11px] text-emerald-700 truncate">{serpUrl}</p>
                    <p className="text-sm font-semibold text-[#1a0dab] leading-snug line-clamp-1">
                      {serpTitle}
                    </p>
                    <p className="text-xs text-gray-600 leading-snug line-clamp-2">{serpDesc}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                        Robots Meta
                      </label>
                      <select
                        value={robotsMeta}
                        onChange={(e) =>
                          setRobotsMeta(
                            e.target.value as
                              | 'index, follow'
                              | 'noindex, follow'
                              | 'noindex, nofollow'
                          )
                        }
                        className="w-full h-8 rounded-lg border border-gray-200 px-2 text-[11px] bg-white"
                      >
                        <option value="index, follow">index, follow</option>
                        <option value="noindex, follow">noindex, follow</option>
                        <option value="noindex, nofollow">noindex, nofollow</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                        Canonical Override
                      </label>
                      <input
                        type="text"
                        value={canonicalUrl}
                        onChange={(e) => setCanonicalUrl(e.target.value)}
                        placeholder="Auto-generated"
                        className="w-full h-8 rounded-lg border border-gray-200 px-2 text-[11px]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    {seoAudit.checks.map((chk) => (
                      <div
                        key={chk.id}
                        className="flex items-start gap-2 text-[11px] leading-snug text-gray-700"
                      >
                        <span
                          className={`mt-1 inline-block w-2 h-2 rounded-full shrink-0 ${
                            chk.passed ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                        />
                        <span>
                          <strong>{chk.label}:</strong> {chk.hint}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2 pt-2 border-t border-gray-100">
                    <input
                      type="text"
                      value={ogTitle}
                      onChange={(e) => setOgTitle(e.target.value)}
                      placeholder="OG Title (optional)"
                      className="w-full h-8 rounded-lg border border-gray-200 px-2.5 text-xs"
                    />
                    <input
                      type="text"
                      value={ogDescription}
                      onChange={(e) => setOgDescription(e.target.value)}
                      placeholder="OG Description (optional)"
                      className="w-full h-8 rounded-lg border border-gray-200 px-2.5 text-xs"
                    />
                    <input
                      type="text"
                      value={ogImage}
                      onChange={(e) => setOgImage(e.target.value)}
                      placeholder="OG Image URL (defaults to Feature Image)"
                      className="w-full h-8 rounded-lg border border-gray-200 px-2.5 text-xs"
                    />
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Card 2: URL Slug */}
          <section className="bg-white rounded-xl border border-gray-200 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
            <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3.5">
              <Link2 className="w-4 h-4 text-[#dc2626] shrink-0" />
              <h3 className="text-[15px] font-bold text-[#111827]">URL Slug</h3>
            </div>

            <div>
              <label className="block text-xs sm:text-[13px] font-semibold text-[#111827] mb-1.5">
                Slug
              </label>
              <div className="flex items-center rounded-lg border border-gray-200 overflow-hidden bg-white">
                <span className="px-3 text-xs font-medium bg-gray-50 text-gray-500 h-10 flex items-center border-r border-gray-200 shrink-0">
                  /blogs/
                </span>
                <input
                  type="text"
                  disabled={Boolean(existingPost)}
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(slugifyText(e.target.value, 90));
                  }}
                  placeholder="auto-generated-from-title"
                  className="w-full h-10 px-3 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none disabled:bg-gray-50"
                />
              </div>
              {slugTaken && !existingPost ? (
                <p className="text-xs text-[#dc2626] mt-1.5">
                  This slug already exists. Choose a unique slug.
                </p>
              ) : (
                <p className="text-xs text-gray-500 mt-1.5">
                  Lowercase, hyphens only. Auto-generated from title.
                </p>
              )}
            </div>
          </section>

          {/* Card 3: Publish Settings */}
          <section className="bg-white rounded-xl border border-gray-200 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-4">
            <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3.5">
              <Calendar className="w-4 h-4 text-[#dc2626] shrink-0" />
              <h3 className="text-[15px] font-bold text-[#111827]">Publish Settings</h3>
            </div>

            <div>
              <label className="block text-xs sm:text-[13px] font-semibold text-[#111827] mb-2">
                Publish Status
              </label>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { value: 'draft', label: 'Draft' },
                    { value: 'pending_review', label: 'Pending' },
                    { value: 'published', label: 'Published' },
                    { value: 'scheduled', label: 'Scheduled' },
                  ] as const
                ).map((opt) => {
                  const active = status === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setStatus(opt.value)}
                      className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-gray-100 border-gray-400 text-gray-900'
                          : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {status === 'scheduled' && (
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Scheduled Date &amp; Time
                </label>
                <input
                  ref={scheduleInputRef}
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="w-full h-10 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:border-[#dc2626]"
                />
              </div>
            )}

            {/* Program & Supabase Lead Form Course Link */}
            <div className="pt-2 border-t border-gray-100 space-y-2.5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Apply Now Program (Lead Form Target)
                </label>
                <select
                  value={courseCode}
                  onChange={(e) => {
                    const code = e.target.value;
                    setCourseCode(code);
                    const found = PROGRAM_COURSE_OPTIONS.find((p) => p.code === code);
                    if (found) setRecommendedProgram(found.label);
                  }}
                  className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs bg-white focus:outline-none focus:border-[#dc2626]"
                >
                  {PROGRAM_COURSE_OPTIONS.map((p) => (
                    <option key={p.code} value={p.code}>
                      {p.label} ({ENQUIRY_COURSES[p.code] || p.label})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ctaEnabled}
                    onChange={(e) => setCtaEnabled(e.target.checked)}
                    className="accent-[#dc2626]"
                  />
                  <span>Show Program Banner</span>
                </label>
                <input
                  type="text"
                  value={ctaText}
                  onChange={(e) => setCtaText(e.target.value)}
                  placeholder="Apply Now"
                  className="w-28 h-8 rounded-lg border border-gray-200 px-2.5 text-xs"
                />
              </div>
            </div>
          </section>

          {/* Card 4: Categories * */}
          <section className="bg-white rounded-xl border border-gray-200 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3.5">
            <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3.5">
              <Folder className="w-4 h-4 text-[#dc2626] shrink-0" />
              <h3 className="text-[15px] font-bold text-[#111827]">
                Categories <span className="text-[#dc2626]">*</span>
              </h3>
            </div>

            <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-0.5">
              {categories.map((cat) => {
                const checked = selectedCategories.includes(cat.name);
                return (
                  <label
                    key={cat.id}
                    className={`w-full rounded-lg border px-3.5 py-2.5 flex items-center gap-3 cursor-pointer transition-colors ${
                      checked
                        ? 'border-[#dc2626]/50 bg-red-50/30'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCategoryCheck(cat.name)}
                      className="h-4 w-4 rounded border-gray-300 accent-[#dc2626] cursor-pointer"
                    />
                    <span className="text-sm font-medium text-[#111827]">{cat.name}</span>
                  </label>
                );
              })}
            </div>

            {showAddCategory ? (
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="New category name"
                  className="flex-1 h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:border-[#dc2626]"
                />
                <button
                  type="button"
                  disabled={addingCategory}
                  onClick={() => void handleCreateQuickCategory()}
                  className="px-3 h-9 rounded-lg bg-[#dc2626] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {addingCategory ? '...' : 'Add'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddCategory(false)}
                  className="p-1.5 text-gray-400 hover:text-gray-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowAddCategory(true)}
                className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-medium text-[#dc2626] hover:underline cursor-pointer pt-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add new category</span>
              </button>
            )}
          </section>

          {/* Card 5: Tags (Optional) */}
          <section className="bg-white rounded-xl border border-gray-200 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
            <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3.5">
              <Tag className="w-4 h-4 text-[#dc2626] shrink-0" />
              <h3 className="text-[15px] font-bold text-[#111827]">
                Tags <span className="text-gray-400 font-normal">(Optional)</span>
              </h3>
            </div>

            {tagsList.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {tagsList.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-md bg-gray-100 border border-gray-200 px-2.5 py-1 text-xs font-medium text-gray-800"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => setTagsList((prev) => prev.filter((t) => t !== tag))}
                      className="text-gray-400 hover:text-[#dc2626] cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <input
              type="text"
              value={tagDraft}
              onChange={(e) => {
                const val = e.target.value;
                if (val.includes(',')) {
                  commitTagDraft(val);
                } else {
                  setTagDraft(val);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ',') {
                  e.preventDefault();
                  commitTagDraft(tagDraft);
                }
              }}
              placeholder="Type tag and press Enter"
              className="w-full h-10 rounded-lg border border-gray-200 px-3.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#dc2626]"
            />
            <p className="text-xs text-gray-500">Press Enter or comma after each tag.</p>
          </section>

          {/* Card 6: Author */}
          <section className="bg-white rounded-xl border border-gray-200 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3.5">
            <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3.5">
              <UserPen className="w-4 h-4 text-[#dc2626] shrink-0" />
              <h3 className="text-[15px] font-bold text-[#111827]">Author</h3>
            </div>

            <div>
              <label className="block text-xs sm:text-[13px] font-semibold text-[#111827] mb-1.5">
                Select Author
              </label>
              <select
                value={author}
                onChange={(e) => {
                  const selected = authors.find((a) => a.name === e.target.value);
                  setAuthor(e.target.value);
                  setAuthorId(selected?.id || '');
                }}
                className="w-full h-10 rounded-lg border border-gray-200 px-3 text-sm text-gray-800 bg-white focus:outline-none focus:border-[#dc2626]"
              >
                <option value="">— Select Author —</option>
                {authors.map((a) => (
                  <option key={a.id} value={a.name}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            {showAddAuthor ? (
              <div className="space-y-2 pt-1">
                <input
                  type="text"
                  value={newAuthorName}
                  onChange={(e) => setNewAuthorName(e.target.value)}
                  placeholder="Author full name"
                  className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:border-[#dc2626]"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newAuthorRole}
                    onChange={(e) => setNewAuthorRole(e.target.value)}
                    placeholder="Role (e.g. Admissions Editor)"
                    className="flex-1 h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:border-[#dc2626]"
                  />
                  <button
                    type="button"
                    disabled={addingAuthor}
                    onClick={() => void handleCreateQuickAuthor()}
                    className="px-3 h-9 rounded-lg bg-[#dc2626] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    {addingAuthor ? '...' : 'Add'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddAuthor(false)}
                    className="p-1.5 text-gray-400 hover:text-gray-700 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowAddAuthor(true)}
                className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-medium text-[#dc2626] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add new author</span>
              </button>
            )}
          </section>

          {/* Card 7: Table of Contents */}
          <section className="bg-white rounded-xl border border-gray-200 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
            <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3.5">
              <ListOrdered className="w-4 h-4 text-[#dc2626] shrink-0" />
              <h3 className="text-[15px] font-bold text-[#111827]">Table of Contents</h3>
            </div>

            {previewPrepared.toc.length === 0 ? (
              <p className="text-xs sm:text-[13px] text-gray-400 leading-relaxed">
                TOC will auto-generate from H2/H3/H4 headings in content.
              </p>
            ) : (
              <ul className="space-y-1.5 text-xs text-gray-700">
                {previewPrepared.toc.map((h) => (
                  <li
                    key={h.id}
                    style={{ paddingLeft: `${(h.level - 2) * 12}px` }}
                    className="truncate"
                  >
                    • {h.text}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Stacked Action Buttons matching Screenshot 5 */}
          <div className="space-y-3 pt-1">
            {errorMsg && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-[#dc2626]">
                {errorMsg}
              </div>
            )}
            {successMsg && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800">
                {successMsg}
              </div>
            )}

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveWithStatus('published')}
              className="w-full h-11 rounded-xl bg-[#dc2626] hover:bg-[#b91c1c] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors disabled:opacity-50"
            >
              <Zap className="w-4 h-4 fill-current" />
              <span>{saving ? 'Publishing...' : 'Publish Now'}</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveWithStatus('scheduled')}
              className="w-full h-11 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-800 text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] cursor-pointer transition-colors disabled:opacity-50"
            >
              <Clock className="w-4 h-4 text-gray-800" />
              <span>Schedule Post</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveWithStatus('draft')}
              className="w-full h-11 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-800 text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] cursor-pointer transition-colors disabled:opacity-50"
            >
              <FileText className="w-4 h-4 text-gray-800" />
              <span>Save as Draft</span>
            </button>
          </div>
        </div>
      </div>

      {/* Media Library Picker & Direct Upload Modal */}
      {showMediaModal && (
        <div
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
          onClick={() => setShowMediaModal(null)}
        >
          <div
            className="bg-white rounded-xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-900">
                {showMediaModal === 'featured'
                  ? 'Upload or Select Feature Image'
                  : 'Upload or Insert Image into Content'}
              </h3>
              <button
                type="button"
                onClick={() => setShowMediaModal(null)}
                className="p-1 text-gray-500 hover:text-gray-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-5">
              {modalError && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-[#dc2626]">
                  {modalError}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const file = e.dataTransfer.files?.[0];
                    if (file) void handleModalFileUpload(file);
                  }}
                  onClick={() => modalFileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center cursor-pointer hover:border-[#dc2626]/60 bg-gray-50/70 flex flex-col items-center justify-center"
                >
                  <input
                    ref={modalFileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.currentTarget.value = '';
                      if (file) void handleModalFileUpload(file);
                    }}
                  />
                  <CloudUpload className="w-7 h-7 text-[#dc2626] mb-1.5" />
                  <p className="text-xs font-bold text-gray-900">
                    {modalBusy ? 'Uploading & Optimizing...' : 'Upload Image File'}
                  </p>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    Drag &amp; drop or browse (JPG, PNG, WEBP, GIF · Max 5 MB)
                  </p>
                </div>

                <form
                  onSubmit={handleModalUrlInsert}
                  className="rounded-xl border border-gray-200 p-4 space-y-2.5 bg-white"
                >
                  <p className="text-xs font-bold text-gray-900">Or Paste Image URL</p>
                  <input
                    type="text"
                    value={modalImageUrl}
                    onChange={(e) => setModalImageUrl(e.target.value)}
                    placeholder="https://... or /assets/..."
                    className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:border-[#dc2626]"
                  />
                  <input
                    type="text"
                    value={modalImageAlt}
                    onChange={(e) => setModalImageAlt(e.target.value)}
                    placeholder="Image Alt Text (SEO)"
                    className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:border-[#dc2626]"
                  />
                  <button
                    type="submit"
                    disabled={modalBusy}
                    className="w-full h-8 rounded-lg bg-[#dc2626] hover:bg-[#b91c1c] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    {showMediaModal === 'featured' ? 'Use Image URL' : 'Insert Image URL'}
                  </button>
                </form>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
                  Media Library ({mediaItems.length})
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {mediaItems.length === 0 ? (
                    <p className="col-span-full text-xs text-gray-500 py-6 text-center bg-gray-50 rounded-lg border border-dashed border-gray-200">
                      No saved images yet. Upload an image above to add it to your library.
                    </p>
                  ) : (
                    mediaItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          if (showMediaModal === 'featured') {
                            setFeaturedImage(item.url);
                            setFeaturedImageLoadError(false);
                            if (item.altText) setFeaturedImageAlt(item.altText);
                            setFeaturedImageTitle(item.title);
                          } else {
                            const safeAlt = escapeAttr(
                              modalImageAlt.trim() || item.altText || item.title
                            );
                            insertHtmlSnippet(
                              `<p><img src="${escapeAttr(item.url)}" alt="${safeAlt}" class="rounded-lg max-w-full h-auto my-4" /></p><p></p>`
                            );
                          }
                          setShowMediaModal(null);
                        }}
                        className="group text-left rounded-lg border border-gray-200 overflow-hidden hover:border-[#dc2626] cursor-pointer"
                      >
                        <img
                          src={item.url}
                          alt={item.altText || item.title}
                          className="w-full h-28 object-cover bg-gray-100"
                        />
                        <div className="p-2">
                          <p className="text-xs font-semibold text-gray-800 truncate">
                            {item.title}
                          </p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Live Article Preview Modal */}
      {showPreview && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setShowPreview(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[88vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-3.5 flex items-center justify-between z-10">
              <span className="text-xs font-bold uppercase tracking-wider text-[#dc2626]">
                Live Editorial Preview ({status})
              </span>
              <button
                type="button"
                onClick={() => setShowPreview(false)}
                className="p-1.5 rounded hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 sm:p-8 space-y-6">
              <p className="text-xs font-bold uppercase text-[#dc2626]">
                {selectedCategories[0] || 'General'}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                {title || 'Untitled Article'}
              </h1>
              <p className="text-sm text-gray-500">
                By {author || 'Chandigarh University Online'} · {seoAudit.readTime}
              </p>
              {featuredImage && (
                <img
                  src={featuredImage}
                  alt={featuredImageAlt || title}
                  className="w-full max-h-[340px] object-cover rounded-xl"
                />
              )}
              {previewPrepared.toc.length > 0 && (
                <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                  <p className="text-xs font-bold uppercase text-gray-700 mb-2">
                    Table of Contents
                  </p>
                  <ul className="space-y-1 text-xs text-gray-700">
                    {previewPrepared.toc.map((h) => (
                      <li key={h.id} style={{ paddingLeft: `${(h.level - 2) * 14}px` }}>
                        • {h.text}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="space-y-4">
                {splitHtmlWithCmsBlocks(previewPrepared.html).map((segment, idx) => {
                  const parsed = parseCmsBlockAttributes(segment);
                  if (parsed.blockType === 'lead-form') {
                    return (
                      <div key={idx} className="my-5">
                        <ApplyModal
                          variant="inline"
                          open={true}
                          defaultCourseCode={parsed.courseCode || courseCode}
                          heading={parsed.formHeadline || 'Get Free Counseling'}
                          subheading={parsed.formSubtext || undefined}
                          submitLabel={parsed.formButton || 'Apply Now'}
                          sourceContext={{
                            sourceType: 'blog',
                            sourcePage: `/blogs/${slug || 'preview'}`,
                            sourceBlogTitle: title || 'Preview Blog',
                            sourceBlogSlug: slug || 'preview',
                            formName: 'CMS Preview Lead Capture Form',
                          }}
                        />
                      </div>
                    );
                  }
                  return (
                    <div
                      key={idx}
                      className="text-sm sm:text-base text-gray-800 leading-relaxed space-y-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-5 [&_h3]:text-lg [&_h3]:font-bold [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_blockquote]:border-l-4 [&_blockquote]:border-[#dc2626] [&_blockquote]:pl-4"
                      dangerouslySetInnerHTML={{ __html: segment }}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Insert Lead Capture Form Modal matching Screenshot 1 */}
      {showLeadFormModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setShowLeadFormModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="insert-lead-form-title"
            className="w-full max-w-[540px] rounded-2xl bg-white shadow-2xl border border-gray-200 p-6 sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h3
                id="insert-lead-form-title"
                className="text-lg sm:text-[20px] font-bold text-[#0f172a]"
              >
                Insert Lead Capture Form
              </h3>
              <button
                type="button"
                onClick={() => setShowLeadFormModal(false)}
                aria-label="Close modal"
                className="p-1 text-gray-600 hover:text-gray-900 cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmInsertLeadForm} className="space-y-4">
              <div>
                <label
                  htmlFor="cms-lead-form-headline"
                  className="block text-xs sm:text-[13px] font-medium text-[#475569] mb-1.5"
                >
                  Form Headline
                </label>
                <input
                  id="cms-lead-form-headline"
                  type="text"
                  autoFocus
                  value={leadFormHeadline}
                  onChange={(e) => setLeadFormHeadline(e.target.value)}
                  placeholder="Get Free Counseling"
                  className="w-full h-11 rounded-lg border border-gray-200 px-3.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#0066e6] focus:ring-2 focus:ring-[#0066e6]/25"
                />
              </div>

              <div>
                <label
                  htmlFor="cms-lead-form-subtext"
                  className="block text-xs sm:text-[13px] font-medium text-[#475569] mb-1.5"
                >
                  Subtext (Optional)
                </label>
                <input
                  id="cms-lead-form-subtext"
                  type="text"
                  value={leadFormSubtext}
                  onChange={(e) => setLeadFormSubtext(e.target.value)}
                  placeholder="Fill the form and our team will call you back"
                  className="w-full h-11 rounded-lg border border-gray-200 px-3.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#0066e6] focus:ring-2 focus:ring-[#0066e6]/25"
                />
              </div>

              <div>
                <label
                  htmlFor="cms-lead-form-button"
                  className="block text-xs sm:text-[13px] font-medium text-[#475569] mb-1.5"
                >
                  Button Text
                </label>
                <input
                  id="cms-lead-form-button"
                  type="text"
                  value={leadFormButtonText}
                  onChange={(e) => setLeadFormButtonText(e.target.value)}
                  placeholder="Apply Now"
                  className="w-full h-11 rounded-lg border border-gray-200 px-3.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#0066e6] focus:ring-2 focus:ring-[#0066e6]/25"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowLeadFormModal(false)}
                  className="px-5 py-2.5 rounded-lg bg-[#f1f5f9] hover:bg-gray-200 text-sm font-bold text-[#1e293b] cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#0066e6] hover:bg-[#0052cc] text-sm font-bold text-white cursor-pointer transition-colors shadow-sm"
                >
                  Insert Form
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
