import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  FOOTER_IMPORTANT_LINKS,
  FOOTER_PROGRAM_CATEGORIES,
  WEBSITE_CONTACT_DETAILS,
  type FooterImportantLink,
  type FooterProgramLink,
} from '../data/cuFooterData';
import type { LeadSourceContext } from '../types/cms';

interface OfficialFooterProps {
  onNavigateHome: () => void;
  onNavigateProgram: (slug: string) => void;
  onNavigateBlogs: () => void;
  onNavigateStories: () => void;
  onOpenAdmin: () => void;
  onOpenDetailById: (detailId: string) => void;
  onScrollToSection: (sectionId: string) => void;
  onApply: (courseCode?: string, sourceContext?: LeadSourceContext) => void;
  onLeadSubmitted?: () => void;
}

export const OfficialFooter: React.FC<OfficialFooterProps> = ({
  onNavigateHome,
  onNavigateProgram,
  onNavigateBlogs,
  onNavigateStories,
  onOpenAdmin,
  onOpenDetailById,
  onScrollToSection,
  onApply,
}) => {
  const [openAccordionId, setOpenAccordionId] = useState<string>('ug');

  const currentPagePath =
    typeof window !== 'undefined' ? window.location.pathname || '/' : '/';

  const handleProgramClick = (link: FooterProgramLink) => {
    if (link.programSlug) {
      onNavigateProgram(link.programSlug);
      return;
    }
    onApply(link.courseCode, {
      sourceType: 'website',
      sourcePage: currentPagePath,
      formName: `Footer Program Link: ${link.label}`,
    });
  };

  const handleImportantLinkClick = (item: FooterImportantLink) => {
    const act = item.action;
    switch (act.type) {
      case 'home':
        onNavigateHome();
        break;
      case 'blogs':
        onNavigateBlogs();
        break;
      case 'stories':
        onNavigateStories();
        break;
      case 'admin':
        onOpenAdmin();
        break;
      case 'scroll':
        onScrollToSection(act.targetId);
        break;
      case 'detail':
        onOpenDetailById(act.detailId);
        break;
      case 'apply':
        onApply(act.courseCode, {
          sourceType: 'website',
          sourcePage: currentPagePath,
          formName: act.formName,
        });
        break;
    }
  };

  const whatsappDirectUrl = `https://wa.me/+${WEBSITE_CONTACT_DETAILS.whatsappNumber}?text=${encodeURIComponent(
    `Hi, I would like admission details from ${WEBSITE_CONTACT_DETAILS.domain}.`
  )}`;

  return (
    <footer className="bg-[#282828] text-white pt-12 sm:pb-6 pb-20">
      {/* Section 1: Programs & Specializations Directory */}
      <section className="w-full">
        <div className="container">
          {/* Desktop View */}
          <div className="hidden lg:block">
            <ul className="space-y-9 pb-10">
              {FOOTER_PROGRAM_CATEGORIES.map((category) => (
                <li key={category.id}>
                  <p className="text-[18px] font-semibold text-white mb-2.5 leading-snug">
                    {category.title}
                  </p>
                  <p className="text-[15px] xl:text-[16px] text-white/95 leading-[1.75]">
                    {category.links.map((link, idx) => (
                      <React.Fragment key={`${category.id}-${link.label}`}>
                        <button
                          type="button"
                          onClick={() => handleProgramClick(link)}
                          className="text-left text-white/95 hover:text-white hover:underline cursor-pointer transition-colors inline"
                        >
                          {link.label}
                        </button>
                        {idx < category.links.length - 1 && (
                          <span className="text-white/90 mr-2.5">,</span>
                        )}
                      </React.Fragment>
                    ))}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {/* Mobile Accordion View */}
          <div className="lg:hidden pb-8">
            <div className="divide-y divide-white/15 border border-white/15 rounded-lg overflow-hidden">
              {FOOTER_PROGRAM_CATEGORIES.map((category) => {
                const isOpen = openAccordionId === category.id;
                return (
                  <div key={category.id} className="bg-[#282828]">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() =>
                        setOpenAccordionId((prev) =>
                          prev === category.id ? '' : category.id
                        )
                      }
                      className="w-full flex items-center justify-between px-4 py-3.5 text-left text-[16px] font-semibold text-white cursor-pointer"
                    >
                      <span>{category.title}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-white/85 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 pt-1 text-sm text-white/90 leading-relaxed space-x-1">
                        {category.links.map((link, idx) => (
                          <React.Fragment key={`${category.id}-mob-${link.label}`}>
                            <button
                              type="button"
                              onClick={() => handleProgramClick(link)}
                              className="text-left text-white/90 hover:text-[#ffb900] hover:underline cursor-pointer inline"
                            >
                              {link.label}
                            </button>
                            {idx < category.links.length - 1 && (
                              <span className="text-white/60 mr-1">,</span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Important Links · About · Get in Touch + CU Online White Logo */}
      <div className="container pt-4 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Left 8 Columns: Important Links + About + Logo */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              {/* Important Links (2-Column Grid) */}
              <div className="md:col-span-6">
                <p className="text-[16px] sm:text-[17px] font-bold uppercase tracking-wide text-white mb-5">
                  Important Links
                </p>
                <ul className="columns-2 gap-x-8 space-y-2 text-[15px] text-white/95">
                  {FOOTER_IMPORTANT_LINKS.map((item) => (
                    <li key={item.id} className="break-inside-avoid leading-7">
                      <button
                        type="button"
                        onClick={() => handleImportantLinkClick(item)}
                        className="text-left text-white/95 hover:text-[#ffb900] hover:underline cursor-pointer transition-colors"
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* About */}
              <div className="md:col-span-6">
                <p className="text-[16px] sm:text-[17px] font-bold uppercase tracking-wide text-white mb-5">
                  About
                </p>
                <p className="text-[15px] leading-[1.65] text-white/95">
                  Chandigarh University&apos;s, Centre for Distance and Online Education (CDOE) has
                  an array of online bachelor&apos;s and master&apos;s programs to help you achieve
                  your educational goals. The courses are globally benchmarked, with industry
                  exposure, and regular interface with top-notch industry experts. Your education
                  at Chandigarh University will be steeped in global learning.
                </p>
              </div>
            </div>

            {/* Footer Logo Row matching CU Online Discover. Learn. Empower. */}
            <div className="mt-10 mb-2">
              <button
                type="button"
                onClick={onNavigateHome}
                className="inline-flex items-stretch gap-3 text-left cursor-pointer group"
                aria-label="Online Chandigarh Home"
              >
                <img
                  src="/cuol/1763121741663_Chandigarh University logo.webp"
                  alt="Chandigarh University Logo"
                  loading="lazy"
                  decoding="async"
                  width={74}
                  height={74}
                  className="h-[68px] sm:h-[74px] w-auto object-contain shrink-0"
                />
                <div className="flex flex-col justify-center">
                  <div className="flex items-center gap-0.5 text-[34px] sm:text-[40px] font-extrabold tracking-tight leading-none text-white">
                    <span>CU Onl</span>
                    <span className="relative inline-block">
                      i
                      <span
                        aria-hidden="true"
                        className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-[#e31e24] [clip-path:polygon(0_0,100%_50%,0_100%)]"
                      />
                    </span>
                    <span>ne</span>
                  </div>
                  <div className="h-[1.5px] w-full bg-white/85 my-1.5" />
                  <p className="text-[13px] sm:text-[14.5px] font-normal tracking-wide text-white/95 leading-none">
                    Discover. Learn. Empower.
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Right 4 Columns: Get in Touch (User's Contact Info) */}
          <div className="lg:col-span-4 lg:flex lg:justify-end">
            <div className="max-w-[260px]">
              <p className="text-[16px] sm:text-[17px] font-bold uppercase tracking-wide text-white mb-5">
                Get in Touch
              </p>
              <ul className="space-y-4 text-[15px] text-white/95 leading-[1.6]">
                <li>
                  {WEBSITE_CONTACT_DETAILS.addressLines.map((line, i) => (
                    <React.Fragment key={i}>
                      {line}
                      {i < WEBSITE_CONTACT_DETAILS.addressLines.length - 1 && <br />}
                    </React.Fragment>
                  ))}
                </li>
                <li className="pt-2 space-y-1.5">
                  <div>
                    <span className="block text-white/90">Contact No:</span>
                    <a
                      href={`tel:${WEBSITE_CONTACT_DETAILS.helplineTel}`}
                      className="text-[#ffb900] hover:underline font-medium tabular-nums inline-block"
                    >
                      {WEBSITE_CONTACT_DETAILS.helplineDisplay}
                    </a>
                  </div>
                  <div>
                    <span className="block text-white/90">Email:</span>
                    <a
                      href={`mailto:${WEBSITE_CONTACT_DETAILS.email}`}
                      className="text-[#ffb900] hover:underline font-medium break-all inline-block"
                    >
                      {WEBSITE_CONTACT_DETAILS.email}
                    </a>
                  </div>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        onApply(undefined, {
                          sourceType: 'website',
                          sourcePage: currentPagePath,
                          formName: 'Footer Get In Touch Apply CTA',
                        })
                      }
                      className="text-xs font-semibold text-white/90 hover:text-[#ffb900] underline cursor-pointer"
                    >
                      Enquire Online &rarr;
                    </button>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer Bar: Social Icons (including User WhatsApp) + Copyright */}
      <div className="border-t border-white/10 pt-4 pb-2">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Social Media Icons matching screenshot */}
            <ul className="flex items-center gap-4 text-white">
              <li>
                <a
                  href="https://www.facebook.com/cuonlinelearning"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="text-white hover:text-[#3092dd] transition-colors"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                    <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                  </svg>
                </a>
              </li>
              <li>
                <a
                  href="https://twitter.com/CULearnOnline"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Twitter"
                  className="text-white hover:text-[#3092dd] transition-colors"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                    <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z" />
                  </svg>
                </a>
              </li>
              <li>
                <a
                  href="https://www.instagram.com/chandigarhuonline/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="text-white hover:text-[#3092dd] transition-colors"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                    <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
                  </svg>
                </a>
              </li>
              <li>
                <a
                  href="https://www.linkedin.com/company/cuonlinelearning/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="text-white hover:text-[#3092dd] transition-colors"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                </a>
              </li>
              <li>
                <a
                  href="https://www.youtube.com/channel/UCUie-riiCGS2Lqbj7MqIgqA"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="text-white hover:text-[#3092dd] transition-colors"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                    <path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 19c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 5c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z" />
                  </svg>
                </a>
              </li>
              <li>
                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`WhatsApp ${WEBSITE_CONTACT_DETAILS.helplineDisplay}`}
                  className="text-white hover:text-[#25D366] transition-colors"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                    <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m5.82 14.07c-.24.68-1.41 1.31-1.96 1.39-.51.07-1.14.11-1.84-.12-.43-.14-.97-.32-1.66-.62-2.93-1.26-4.84-4.22-4.99-4.42-.14-.2-1.19-1.58-1.19-3.02 0-1.44.75-2.14 1.02-2.43.27-.29.58-.37.78-.37.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.59.83 2.02.9 2.17.07.15.12.32.02.51-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.35 1.45.29.15.46.12.63-.07.17-.2.73-.85.93-1.15.19-.29.39-.24.66-.15.27.1 1.71.8 2 .95.29.15.49.22.56.34.07.12.07.7-.17 1.38z" />
                  </svg>
                </a>
              </li>
            </ul>

            {/* Copyright & Quick CMS / Blogs Links */}
            <div className="flex flex-wrap items-center justify-center md:justify-end gap-x-4 gap-y-1 text-[14px] sm:text-[15px] text-white/95">
              <span>
                All rights reserved | {WEBSITE_CONTACT_DETAILS.brandName} (
                {WEBSITE_CONTACT_DETAILS.domain})
              </span>
              <span className="text-white/30">|</span>
              <button
                type="button"
                onClick={onNavigateBlogs}
                className="text-xs text-white/75 hover:text-[#ffb900] cursor-pointer"
              >
                Blogs
              </button>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="text-xs text-white/75 hover:text-[#ffb900] cursor-pointer"
              >
                CMS Portal
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
