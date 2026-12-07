import DOMPurify from 'dompurify';
import type { BlogFaqItem } from '../types/cms';

export interface TocHeadingItem {
  id: string;
  text: string;
  level: 2 | 3 | 4;
}

export interface SeoCheckItem {
  id: string;
  label: string;
  passed: boolean;
  points: number;
  maxPoints: number;
  hint: string;
}

export interface SeoAuditResult {
  score: number;
  grade: 'Excellent' | 'Good' | 'Needs Work';
  wordCount: number;
  readTime: string;
  checks: SeoCheckItem[];
}

export function slugifyText(input: string, maxLength = 90): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLength);
}

export function stripHtmlTags(html: string): string {
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function calculateWordCount(contentHtml: string, paragraphs: string[] = []): number {
  const text = contentHtml.trim() ? stripHtmlTags(contentHtml) : paragraphs.join(' ');
  return text.split(/\s+/).filter(Boolean).length;
}

export function estimateReadTimeFromText(contentHtml: string, paragraphs: string[] = []): string {
  const words = calculateWordCount(contentHtml, paragraphs);
  const mins = Math.max(2, Math.ceil(words / 180));
  return `${mins} min read`;
}

export function isSafeHttpOrRelativeUrl(url?: string, allowDataImage = false): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (/^https?:\/\//i.test(trimmed)) return true;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  if (allowDataImage && /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[a-z0-9+/=]+$/i.test(trimmed)) {
    return true;
  }
  return false;
}

let domPurifyHookAttached = false;

