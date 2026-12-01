import React, { useState } from 'react';
import {
  ArrowLeft,
  Award,
  Briefcase,
  CheckCircle2,
  Dock,
  FileUp,
  GraduationCap,
  Quote,
  Send,
  Star,
  Users,
} from 'lucide-react';
import { LEARNER_STORIES_LIST, LearnerStoryItem } from '../data/landingPagesData';

interface LearnersStoriesPageProps {
  onBackHome: () => void;
  onApply: (courseCode?: string) => void;
}

type StoryFilter = 'ALL' | LearnerStoryItem['programFilter'];

const FILTER_TABS: { id: StoryFilter; label: string }[] = [
  { id: 'ALL', label: 'All Programs' },
  { id: 'MBA', label: 'Online MBA' },
  { id: 'BBA', label: 'Online BBA' },
  { id: 'BCA', label: 'Online BCA' },
  { id: 'MA JMC', label: 'Online MA JMC' },
  { id: 'BA JMC', label: 'Online BA JMC' },
  { id: 'M.Sc.', label: 'M.Sc. Data Science' },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const LearnersStoriesPage: React.FC<LearnersStoriesPageProps> = ({
  onBackHome,
  onApply,
}) => {
  const [selectedFilter, setSelectedFilter] = useState<StoryFilter>('ALL');

  const filteredStories =
    selectedFilter === 'ALL'
      ? LEARNER_STORIES_LIST
      : LEARNER_STORIES_LIST.filter((s) => s.programFilter === selectedFilter);

  return (
    <div className="bg-white">
      {/* Editorial Hero Banner */}
      <section className="bg-gradient-to-br from-[#1f1f24] via-[#2b2b2b] to-[#4a1215] text-white py-12 lg:py-16">
        <div className="container">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-white/80 hover:text-white mb-6 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs uppercase tracking-[0.16em] font-semibold text-[#ff8b8e]">
                Chandigarh University Online · Alumni Voices
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight">
                Learners Stories
              </h1>
              <p className="text-sm sm:text-base text-gray-200 max-w-2xl leading-relaxed">
                Here’s what our alumni have to say about our UGC-entitled online degree programs—from
                working executives and government officers to software engineers and creative directors.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onApply()}
                  className="btn-primary px-7 py-2.5 rounded-md font-semibold text-sm sm:text-base"
                >
                  Apply Now
                </button>
                <a
                  href="#stories-grid"
                  className="inline-flex items-center justify-center px-6 py-2.5 rounded-md border border-white/30 text-white hover:bg-white/10 text-sm sm:text-base font-medium transition-colors"
                >
                  Explore Alumni Reviews
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
              <div className="rounded-xl bg-white/10 backdrop-blur-sm border border-white/15 p-4">
                <Users className="w-5 h-5 text-[#ff8b8e] mb-2" />
                <p className="text-2xl font-bold">10,000+</p>
                <p className="text-xs text-gray-200 mt-0.5">Active Online Learners</p>
              </div>
              <div className="rounded-xl bg-white/10 backdrop-blur-sm border border-white/15 p-4">
                <Briefcase className="w-5 h-5 text-[#ff8b8e] mb-2" />
                <p className="text-2xl font-bold">300+</p>
                <p className="text-xs text-gray-200 mt-0.5">Global Hiring Partners</p>
              </div>
              <div className="rounded-xl bg-white/10 backdrop-blur-sm border border-white/15 p-4">
                <Award className="w-5 h-5 text-[#ff8b8e] mb-2" />
                <p className="text-2xl font-bold">NAAC A+</p>
                <p className="text-xs text-gray-200 mt-0.5">UGC-DEB Entitled Degrees</p>
              </div>
              <div className="rounded-xl bg-white/10 backdrop-blur-sm border border-white/15 p-4">
                <Star className="w-5 h-5 text-[#ff8b8e] mb-2" />
                <p className="text-2xl font-bold">4.8 / 5</p>
                <p className="text-xs text-gray-200 mt-0.5">Alumni Satisfaction Score</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar & Stories Grid */}
      <section id="stories-grid" className="py-10 lg:py-14 bg-gray-50">
        <div className="container">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
                Real Journeys. Real Career Impact.
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Verified alumni feedback across Online MBA, BBA, BCA, BA/MA JMC, and M.Sc. Data Science.
              </p>
            </div>
            <p className="text-xs font-semibold text-gray-500">
              Showing {filteredStories.length} verified alumni{' '}
              {filteredStories.length === 1 ? 'story' : 'stories'}
            </p>
          </div>

          {/* Program Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2 mb-8">
            {FILTER_TABS.map((tab) => {
              const active = selectedFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedFilter(tab.id)}
                  className={`px-4 py-2 rounded-md text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#d01d21] text-white border-[#d01d21] shadow-sm'
                      : 'bg-white text-gray-700 border-gray-200 hover:border-[#d01d21]/50 hover:text-[#d01d21]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStories.map((story) => (
              <article
                key={story.id}
                className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-full bg-[#d01d21]/10 text-[#d01d21] font-bold text-sm flex items-center justify-center shrink-0 border border-[#d01d21]/20">
                        {getInitials(story.name)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base font-bold text-gray-900 truncate">{story.name}</h3>
                        <p className="text-xs font-medium text-[#d01d21] truncate">{story.role}</p>
                      </div>
                    </div>
                    <Quote className="w-5 h-5 text-gray-300 shrink-0" />
                  </div>

                  <p className="text-sm text-gray-700 leading-relaxed mb-4">
                    &ldquo;{story.quote}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-gray-100 space-y-2.5">
                  <div className="flex items-start gap-2 text-xs text-gray-600">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{story.highlight}</span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-gray-900 truncate flex items-center gap-1">
                        <GraduationCap className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                        <span className="truncate">{story.program}</span>
                      </p>
                      <p className="text-[11px] text-gray-500">UID: {story.uid}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onApply(story.courseCode)}
                      className="text-xs font-semibold text-[#d01d21] hover:underline shrink-0 cursor-pointer"
                    >
                      Apply &rarr;
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Official 3-Step Admission Journey Strip */}
      <section className="py-12 bg-white border-t border-gray-100">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
              Start Your Own Success Story
            </h2>
            <p className="text-sm text-gray-600 mt-1.5">
              Complete your online admission in 3 simple steps and join Chandigarh University Online.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="rounded-xl border border-gray-200 p-6 text-center bg-gray-50">
              <div className="w-12 h-12 rounded-full bg-[#d01d21]/10 text-[#d01d21] flex items-center justify-center mx-auto mb-3">
                <Dock className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#d01d21] mb-1">
                Step 1
              </p>
              <h3 className="text-base font-bold text-gray-900">Fill the Application Form Online</h3>
              <p className="text-xs text-gray-600 mt-1">
                Submit your enquiry and select your preferred UGC-entitled UG or PG program.
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 p-6 text-center bg-gray-50">
              <div className="w-12 h-12 rounded-full bg-[#d01d21]/10 text-[#d01d21] flex items-center justify-center mx-auto mb-3">
                <Send className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#d01d21] mb-1">
                Step 2
              </p>
              <h3 className="text-base font-bold text-gray-900">Proceed to the Program Fee</h3>
              <p className="text-xs text-gray-600 mt-1">
                Avail no-cost EMI plans, semester fee options, and scholarship support.
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 p-6 text-center bg-gray-50">
              <div className="w-12 h-12 rounded-full bg-[#d01d21]/10 text-[#d01d21] flex items-center justify-center mx-auto mb-3">
                <FileUp className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#d01d21] mb-1">
                Step 3
              </p>
              <h3 className="text-base font-bold text-gray-900">Upload Documents &amp; Submit</h3>
              <p className="text-xs text-gray-600 mt-1">
                Upload marksheets and ABC/DEB ID digitally to activate your LMS access.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onApply()}
              className="btn-primary px-8 py-3 rounded-md font-bold text-sm sm:text-base"
            >
              Apply Now
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="px-6 py-3 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50 font-semibold text-sm sm:text-base cursor-pointer transition-colors"
            >
              Back to Home
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
