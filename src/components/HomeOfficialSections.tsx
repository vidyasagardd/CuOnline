import React, { useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import {
  Award,
  BookOpen,
  Briefcase,
  Check,
  ChevronRight,
  Clock,
  Compass,
  FileCheck2,
  FileText,
  Globe2,
  GraduationCap,
  Headphones,
  IndianRupee,
  Laptop,
  Layers,
  Linkedin,
  MapPin,
  MessageSquareText,
  Network,
  PhoneCall,
  Play,
  Presentation,
  Sparkles,
  Ticket,
  TrendingUp,
  UserCheck,
  Users,
  Video,
  X,
} from 'lucide-react';
import {
  AI_SUPPORT_SERVICES,
  ALUMNI_WORK_AT_COMPANIES,
  CAREER_SERVICE_CARDS,
  DEGREE_ADDED_VALUE_CARDS,
  EMPOWERED_STORY_CARDS,
  EmpoweredStoryCard,
  GENERATED_CU_ASSETS,
  LMS_EXPERIENCE_PILLARS,
  OFFICIAL_RANKING_CARDS,
  ONLINE_EXCELLENCE_FEATURES,
  SETTING_STANDARDS_METRICS,
  WES_BANNER_COPY,
  WHY_CHOOSE_OFFICIAL_COLUMNS,
  WHY_STUDY_ONLINE_BANNER,
} from '../data/cuHomeSectionsData';
import type { LeadSourceContext } from '../types/cms';

interface HomeOfficialSectionsProps {
  onApply: (courseCode?: string, sourceContext?: LeadSourceContext) => void;
  onOpenStoriesPage: () => void;
}

const renderWhyChooseIcon = (
  iconKey:
    | 'ugc'
    | 'hbpe'
    | 'support'
    | 'expert'
    | 'career'
    | 'faculty'
    | 'affordable'
    | 'lms'
) => {
  const iconClass = 'w-8 h-8 text-[#d01d21] stroke-[1.75]';
  switch (iconKey) {
    case 'ugc':
      return <BookOpen className={iconClass} />;
    case 'hbpe':
      return <Award className={iconClass} />;
    case 'support':
      return <Clock className={iconClass} />;
    case 'expert':
      return <Presentation className={iconClass} />;
    case 'career':
      return <Users className={iconClass} />;
    case 'faculty':
      return <MapPin className={iconClass} />;
    case 'affordable':
      return <IndianRupee className={iconClass} />;
    case 'lms':
      return <Laptop className={iconClass} />;
  }
};

const renderMetricIcon = (
  iconKey: 'globe' | 'video' | 'masterclass' | 'alumni' | 'international'
) => {
  const iconClass = 'w-8 h-8 text-[#d01d21] stroke-[1.75]';
  switch (iconKey) {
    case 'globe':
      return <Globe2 className={iconClass} />;
    case 'video':
      return <Video className={iconClass} />;
    case 'masterclass':
      return <Presentation className={iconClass} />;
    case 'alumni':
      return <GraduationCap className={iconClass} />;
    case 'international':
      return <Compass className={iconClass} />;
  }
};

const renderCareerIcon = (
  iconKey: 'placement' | 'linkedin' | 'internship' | 'resume' | 'mock' | 'coaching'
) => {
  const iconClass = 'w-7 h-7 text-[#2b2b2b] stroke-[1.6]';
  switch (iconKey) {
    case 'placement':
      return <Users className={iconClass} />;
    case 'linkedin':
      return <Linkedin className={iconClass} />;
    case 'internship':
      return <Briefcase className={iconClass} />;
    case 'resume':
      return <FileText className={iconClass} />;
    case 'mock':
      return <MessageSquareText className={iconClass} />;
    case 'coaching':
      return <TrendingUp className={iconClass} />;
  }
};

const renderSupportIcon = (
  iconKey: 'clock' | 'ticket' | 'call' | 'mentor' | 'portal' | 'docs'
) => {
  const iconClass = 'w-7 h-7 text-white stroke-[2]';
  switch (iconKey) {
    case 'clock':
      return <Clock className={iconClass} />;
    case 'ticket':
      return <Ticket className={iconClass} />;
    case 'call':
      return <PhoneCall className={iconClass} />;
    case 'mentor':
      return <Headphones className={iconClass} />;
    case 'portal':
      return <Laptop className={iconClass} />;
    case 'docs':
      return <FileCheck2 className={iconClass} />;
  }
};

const renderAddedValueIcon = (
  iconKey: 'workshops' | 'networking' | 'certifications' | 'placement'
) => {
  const iconClass = 'w-7 h-7 text-[#52525b] stroke-[1.6]';
  switch (iconKey) {
    case 'workshops':
      return <Presentation className={iconClass} />;
    case 'networking':
      return <Network className={iconClass} />;
    case 'certifications':
      return <GraduationCap className={iconClass} />;
    case 'placement':
      return <UserCheck className={iconClass} />;
  }
};

const renderExcellenceIcon = (iconKey: 'pace' | 'career' | 'mentorship') => {
  const iconClass = 'w-7 h-7 text-[#2b2b2b] stroke-[1.7]';
  switch (iconKey) {
    case 'pace':
      return <Sparkles className={iconClass} />;
    case 'career':
      return <TrendingUp className={iconClass} />;
    case 'mentorship':
      return <Layers className={iconClass} />;
  }
};

export const HomeOfficialSections: React.FC<HomeOfficialSectionsProps> = ({
  onApply,
  onOpenStoriesPage,
}) => {
  const [selectedStory, setSelectedStory] = useState<EmpoweredStoryCard | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const markImgError = (key: string) => {
    setImgErrors((prev) => ({ ...prev, [key]: true }));
  };

  return (
    <>
      {/* 1. WES Recognized Programs Strip + Why Choose Chandigarh University Online? */}
      <section id="whychooseus" className="w-full overflow-hidden">
        {/* Top Crimson Strip */}
        <div className="bg-[#d01d21] text-white py-5 lg:py-6">
          <div className="container">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-center gap-3 md:gap-8 max-w-4xl mx-auto">
              <h2 className="text-xl sm:text-2xl lg:text-[26px] font-bold leading-tight shrink-0 md:max-w-[230px]">
                {WES_BANNER_COPY.title}
              </h2>
              <span
                aria-hidden="true"
                className="hidden md:block w-px h-11 bg-white/60 shrink-0"
              />
              <p className="text-sm sm:text-base text-white/95 leading-relaxed">
                {WES_BANNER_COPY.description}
              </p>
            </div>
          </div>
        </div>

        {/* Light Rose Band: Why Choose Chandigarh University Online? */}
        <div className="bg-[#fff5f5] py-10 lg:py-14 border-b border-red-100">
          <div className="container">
            <div className="text-center mb-8 lg:mb-11">
              <h2 className="text-xl sm:text-2xl lg:text-[28px] font-medium text-[#1f1f24] flex flex-wrap items-center justify-center gap-2">
                <span>Why Choose</span>
                <span className="bg-[#d01d21] text-white font-bold px-3 py-1 rounded-[2px]">
                  Chandigarh University Online?
                </span>
              </h2>
            </div>

            <div className="space-y-10 lg:space-y-12">
              {[
                WHY_CHOOSE_OFFICIAL_COLUMNS.slice(0, 4),
                WHY_CHOOSE_OFFICIAL_COLUMNS.slice(4, 8),
              ].map((row, rowIdx) => (
                <div
                  key={rowIdx}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#e58c8e]/70"
                >
                  {row.map((col) => (
                    <div key={col.id} className="px-4 sm:px-5 lg:px-6 py-4 lg:py-2 flex flex-col">
                      <div className="mb-3">{renderWhyChooseIcon(col.iconKey)}</div>
                      <h3 className="text-[15px] lg:text-base font-bold text-[#d01d21] leading-snug mb-3">
                        {col.title}
                      </h3>
                      <ul className="space-y-2.5 text-xs sm:text-[13px] text-[#2b2b2b] leading-relaxed">
                        {col.bullets.map((bullet, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span
                              aria-hidden="true"
                              className="text-[#1f1f24] text-[10px] leading-5 shrink-0"
                            >
                              &#9654;
                            </span>
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Movable Accreditation & Top University Highlight Carousel (Matches onlinecu.in) */}
      <section className="py-10 lg:py-14 bg-white overflow-hidden">
        <div className="container">
          <div className="relative rankingSlider">
            <Swiper
              slidesPerView={3}
              spaceBetween={24}
              loop={true}
              grabCursor={true}
              speed={700}
              autoplay={{
                delay: 2600,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }}
              navigation={true}
              pagination={{ clickable: true }}
              modules={[Navigation, Pagination, Autoplay]}
              breakpoints={{
                0: { slidesPerView: 1, spaceBetween: 14 },
                640: { slidesPerView: 2, spaceBetween: 18 },
                1024: { slidesPerView: 3, spaceBetween: 24 },
              }}
              className="w-full pb-10"
            >
              {[...OFFICIAL_RANKING_CARDS, ...OFFICIAL_RANKING_CARDS].map((card, idx) => (
                <SwiperSlide key={`${card.id}-${idx}`} className="h-auto">
                  {card.variant === 'photo' && card.bgPhoto && !imgErrors[card.id] ? (
                    <div className="relative rounded-xl overflow-hidden min-h-[340px] flex flex-col justify-between p-6 text-white border border-gray-200 shadow-sm group select-none">
                      <img
                        src={card.bgPhoto}
                        alt={card.headline}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => markImgError(card.id)}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/40 to-black/80"
                      />
                      <div className="relative z-10">
                        <p className="text-[11px] font-semibold tracking-wider uppercase text-white/85 mb-1.5">
                          {card.eyebrow}
                        </p>
                        <h3 className="text-2xl lg:text-[28px] font-extrabold leading-[1.15] tracking-tight">
                          {card.headline}
                        </h3>
                        <div className="w-24 h-[1.5px] bg-[#e31e24] mt-2.5 mb-3.5" />
                        <p className="text-sm text-white/95 leading-snug max-w-[240px]">
                          {card.description}
                        </p>
                      </div>
                      <div className="relative z-10 mt-6 bg-white/95 rounded-md px-3 py-1.5 w-fit shadow-sm">
                        <img
                          src={card.logo}
                          alt={card.logoAlt}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="h-10 w-auto object-contain"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-[#fff3e8] border border-[#eed4be] min-h-[340px] flex flex-col justify-between p-6 shadow-sm select-none">
                      <div>
                        <p className="text-[11px] font-semibold tracking-wider uppercase text-[#4b5563] mb-1.5">
                          {card.eyebrow}
                        </p>
                        <h3 className="text-2xl lg:text-[26px] font-extrabold text-[#1f1f24] leading-[1.15] tracking-tight">
                          {card.headline}
                        </h3>
                        <div className="w-24 h-[1.5px] bg-[#d01d21] mt-2.5 mb-3.5" />
                        <p className="text-sm text-[#374151] leading-snug max-w-[260px]">
                          {card.description}
                        </p>
                      </div>
                      <div className="mt-6 pt-2 flex items-center">
                        <img
                          src={card.logo}
                          alt={card.logoAlt}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="h-16 max-w-[160px] object-contain"
                        />
                      </div>
                    </div>
                  )}
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      </section>

      {/* 3. Chandigarh University: Setting New Standards */}
      <section className="py-10 lg:py-14 bg-white border-t border-gray-100">
        <div className="container">
          <div className="text-center mb-8 lg:mb-10">
            <h2 className="text-xl sm:text-2xl lg:text-[28px] font-medium text-[#1f1f24] flex flex-wrap items-center justify-center gap-2">
              <span>Chandigarh University:</span>
              <span className="bg-[#d01d21] text-white font-bold px-3 py-1 rounded-[2px]">
                Setting New Standards
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {SETTING_STANDARDS_METRICS.map((item) => (
              <div
                key={item.id}
                className="bg-[#f4f5f7] rounded-md border border-gray-200/80 p-5 flex flex-col justify-start min-h-[195px]"
              >
                <div className="mb-3">{renderMetricIcon(item.iconKey)}</div>
                <p className="text-2xl lg:text-[26px] font-extrabold text-[#1f1f24] tabular-nums tracking-tight mb-2">
                  {item.metric}
                </p>
                <p className="text-xs sm:text-[13px] text-[#374151] leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Our Empowered Learners (Movable Video Carousel) + Seamless Campus CTA Band */}
      <section className="w-full overflow-hidden">
        {/* Dark Photographed Stories Band (section:nth-of-type(7) > div:nth-of-type(1)) */}
        <div className="relative bg-[#1b1210] text-white py-12 lg:py-16 overflow-hidden">
          <img
            src={GENERATED_CU_ASSETS.naacStudents}
            alt="Chandigarh University Online Empowered Learners"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.style.opacity = '0';
            }}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-30 brightness-75 sepia-[.2]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#140d0b]/92 via-[#1d1411]/75 to-[#140d0b]/90"
          />

          <div className="container relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-2.5">
                <p className="text-2xl sm:text-[28px] lg:text-[32px] font-medium text-white leading-snug">
                  Our Empowered Learners
                </p>
                <div className="space-y-1.5">
                  <h2 className="inline-block bg-[#d01d21] text-white text-2xl sm:text-[28px] lg:text-[32px] font-bold px-3 py-1 leading-snug">
                    Unforgettable Stories
                  </h2>
                  <br />
                  <span className="inline-block bg-[#d01d21] text-white text-2xl sm:text-[28px] lg:text-[32px] font-bold px-3 py-1 leading-snug">
                    of Success
                  </span>
                </div>
                <div className="pt-4">
                  <button
                    type="button"
                    onClick={onOpenStoriesPage}
                    className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-white/90 hover:text-[#ff8b8e] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Explore All Alumni Stories</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 relative">
                <Swiper
                  slidesPerView={2}
                  spaceBetween={20}
                  loop={true}
                  grabCursor={true}
                  speed={650}
                  autoplay={{
                    delay: 3200,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: true,
                  }}
                  navigation={true}
                  modules={[Navigation, Autoplay]}
                  breakpoints={{
                    0: { slidesPerView: 1, spaceBetween: 14 },
                    640: { slidesPerView: 2, spaceBetween: 20 },
                  }}
                  className="w-full"
                >
                  {EMPOWERED_STORY_CARDS.map((story, idx) => (
                    <SwiperSlide key={`${story.id}-${idx}`}>
                      <button
                        type="button"
                        onClick={() => setSelectedStory(story)}
                        className="w-full text-left group cursor-pointer focus:outline-none select-none"
                      >
                        <div className="relative h-48 sm:h-52 rounded-xl overflow-hidden border border-white/20 bg-black">
                          {!imgErrors[story.id] ? (
                            <img
                              src={story.thumbnail}
                              alt={story.title}
                              loading="lazy"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              onError={() => markImgError(story.id)}
                              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-neutral-800 text-white font-semibold">
                              {story.learnerName}
                            </div>
                          )}
                          <div
                            aria-hidden="true"
                            className={`absolute inset-0 transition-colors flex items-center justify-center ${
                              idx % 2 === 0
                                ? 'bg-[#d01d21]/30 group-hover:bg-[#d01d21]/40'
                                : 'bg-black/30 group-hover:bg-black/45'
                            }`}
                          >
                            <span className="w-12 h-12 rounded-full border-2 border-white bg-black/45 flex items-center justify-center text-white group-hover:bg-[#d01d21] group-hover:border-[#d01d21] transition-colors">
                              <Play className="w-5 h-5 fill-current ml-0.5" />
                            </span>
                          </div>
                        </div>
                        <h3 className="mt-3.5 text-base sm:text-[17px] font-semibold italic text-white group-hover:text-[#ff8b8e] transition-colors">
                          {story.title}
                        </h3>
                        <div className="w-16 h-[2px] bg-[#e31e24] mt-2" />
                        <p className="text-xs text-gray-300 mt-1.5 truncate">
                          {story.learnerName} · {story.role}
                        </p>
                      </button>
                    </SwiperSlide>
                  ))}
                </Swiper>
              </div>
            </div>
          </div>
        </div>

        {/* Flush Edge-to-Edge Campus Architectural CTA Band (section:nth-of-type(7) > div:nth-of-type(2) > div:nth-of-type(1)) */}
        <div className="bg-[#fff4f4] border-b border-red-100">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 relative h-56 sm:h-64 lg:h-72 overflow-hidden">
              {!imgErrors['campus-arch'] ? (
                <>
                  <img
                    src={GENERATED_CU_ASSETS.campusArchitecture}
                    alt="Chandigarh University Campus Architecture"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => markImgError('campus-arch')}
                    className="w-full h-full object-cover object-center"
                  />
                  <div
                    aria-hidden="true"
                    className="hidden lg:block absolute inset-y-0 right-0 w-28 bg-gradient-to-r from-transparent to-[#fff4f4]"
                  />
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-[#d01d21]/10 text-[#d01d21] font-bold">
                  Chandigarh University Online Campus
                </div>
              )}
            </div>

            <div className="lg:col-span-6 px-6 sm:px-10 lg:px-12 py-8 lg:py-10 space-y-4">
              <p className="font-['Kalam',cursive] text-2xl sm:text-3xl lg:text-[34px] text-[#111827] leading-snug">
                Take the first step on your learning journey!
              </p>
              <p className="text-xs sm:text-sm text-[#4b5563] leading-relaxed max-w-lg">
                Enroll in UGC-entitled, NAAC A+ accredited online degree programs backed by global
                rankings and flexible on-demand examinations.
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onApply(undefined, {
                      sourceType: 'website',
                      sourcePage: '/',
                      formName: 'Campus Journey Banner CTA',
                    })
                  }
                  className="btn-primary px-7 py-2.5 rounded-md font-semibold text-sm whitespace-nowrap"
                >
                  Apply Now
                </button>
                <button
                  type="button"
                  onClick={onOpenStoriesPage}
                  className="px-5 py-2.5 rounded-md border border-gray-300 bg-white text-gray-800 hover:bg-gray-50 text-sm font-medium cursor-pointer whitespace-nowrap"
                >
                  Read Alumni Stories
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Career Services & Placement Assistance (section:nth-of-type(8)) */}
      <section className="relative bg-[#151211] text-white overflow-hidden">
        {!imgErrors['career-bg'] && (
          <img
            src={GENERATED_CU_ASSETS.lmsStudy}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => markImgError('career-bg')}
            className="absolute inset-0 w-full h-full object-cover opacity-20"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#121010]/95 via-[#181413]/88 to-[#1a1312]/90"
        />

        <div className="container relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Flush Red-Backed Portrait Column */}
            <div className="lg:col-span-4 flex items-end justify-center pt-8 lg:pt-0">
              <div className="relative w-full max-w-[340px] lg:max-w-none h-full min-h-[380px] lg:min-h-[450px] bg-[#d01d21] overflow-hidden flex items-end justify-center">
                {!imgErrors['career-mentor'] ? (
                  <img
                    src={GENERATED_CU_ASSETS.careerMentor}
                    alt="Career Services and Placements Support at Chandigarh University Online"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => markImgError('career-mentor')}
                    className="w-full h-full max-h-[470px] object-cover object-top"
                  />
                ) : (
                  <div className="h-[380px] flex items-center justify-center text-white font-bold">
                    CU Career Support
                  </div>
                )}
              </div>
            </div>

            {/* Right Heading & Interactive 3x2 Career Services Grid */}
            <div className="lg:col-span-8 py-10 lg:py-14 space-y-6 flex flex-col justify-center">
              <div className="space-y-3">
                <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-bold text-white leading-tight">
                  Career Assistance at Chandigarh University Online
                </h2>
                <p className="text-xs sm:text-sm text-gray-200 leading-relaxed max-w-2xl">
                  Chandigarh University Online assists its students in every step of their job
                  search by providing robust career services and empowering students to unlock their
                  fullest professional potential.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {CAREER_SERVICE_CARDS.map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() =>
                      onApply(undefined, {
                        sourceType: 'website',
                        sourcePage: '/',
                        formName: `Career Support: ${card.title}`,
                      })
                    }
                    className="bg-white text-[#1f1f24] rounded-lg p-5 sm:p-6 border border-gray-200 shadow-sm flex flex-col justify-between min-h-[142px] text-left hover:border-[#d01d21] hover:shadow-md transition-all cursor-pointer group"
                  >
                    <div className="mb-4 group-hover:scale-105 transition-transform origin-left">
                      {renderCareerIcon(card.iconKey)}
                    </div>
                    <div className="pt-3 border-t border-gray-300 w-full">
                      <h3 className="text-sm sm:text-[15px] font-semibold text-[#1f1f24] group-hover:text-[#d01d21] transition-colors leading-snug">
                        {card.title}
                      </h3>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Our Alumni Work At (24-Company Official Grid — anchored as #ourlearner) */}
      <section id="ourlearner" className="py-12 lg:py-16 bg-white">
        <div className="container">
          <div className="text-center mb-8 lg:mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#111827]">Our Alumni Work At</h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-1.5">
              300+ Global &amp; Fortune-500 Hiring Partners Recruiting CU Online Graduates
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3 sm:gap-4 max-w-6xl mx-auto">
            {ALUMNI_WORK_AT_COMPANIES.map((company) => (
              <div
                key={company.id}
                className="bg-white border border-gray-200/80 rounded-lg shadow-[0_2px_10px_rgba(0,0,0,0.04)] hover:shadow-md transition-shadow h-16 sm:h-[72px] px-3 flex flex-col items-center justify-center text-center"
                title={company.name}
              >
                {company.logoImg && !imgErrors[`logo-${company.id}`] ? (
                  <img
                    src={company.logoImg}
                    alt={`${company.name} logo`}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => markImgError(`logo-${company.id}`)}
                    className="max-h-9 w-auto max-w-full object-contain"
                  />
                ) : (
                  <div className="leading-tight">
                    <span
                      className="block text-xs sm:text-[13px] font-extrabold tracking-tight"
                      style={{ color: company.brandColor || '#1f2937' }}
                    >
                      {company.name}
                    </span>
                    {company.subtitle && (
                      <span className="block text-[8px] text-gray-500 font-medium truncate max-w-[96px] mx-auto mt-0.5">
                        {company.subtitle}
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. LMS Experience with Chandigarh University */}
      <section className="bg-[#d62828] text-white py-12 lg:py-16">
        <div className="container">
          <div className="text-center mb-8 lg:mb-12">
            <h2 className="text-2xl sm:text-3xl font-medium tracking-tight">
              <span className="italic font-semibold mr-2">LMS</span>
              <span className="font-bold">Experience with Chandigarh University</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-white/25">
            {LMS_EXPERIENCE_PILLARS.map((pillar) => (
              <div key={pillar.id} className="px-4 lg:px-6 py-5 lg:py-1 flex flex-col">
                <div className="rounded-lg overflow-hidden h-40 bg-black/20 mb-5 border border-white/15">
                  {!imgErrors[pillar.id] ? (
                    <img
                      src={pillar.image}
                      alt={pillar.title}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => markImgError(pillar.id)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/90 text-sm font-semibold">
                      CU Online LMS
                    </div>
                  )}
                </div>

                <h3 className="text-base lg:text-[17px] font-bold leading-snug mb-3 pb-2 border-b border-white/30">
                  {pillar.title}
                </h3>

                <ul className="space-y-2.5 text-xs sm:text-[13px] text-white/95 leading-relaxed">
                  {pillar.bullets.map((bullet, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-white shrink-0 mt-0.5" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. AI-Powered 24x7 Student Support */}
      <section className="relative py-12 lg:py-16 bg-[#f7f7f9] overflow-hidden">
        {!imgErrors['support-bg'] && (
          <img
            src={GENERATED_CU_ASSETS.campusArchitecture}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => markImgError('support-bg')}
            className="absolute inset-0 w-full h-full object-cover opacity-[0.07]"
          />
        )}
        <div className="container relative z-10">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1f1f24]">
              <span className="text-[#d01d21]">AI-Powered</span> 24x7 Student Support
            </h2>
            <p className="text-sm sm:text-base text-[#b91c1c] mt-1 font-medium">
              for a Seamless Experience
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {AI_SUPPORT_SERVICES.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-gray-200 border-b-[3px] border-b-[#f59e0b] p-6 pt-8 text-center shadow-sm hover:shadow-md transition-shadow flex flex-col items-center"
              >
                <div className="w-16 h-16 rounded-full bg-[#d01d21] flex items-center justify-center shadow-sm mb-5">
                  {renderSupportIcon(item.iconKey)}
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#d01d21] mb-2.5 leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#374151] leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. CU Online: Degree with Added Value */}
      <section className="py-12 lg:py-16 bg-white">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Intro + 2x2 Bordered Cards */}
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-3">
                <h2 className="text-xl sm:text-2xl lg:text-[28px] font-medium text-[#1f1f24] flex flex-wrap items-center gap-2">
                  <span>CU Online:</span>
                  <span className="bg-[#d01d21] text-white font-bold px-3 py-1 rounded-[2px]">
                    Degree with Added Value
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-[#374151] leading-relaxed max-w-2xl">
                  At Chandigarh University Online, we understand that education goes beyond the
                  boundaries of a degree certificate. That&apos;s why we offer an array of exclusive
                  resources and opportunities designed to enrich your learning journey and prepare
                  you for success in the real world:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {DEGREE_ADDED_VALUE_CARDS.map((card) => (
                  <div
                    key={card.id}
                    className="rounded-xl border border-gray-300 bg-white p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="mb-3">{renderAddedValueIcon(card.iconKey)}</div>
                      <h3 className="text-base font-semibold text-[#1f1f24] pb-2 mb-3 border-b border-gray-200">
                        {card.title}
                      </h3>
                      <ul className="space-y-2 text-xs sm:text-[13px] text-[#374151] leading-relaxed">
                        {card.bullets.map((bullet, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-[#1f1f24] shrink-0 mt-1" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Interactive Smartphone Showcase + Graduate Image */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="relative w-full max-w-[340px] flex flex-col items-center">
                {/* Phone UI Frame Behind */}
                <div className="w-[260px] rounded-[28px] border-[6px] border-[#1f1f24] bg-white shadow-xl p-4 pb-6 text-center">
                  <div className="flex items-center justify-between mb-3">
                    <img
                      src="/cuol/1763121741663_cu-online.webp"
                      alt="CU Online"
                      loading="lazy"
                      decoding="async"
                      className="h-5 w-auto object-contain"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onApply(undefined, {
                          sourceType: 'website',
                          sourcePage: '/',
                          formName: 'Value Added Phone Apply CTA',
                        })
                      }
                      className="bg-[#d01d21] text-white text-[10px] font-semibold px-2.5 py-1 rounded cursor-pointer whitespace-nowrap"
                    >
                      Apply Now
                    </button>
                  </div>
                  <p className="text-xs font-bold text-[#1f1f24] leading-snug mb-3">
                    Sign up for a free career counselling session!
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onApply(undefined, {
                        sourceType: 'website',
                        sourcePage: '/',
                        formName: 'Career Counselling Phone Widget',
                      })
                    }
                    className="w-full py-2 rounded bg-[#d01d21] hover:bg-[#b5181b] text-white text-xs font-semibold cursor-pointer transition-colors"
                  >
                    Book Free Session
                  </button>
                </div>

                {/* Graduate Portrait Below/Overlay */}
                {!imgErrors['value-smartphone'] && (
                  <div className="-mt-6 w-[250px] h-[250px] rounded-2xl overflow-hidden border border-gray-200 shadow-lg bg-white">
                    <img
                      src={GENERATED_CU_ASSETS.valueSmartphone}
                      alt="Chandigarh University Online Student with Smartphone"
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => markImgError('value-smartphone')}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Why Study Online? + Online Learning Excellence: Key Features */}
      <section className="w-full overflow-hidden">
        {/* Crimson Banner Header */}
        <div className="bg-[#d01d21] text-white py-5 lg:py-6">
          <div className="container">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-center gap-3 md:gap-8 max-w-4xl mx-auto">
              <h2 className="text-xl sm:text-2xl lg:text-[26px] font-bold shrink-0">
                {WHY_STUDY_ONLINE_BANNER.title}
              </h2>
              <span
                aria-hidden="true"
                className="hidden md:block w-px h-9 bg-white/60 shrink-0"
              />
              <p className="text-sm sm:text-base text-white/95 font-medium">
                {WHY_STUDY_ONLINE_BANNER.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Dark Campus Overlay with Portrait + Key Feature Cards */}
        <div className="relative bg-[#1b1615] text-white py-12 lg:py-16">
          {!imgErrors['features-bg'] && (
            <img
              src={GENERATED_CU_ASSETS.campusArchitecture}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => markImgError('features-bg')}
              className="absolute inset-0 w-full h-full object-cover opacity-25"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#171211]/90 via-[#1f1918]/80 to-[#171211]/90"
          />

          <div className="container relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Red Card Student Portrait */}
              <div className="lg:col-span-4 flex justify-center">
                <div className="w-full max-w-[310px] rounded-xl overflow-hidden bg-[#d01d21] shadow-xl">
                  {!imgErrors['features-student'] ? (
                    <img
                      src={GENERATED_CU_ASSETS.featuresStudent}
                      alt="Online Learning Excellence Student"
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => markImgError('features-student')}
                      className="w-full h-[350px] object-cover object-top"
                    />
                  ) : (
                    <div className="h-[350px] flex items-center justify-center text-white font-bold">
                      CU Online Learning
                    </div>
                  )}
                </div>
              </div>

              {/* Right Content + Feature Cards */}
              <div className="lg:col-span-8 space-y-6">
                <div className="space-y-3">
                  <h2 className="text-2xl sm:text-3xl font-semibold text-white leading-snug">
                    <span>Online Learning Excellence: </span>
                    <span className="bg-[#d01d21] text-white font-bold px-2.5 py-0.5 rounded-[2px] inline-block mt-1 sm:mt-0">
                      Key Features
                    </span>
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-200 leading-relaxed max-w-2xl">
                    Experience the pinnacle of online education with Chandigarh University Online,
                    providing diverse learning options, career services, and a curriculum aligned
                    with industry standards.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {ONLINE_EXCELLENCE_FEATURES.map((feat) => (
                    <div
                      key={feat.id}
                      className="bg-white text-[#1f1f24] rounded-lg p-5 shadow-sm flex flex-col justify-between min-h-[175px]"
                    >
                      <div>
                        <div className="mb-3">{renderExcellenceIcon(feat.iconKey)}</div>
                        <h3 className="text-sm sm:text-base font-bold text-[#1f1f24] mb-1.5">
                          {feat.title}
                        </h3>
                        <p className="text-xs text-[#4b5563] leading-relaxed">
                          {feat.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Story Testimonial Modal when clicking Empowered Learner Stories */}
      {selectedStory && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="story-modal-title"
          onClick={() => setSelectedStory(null)}
        >
          <div
            className="bg-white text-[#1f1f24] rounded-xl max-w-lg w-full overflow-hidden shadow-2xl border border-gray-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#d01d21] text-white px-5 py-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-white/85 font-semibold">
                  CU Online Alumni Story
                </p>
                <h3 id="story-modal-title" className="text-lg font-bold">
                  {selectedStory.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStory(null)}
                aria-label="Close alumni story dialog"
                className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#fff5f5] border border-red-200 flex items-center justify-center text-[#d01d21] font-bold">
                  {selectedStory.learnerName
                    .split(' ')
                    .slice(0, 2)
                    .map((n) => n[0])
                    .join('')}
                </div>
                <div>
                  <p className="text-sm font-bold text-[#1f1f24]">{selectedStory.learnerName}</p>
                  <p className="text-xs text-gray-600">{selectedStory.program}</p>
                </div>
              </div>
              <blockquote className="text-sm text-gray-700 leading-relaxed italic bg-gray-50 p-4 rounded-lg border border-gray-200">
                &ldquo;{selectedStory.quote}&rdquo;
              </blockquote>
              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedStory(null);
                    onOpenStoriesPage();
                  }}
                  className="px-4 py-2 rounded-md border border-gray-300 text-xs sm:text-sm font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer whitespace-nowrap"
                >
                  View All Stories
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const code = selectedStory.courseCode;
                    const storyTitle = selectedStory.title;
                    setSelectedStory(null);
                    onApply(code, {
                      sourceType: 'website',
                      sourcePage: '/',
                      formName: `Alumni Story Modal (${storyTitle})`,
                    });
                  }}
                  className="btn-primary px-5 py-2 rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap"
                >
                  Apply for This Program
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