export function sanitizeBlogHtml(rawHtml: string): string {
  if (!rawHtml) return '';
  if (!domPurifyHookAttached && typeof DOMPurify.addHook === 'function') {
    DOMPurify.addHook('afterSanitizeAttributes', (node) => {
      if (node.tagName === 'A' && node.getAttribute('target') === '_blank') {
        node.setAttribute('rel', 'noopener noreferrer');
      }
      if (node.hasAttribute('style')) {
        const st = node.getAttribute('style') || '';
        if (/(?:expression|javascript:|vbscript:|url\s*\(|@import|behavior)/i.test(st)) {
          node.removeAttribute('style');
        }
      }
    });
    domPurifyHookAttached = true;
  }

  return DOMPurify.sanitize(rawHtml, {
    ALLOWED_TAGS: [
      'h2',
      'h3',
      'h4',
      'p',
      'br',
      'strong',
      'b',
      'em',
      'i',
      'u',
      's',
      'ul',
      'ol',
      'li',
      'blockquote',
      'a',
      'img',
      'table',
      'thead',
      'tbody',
      'tr',
      'th',
      'td',
      'hr',
      'span',
      'div',
    ],
    ALLOWED_ATTR: [
      'href',
      'target',
      'rel',
      'src',
      'alt',
      'title',
      'class',
      'id',
      'style',
      'data-cms-block',
      'data-course-code',
      'data-cta-label',
      'data-form-headline',
      'data-form-subtext',
      'data-form-button',
    ],
    ALLOW_DATA_ATTR: true,
    ALLOWED_URI_REGEXP:
      /^(?:(?:https?|mailto|tel):|\/(?!\/)|#|data:image\/(?:png|jpeg|jpg|webp|gif);base64,)/i,
    FORBID_TAGS: [
      'script',
      'style',
      'iframe',
      'object',
      'embed',
      'svg',
      'math',
      'form',
      'input',
      'textarea',
      'select',
      'button',
      'link',
      'meta',
      'base',
    ],
    FORBID_ATTR: [
      'onerror',
      'onload',
      'onclick',
      'onmouseover',
      'onfocus',
      'formaction',
      'srcdoc',
    ],
  });
}

function decodeHtmlAttr(val: string): string {
  return val
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

export interface ParsedCmsBlockAttrs {
  blockType: 'lead-form' | 'cta' | null;
  courseCode?: string;
  ctaLabel?: string;
  formHeadline?: string;
  formSubtext?: string;
  formButton?: string;
}

export function parseCmsBlockAttributes(htmlSegment: string): ParsedCmsBlockAttrs {
  const openTagMatch = htmlSegment.match(/^<div\b([^>]*)>/i);
  if (!openTagMatch) return { blockType: null };
  const attrsStr = openTagMatch[1];

  const getAttr = (name: string): string | undefined => {
    const m = attrsStr.match(new RegExp(`\\b${name}=["']([^"']*)["']`, 'i'));
    return m ? decodeHtmlAttr(m[1]) : undefined;
  };

  const rawType = getAttr('data-cms-block');
  const blockType = rawType === 'lead-form' || rawType === 'cta' ? rawType : null;

  return {
    blockType,
    courseCode: getAttr('data-course-code'),
    ctaLabel: getAttr('data-cta-label'),
    formHeadline: getAttr('data-form-headline'),
    formSubtext: getAttr('data-form-subtext'),
    formButton: getAttr('data-form-button'),
  };
}

export function splitHtmlWithCmsBlocks(html: string): string[] {
  if (!html) return [];
  const segments: string[] = [];
  const openRe = /<div\b[^>]*data-cms-block=["'](?:cta|lead-form)["'][^>]*>/gi;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = openRe.exec(html)) !== null) {
    const startIdx = match.index;
    if (startIdx < lastIndex) continue;

    if (startIdx > lastIndex) {
      segments.push(html.slice(lastIndex, startIdx));
    }

    // Walk balanced <div> ... </div> tags from startIdx
    const tagRe = /<\/?div\b[^>]*>/gi;
    tagRe.lastIndex = startIdx;
    let depth = 0;
    let endIdx = html.length;
    let tagMatch: RegExpExecArray | null;

    while ((tagMatch = tagRe.exec(html)) !== null) {
      if (tagMatch[0].startsWith('</')) {
        depth -= 1;
        if (depth <= 0) {
          endIdx = tagMatch.index + tagMatch[0].length;
          break;
        }
      } else {
        depth += 1;
      }
    }

    segments.push(html.slice(startIdx, endIdx));
    lastIndex = endIdx;
    openRe.lastIndex = endIdx;
  }

  if (lastIndex < html.length) {
    segments.push(html.slice(lastIndex));
  }

  return segments;
}

export function paragraphsToHtml(paragraphs: string[]): string {
  return paragraphs
    .filter(Boolean)
    .map((p) => {
      const escaped = p
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      return `<p>${escaped}</p>`;
    })
    .join('\n');
}

export function htmlToParagraphs(contentHtml: string): string[] {
  const plain = contentHtml
    .replace(/<\/(p|h2|h3|h4|li|blockquote|tr|div)>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n');
  const stripped = stripHtmlTags(plain.replace(/\n+/g, '|||'));
  return stripped
    .split('|||')
    .map((s) => s.trim().slice(0, 8000))
    .filter(Boolean)
    .slice(0, 50);
}

/**
 * Parses sanitized HTML to extract H2/H3/H4 headings and injects deterministic anchor IDs
 * so the rendered Table of Contents links smoothly scroll to each heading.
 */
export function prepareArticleContentWithToc(rawHtml: string): {
  html: string;
  toc: TocHeadingItem[];
} {
  const sanitized = sanitizeBlogHtml(rawHtml);
  const toc: TocHeadingItem[] = [];
  const usedIds = new Set<string>();

  const html = sanitized.replace(
    /<(h[234])([^>]*)>([\s\S]*?)<\/\1>/gi,
    (_match, tag: string, attrs: string, inner: string) => {
      const levelNum = Number(tag.charAt(1)) as 2 | 3 | 4;
      const text = stripHtmlTags(inner);
      if (!text) return `<${tag}${attrs}>${inner}</${tag}>`;

      const existingIdMatch = attrs.match(/\sid=["']([^"']+)["']/i);
      let id = existingIdMatch ? existingIdMatch[1] : slugifyText(text, 64) || `section-${toc.length + 1}`;
      if (usedIds.has(id)) {
        let counter = 2;
        while (usedIds.has(`${id}-${counter}`)) counter += 1;
        id = `${id}-${counter}`;
      }
      usedIds.add(id);
      toc.push({ id, text, level: levelNum });

      const cleanAttrs = attrs.replace(/\sid=["'][^"']+["']/i, '');
      return `<${tag}${cleanAttrs} id="${id}">${inner}</${tag}>`;
    }
  );

  return { html, toc };
}

export function evaluateSeoAudit(params: {
  title: string;
  slug: string;
  excerpt: string;
  contentHtml: string;
  paragraphs?: string[];
  metaTitle: string;
  metaDescription: string;
  focusKeyword: string;
  featuredImage?: string;
  featuredImageAlt?: string;
  faqs?: BlogFaqItem[];
  ctaEnabled?: boolean;
}): SeoAuditResult {
  const kw = params.focusKeyword.trim().toLowerCase();
  const titleLower = params.title.trim().toLowerCase();
  const metaTitleText = (params.metaTitle || params.title).trim();
  const metaDescText = (params.metaDescription || params.excerpt).trim();
  const bodyPlain = (params.contentHtml
    ? stripHtmlTags(params.contentHtml)
    : (params.paragraphs || []).join(' ')
  ).toLowerCase();
  const wordCount = calculateWordCount(params.contentHtml, params.paragraphs);

  const checks: SeoCheckItem[] = [
    {
      id: 'kw-title',
      label: 'Focus keyword in H1 Title',
      passed: kw ? titleLower.includes(kw) : params.title.trim().length >= 25,
      points: (kw ? titleLower.includes(kw) : params.title.trim().length >= 25) ? 15 : 0,
      maxPoints: 15,
      hint: kw
        ? `Include "${params.focusKeyword}" naturally in your H1 title.`
        : 'Add a target focus keyword and include it in your headline.',
    },
    {
      id: 'meta-title',
      label: 'SEO Meta Title (40–65 chars)',
      passed: metaTitleText.length >= 35 && metaTitleText.length <= 68 && (!kw || metaTitleText.toLowerCase().includes(kw)),
      points:
        metaTitleText.length >= 35 && metaTitleText.length <= 68 && (!kw || metaTitleText.toLowerCase().includes(kw))
          ? 15
          : metaTitleText.length >= 25
            ? 8
            : 0,
      maxPoints: 15,
      hint: `Current length: ${metaTitleText.length} chars (recommended 40–65 chars with keyword).`,
    },
    {
      id: 'meta-desc',
      label: 'SEO Meta Description (120–160 chars)',
      passed:
        metaDescText.length >= 110 &&
        metaDescText.length <= 165 &&
        (!kw || metaDescText.toLowerCase().includes(kw)),
      points:
        metaDescText.length >= 110 &&
        metaDescText.length <= 165 &&
        (!kw || metaDescText.toLowerCase().includes(kw))
          ? 15
          : metaDescText.length >= 60
            ? 8
            : 0,
      maxPoints: 15,
      hint: `Current length: ${metaDescText.length} chars (target 120–160 chars).`,
    },
    {
      id: 'slug',
      label: 'Clean SEO URL Slug',
      passed:
        params.slug.length >= 5 &&
        params.slug.length <= 75 &&
        (!kw || params.slug.includes(slugifyText(kw, 40))),
      points:
        params.slug.length >= 5 &&
        params.slug.length <= 75 &&
        (!kw || params.slug.includes(slugifyText(kw, 40)))
          ? 10
          : params.slug.length >= 5
            ? 5
            : 0,
      maxPoints: 10,
      hint: 'Keep slug concise, lowercase, hyphenated, and aligned with focus keyword.',
    },
    {
      id: 'word-count',
      label: 'Content Depth (400+ words)',
      passed: wordCount >= 400,
      points: wordCount >= 600 ? 15 : wordCount >= 400 ? 12 : wordCount >= 200 ? 7 : 2,
      maxPoints: 15,
      hint: `Currently ${wordCount} words. Aim for 400–1200+ words with H2/H3 subheadings.`,
    },
    {
      id: 'headings',
      label: 'Structured H2 / H3 Headings',
      passed: /<h[23][^>]*>/i.test(params.contentHtml),
      points: /<h[23][^>]*>/i.test(params.contentHtml) ? 10 : 0,
      maxPoints: 10,
      hint: 'Use H2 and H3 subheadings so Table of Contents and featured snippets work.',
    },
    {
      id: 'featured-img',
      label: 'Featured Image & Alt Text',
      passed: Boolean(params.featuredImage && params.featuredImageAlt?.trim()),
      points: params.featuredImage && params.featuredImageAlt?.trim() ? 10 : params.featuredImage ? 5 : 0,
      maxPoints: 10,
      hint: 'Upload a 1200×628 featured image and fill descriptive Alt Text.',
    },
    {
      id: 'faq-cta',
      label: 'FAQ Schema & Lead CTA Ready',
      passed: (params.faqs?.length || 0) >= 1 && params.ctaEnabled !== false && (!kw || bodyPlain.includes(kw)),
      points:
        (params.faqs?.length || 0) >= 1 && params.ctaEnabled !== false
          ? 10
          : params.ctaEnabled !== false || (params.faqs?.length || 0) >= 1
            ? 5
            : 0,
      maxPoints: 10,
      hint: 'Add at least 1 FAQ item for Google FAQPage JSON-LD rich results and enable CTA.',
    },
  ];

  const score = Math.min(
    100,
    checks.reduce((acc, item) => acc + item.points, 0)
  );
  const grade: SeoAuditResult['grade'] =
    score >= 80 ? 'Excellent' : score >= 55 ? 'Good' : 'Needs Work';

  return {
    score,
    grade,
    wordCount,
    readTime: `${Math.max(2, Math.ceil(wordCount / 180))} min read`,
    checks,
  };
}

export function syncDocumentSeoMeta(params: {
  title: string;
  description: string;
  canonicalUrl?: string;
  robots: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  schemas?: object[];
}): void {
  if (typeof document === 'undefined') return;
  document.title = params.title;

  const setMeta = (selector: string, content: string, attr: string, name: string) => {
    let el = document.querySelector(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, name);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMeta('meta[name="description"]', params.description, 'name', 'description');
  setMeta('meta[property="og:title"]', params.title, 'property', 'og:title');
  setMeta('meta[property="og:description"]', params.description, 'property', 'og:description');
  setMeta('meta[property="og:type"]', params.ogType || 'website', 'property', 'og:type');
  setMeta('meta[name="twitter:title"]', params.title, 'name', 'twitter:title');
  setMeta('meta[name="twitter:description"]', params.description, 'name', 'twitter:description');
  setMeta('meta[name="robots"]', params.robots, 'name', 'robots');

  const safeCanonical =
    params.canonicalUrl && isSafeHttpOrRelativeUrl(params.canonicalUrl, false)
      ? params.canonicalUrl
      : '';
  const canonicalEl = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (safeCanonical) {
    const link = canonicalEl || document.createElement('link');
    link.setAttribute('rel', 'canonical');
    link.setAttribute('href', safeCanonical);
    if (!canonicalEl) document.head.appendChild(link);
    setMeta('meta[property="og:url"]', safeCanonical, 'property', 'og:url');
  } else if (canonicalEl) {
    canonicalEl.remove();
  }

  const safeOgImage =
    params.ogImage && isSafeHttpOrRelativeUrl(params.ogImage, false) ? params.ogImage : '';
  const ogImgEl = document.querySelector('meta[property="og:image"]');
  if (safeOgImage) {
    setMeta('meta[property="og:image"]', safeOgImage, 'property', 'og:image');
  } else if (ogImgEl) {
    ogImgEl.remove();
  }

  const existingSchema = document.getElementById('cuol-blog-jsonld');
  if (params.schemas && params.schemas.length > 0) {
    const script = existingSchema || document.createElement('script');
    script.id = 'cuol-blog-jsonld';
    script.setAttribute('type', 'application/ld+json');
    script.textContent = JSON.stringify(
      params.schemas.length === 1 ? params.schemas[0] : params.schemas
    );
    if (!existingSchema) document.head.appendChild(script);
  } else if (existingSchema) {
    existingSchema.remove();
  }
}
