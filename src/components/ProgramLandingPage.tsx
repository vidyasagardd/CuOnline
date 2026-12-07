import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  FileCheck2,
  GraduationCap,
  IndianRupee,
  Maximize2,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  ACCREDITATION_DATA,
  ADMISSION_STEPS_DATA,
  COMPANY_LOGOS_DATA,
  SAMPLE_CERTIFICATE_DATA,
} from '../data/cuolData';
import {
  PROGRAM_LANDING_PAGES,
  type ProgramLandingData,
} from '../data/programLandingData';
import { submitStudentLead } from '../services/leadsService';
import type { LeadSourceContext } from '../types/cms';

interface ProgramLandingPageProps {
  program: ProgramLandingData;
  onBackHome: () => void;
  onSelectProgram: (slug: string) => void;
  onApply: (courseCode: string, sourceContext: LeadSourceContext) => void;
}

const QUALIFICATIONS = [
  '10+2 / Higher Secondary',
  'Diploma Holder',
  'Graduate (Bachelor Degree)',
  'Post Graduate',
  'Working Professional',
];

export function ProgramLandingPage({
  program,
  onBackHome,
  onSelectProgram,
  onApply,
}: ProgramLandingPageProps) {
  const [activeSemesterNum, setActiveSemesterNum] = useState<number>(
    program.semesters[0]?.semesterNumber || 1
  );
  const [selectedSpecialization, setSelectedSpecialization] = useState<string>(
    program.specializations[0]?.name || ''
  );
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [zoomCertOpen, setZoomCertOpen] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);
  const [certImgError, setCertImgError] = useState(false);

  // Direct inline enquiry form state
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [qualification, setQualification] = useState('');
  const [consent, setConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // Reset interactive state whenever user switches program slug
  useEffect(() => {
    setActiveSemesterNum(program.semesters[0]?.semesterNumber || 1);
    setSelectedSpecialization(program.specializations[0]?.name || '');
    setOpenFaqIdx(0);
    setZoomCertOpen(false);
    setHeroImgError(false);
    setCertImgError(false);
    setSubmitError('');
    setSubmitted(false);
  }, [program.slug, program.semesters, program.specializations]);

  useEffect(() => {
    if (!zoomCertOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomCertOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomCertOpen]);

  const currentSemester =
    program.semesters.find((s) => s.semesterNumber === activeSemesterNum) ||
    program.semesters[0];

  const handleOpenApplyModal = (formLabel = 'Program Landing Apply CTA') => {
    onApply(program.courseCode, {
      sourceType: 'landing_page',
      sourcePage: `/programs/${program.slug}`,
      formName: selectedSpecialization
        ? `${program.shortName} (${selectedSpecialization}) - ${formLabel}`
        : `${program.shortName} - ${formLabel}`,
    });
  };

  const handleInlineSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const cleanName = fullName.trim();
    const cleanMobile = mobile.replace(/\D/g, '').slice(0, 10);
    const cleanEmail = email.trim();

    if (cleanName.length < 2) {
      setSubmitError('Please enter your full name.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      setSubmitError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setSubmitError('Please enter a valid email address.');
      return;
    }
    if (!consent) {
      setSubmitError('Please confirm consent so an academic counsellor can contact you.');
      return;
    }

    setSubmitting(true);
    try {
      await submitStudentLead({
        fullName: cleanName,
        mobile: cleanMobile,
        email: cleanEmail,
        qualification: qualification || 'Not Specified',
        course: selectedSpecialization
          ? `${program.shortName} - ${selectedSpecialization}`
          : program.title,
        consent,
        sourceContext: {
          sourceType: 'landing_page',
          sourcePage: `/programs/${program.slug}`,
          formName: `${program.shortName} Landing Enquiry Form`,
        },
      });
      setSubmitted(true);
      setFullName('');
      setMobile('');
      setEmail('');
      setQualification('');
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to submit enquiry right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white text-gray-900">
      {/* Breadcrumb & Quick Program Switcher */}
      <div className="border-b border-gray-200 bg-gray-50">
        <div className="container py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600 flex-wrap">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 font-medium text-gray-700 hover:text-primary cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Programs</span>
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <span className="font-semibold text-gray-900">{program.shortName}</span>
          </div>

          <div
            role="navigation"
            aria-label="Switch Online CU Program"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
          >
            {PROGRAM_LANDING_PAGES.map((item) => {
              const isCurrent = item.slug === program.slug;
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => onSelectProgram(item.slug)}
                  className={`px-3 py-1.5 text-xs font-semibold whitespace-nowrap rounded-md transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-primary text-white'
                      : 'bg-white text-gray-700 border border-gray-200 hover:border-gray-400 hover:text-gray-900'
                  }`}
                >
                  {item.shortName}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="py-8 sm:py-12 lg:py-14 border-b border-gray-200 bg-white">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Hero Left */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                  Chandigarh University Online · {program.level} Degree · {program.approvedBy}
                </p>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-950 tracking-tight leading-tight">
                  {program.title}
                </h1>
                <p className="text-sm sm:text-base text-gray-700 leading-relaxed max-w-2xl">
                  {program.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleOpenApplyModal('Hero Apply Now')}
                    className="btn-primary h-11 px-6 rounded-md font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <span>Apply Now</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <a
                    href={program.brochureUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-11 px-5 rounded-md border border-gray-300 bg-white hover:bg-gray-50 text-gray-900 text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
                  >
                    <Download className="w-4 h-4 text-primary" />
                    <span>Download Brochure</span>
                  </a>
                  <a
                    href="#program-syllabus"
                    className="h-11 px-4 rounded-md text-sm font-semibold text-gray-700 hover:text-primary inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>View Syllabus</span>
                  </a>
                </div>
              </div>

              {/* 4-Column KPI Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-gray-200 pt-5 tabular-nums">
                <div>
                  <p className="text-xs font-medium text-gray-500">Duration</p>
                  <p className="text-sm sm:text-base font-bold text-gray-900 mt-0.5">
                    {program.duration}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500">Program Credits</p>
                  <p className="text-sm sm:text-base font-bold text-gray-900 mt-0.5">
                    {program.totalCredits} Credits
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500">Scholarship Total Fee</p>
                  <p className="text-sm sm:text-base font-bold text-primary mt-0.5">
                    {program.fees.earlyBirdTotal}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500">Seat Booking</p>
                  <p className="text-sm sm:text-base font-bold text-gray-900 mt-0.5">
                    {program.fees.seatReservationFee}
                  </p>
                </div>
              </div>
            </div>

            {/* Hero Right: Official Course Media & Accreditation Trust Bar */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="relative flex-1 min-h-[240px] sm:min-h-[290px] rounded-xl overflow-hidden border border-gray-200 bg-gray-100">
                {!heroImgError ? (
                  <img
                    src={program.heroImage}
                    alt={program.title}
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#2b2b2b] to-[#111827] text-white p-6 text-center">
                    <GraduationCap className="w-12 h-12 text-primary mb-2" />
                    <p className="text-lg font-bold">{program.shortName}</p>
                    <p className="text-xs text-gray-300 mt-1">{program.duration}</p>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-2.5">
                  Rankings &amp; Statutory Recognitions
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {ACCREDITATION_DATA.map((acc) => (
                    <div
                      key={acc.id}
                      title={acc.title}
                      className="bg-white border border-gray-200 rounded-md p-1.5 flex items-center justify-center h-12"
                    >
                      <img
                        src={acc.image}
                        alt={acc.title}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="max-h-9 w-auto object-contain"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Program Overview & Key Highlights */}
      <section className="py-10 lg:py-14 bg-white border-b border-gray-200">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            <div className="lg:col-span-7 space-y-6">
              <div>
                <h2 className="font-bold text-gray-950 mb-3">
                  About {program.shortName} at Online Chandigarh
                </h2>
                <div className="space-y-3 text-sm sm:text-base text-gray-700 leading-relaxed">
                  {program.overviewParagraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-gray-200 bg-gray-50 p-5 space-y-3">
                <h3 className="text-base font-bold text-gray-900">
                  Who Should Apply for {program.shortName}?
                </h3>
                <ul className="space-y-2.5">
                  {program.idealCandidates.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-gray-700">
                      <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-xs sm:text-sm text-gray-600 pt-2 border-t border-gray-200">
                  <strong className="text-gray-900">Value-Added Collaborations:</strong>{' '}
                  {program.valueAddedPartnerNote}
                </p>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <h3 className="text-lg font-bold text-gray-950 mb-2">Program Key Highlights</h3>
              <div className="space-y-3">
                {program.keyHighlights.map((hl, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-gray-200 bg-white p-4 flex items-start gap-3"
                  >
                    <span className="text-xs font-bold text-primary tabular-nums pt-0.5 shrink-0">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-gray-900">{hl.title}</h4>
                      <p className="text-xs sm:text-sm text-gray-600 mt-1 leading-relaxed">
                        {hl.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Fee Structure & Early-Bird Scholarship */}
      <section className="py-10 lg:py-14 bg-gray-50 border-b border-gray-200">
        <div className="container">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-primary">
                Transparent Fee Plan &amp; Scholarships
              </p>
              <h2 className="font-bold text-gray-950 mt-1">
                {program.shortName} Fee Structure &amp; No-Cost EMI
              </h2>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-gray-700">
              {program.fees.scholarshipLabel}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Tuition Breakdown */}
            <div className="lg:col-span-7 rounded-xl border border-gray-200 bg-white p-5 sm:p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 tabular-nums">
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                  <p className="text-xs font-medium text-gray-500">Standard Program Fee</p>
                  <p className="text-xl font-semibold text-gray-500 line-through mt-1">
                    {program.fees.standardTotal}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">Regular Full Tuition</p>
                </div>
                <div className="rounded-lg border border-primary/40 bg-red-50/40 p-4">
                  <p className="text-xs font-bold text-primary">
                    Early-Bird Scholarship Total Fee
                  </p>
                  <p className="text-2xl font-bold text-gray-950 mt-1">
                    {program.fees.earlyBirdTotal}
                  </p>
                  <p className="text-xs text-gray-700 mt-1">{program.fees.scholarshipLabel}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-gray-200 pt-4 tabular-nums">
                <div>
                  <p className="text-xs text-gray-500 font-medium">Annual Fee</p>
                  <p className="text-base font-bold text-gray-900 mt-0.5">
                    {program.fees.annualFee}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Semester-Wise Fee</p>
                  <p className="text-base font-bold text-gray-900 mt-0.5">
                    {program.fees.semesterFee}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Assessment Split</p>
                  <p className="text-sm font-semibold text-gray-900 mt-0.5">
                    70% Term-End / 30% Internal
                  </p>
                </div>
              </div>
            </div>

            {/* Seat Booking & Format */}
            <div className="lg:col-span-5 rounded-xl border border-gray-200 bg-white p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-primary font-bold text-sm">
                  <IndianRupee className="w-4 h-4 shrink-0" />
                  <span>Book Your Seat With Just {program.fees.seatReservationFee}</span>
                </div>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  {program.fees.emiNote}. Reserve your provisional admission early to lock in the
                  scholarship tuition rate.
                </p>
                <div className="space-y-1.5 text-xs sm:text-sm text-gray-700 pt-2 border-t border-gray-100">
                  <p>
                    <strong className="text-gray-900">Delivery:</strong> {program.learningFormat}
                  </p>
                  <p>
                    <strong className="text-gray-900">Exams:</strong> {program.examinationMode}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleOpenApplyModal('Fee Card Apply Now')}
                className="btn-primary h-10 px-5 rounded-md font-semibold w-full whitespace-nowrap"
              >
                Apply &amp; Lock Scholarship Fee
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Specializations Offered */}
      <section className="py-10 lg:py-14 bg-white border-b border-gray-200">
        <div className="container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-primary">
                Tailor Your Degree
              </p>
              <h2 className="font-bold text-gray-950 mt-1">
                Specializations Offered in {program.shortName}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-gray-600">
              Select a specialization track to pre-fill your counselling request
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {program.specializations.map((spec) => {
              const active = selectedSpecialization === spec.name;
              return (
                <button
                  key={spec.name}
                  type="button"
                  onClick={() => setSelectedSpecialization(spec.name)}
                  className={`text-left rounded-xl border p-4 sm:p-5 transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                    active
                      ? 'border-primary bg-red-50/40'
                      : 'border-gray-200 bg-white hover:border-gray-400'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm sm:text-base font-bold text-gray-900">{spec.name}</h3>
                    {active && <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />}
                  </div>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{spec.focus}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Semester-Wise Syllabus & Credits */}
      <section id="program-syllabus" className="py-10 lg:py-14 bg-gray-50 border-b border-gray-200">
        <div className="container">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-primary">
                Semester-Wise Curriculum ({program.semestersCount} Semesters ·{' '}
                {program.totalCredits} Credits)
              </p>
              <h2 className="font-bold text-gray-950 mt-1">
                {program.shortName} Complete Syllabus
              </h2>
            </div>
            <a
              href={program.brochureUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-primary hover:underline whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Download Full Curriculum PDF</span>
            </a>
          </div>

          {/* Semester Selector Tabs */}
          <div
            role="tablist"
            aria-label="Program semesters"
            className="flex items-center gap-2 overflow-x-auto pb-2 mb-5"
          >
            {program.semesters.map((sem) => {
              const isSelected = sem.semesterNumber === currentSemester?.semesterNumber;
              return (
                <button
                  key={sem.semesterNumber}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveSemesterNum(sem.semesterNumber)}
                  className={`px-4 py-2 rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-gray-900 text-white'
                      : 'bg-white text-gray-700 border border-gray-200 hover:border-gray-400'
                  }`}
                >
                  {sem.label}
                </button>
              );
            })}
          </div>

          {/* Active Semester Table */}
          {currentSemester && (
            <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-600">
                      <th className="py-3.5 px-4 sm:px-6 w-20">S.No.</th>
                      <th className="py-3.5 px-4 sm:px-6">Subject / Course Module</th>
                      <th className="py-3.5 px-4 sm:px-6 text-right w-32">Credits</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-sm">
                    {currentSemester.subjects.map((sub, idx) => (
                      <tr key={idx} className="hover:bg-gray-50/70">
                        <td className="py-3.5 px-4 sm:px-6 text-gray-500 font-medium tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </td>
                        <td className="py-3.5 px-4 sm:px-6 font-medium text-gray-900">
                          {sub.name}
                        </td>
                        <td className="py-3.5 px-4 sm:px-6 text-right font-semibold text-gray-800 tabular-nums">
                          {sub.credits}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-gray-200 bg-gray-50 text-xs sm:text-sm font-bold text-gray-900 tabular-nums">
                      <td className="py-3.5 px-4 sm:px-6" colSpan={2}>
                        {currentSemester.label} Total Credits (Program Total:{' '}
                        {program.totalCredits} Credits)
                      </td>
                      <td className="py-3.5 px-4 sm:px-6 text-right text-primary">
                        {currentSemester.totalCredits} Credits
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Official Sample Degree Certificate Showcase */}
      <section id="program-certificate" className="py-12 lg:py-16 bg-[#14171f] text-white">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="bg-white rounded-xl p-3 sm:p-4 shadow-xl border border-white/10">
                <button
                  type="button"
                  onClick={() => setZoomCertOpen(true)}
                  className="group relative block w-full overflow-hidden rounded-lg bg-gray-50 cursor-pointer"
                  aria-label="Zoom official Chandigarh University sample degree certificate"
                >
                  {!certImgError ? (
                    <img
                      src={program.certificateImg}
                      alt={`Chandigarh University Online ${program.degreeTitleOnCertificate} Sample Degree Certificate`}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => setCertImgError(true)}
                      className="w-full h-auto object-contain transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="py-16 px-6 text-center text-gray-700">
                      <Award className="w-12 h-12 text-primary mx-auto mb-2" />
                      <p className="font-bold text-gray-900">
                        Chandigarh University Official Degree
                      </p>
                      <p className="text-xs mt-1">{program.degreeTitleOnCertificate}</p>
                    </div>
                  )}
                  <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 group-hover:text-primary">
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Click Degree Photo to Zoom</span>
                  </span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-red-400">
                  Official Degree &amp; Equivalence Guarantee
                </p>
                <h2 className="font-bold text-white">
                  Earn Your Official {program.degreeTitleOnCertificate} Degree
                </h2>
                <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
                  {SAMPLE_CERTIFICATE_DATA.subtitle} — awarded by Chandigarh University (NAAC A+ &amp;
                  QS World Ranked), holding full academic and employment parity with regular
                  on-campus degrees.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {[
                  {
                    title: 'UGC-DEB Entitled Credential',
                    desc: 'Recognized for central/state government jobs, UPSC, PSUs, and higher studies.',
                  },
                  {
                    title: 'WES Evaluated Worldwide',
                    desc: 'Accepted globally across Canada, USA, UK, Europe, and Middle East employers.',
                  },
                  {
                    title: 'DigiLocker & NAD Verified',
                    desc: 'Instant QR-verifiable digital credentialing for seamless employer background checks.',
                  },
                  {
                    title: 'On-Campus Degree Parity',
                    desc: 'Same university seal, academic rigor, and convocation prestige as campus learners.',
                  },
                ].map((pt, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-white/15 bg-white/5 p-4 space-y-1"
                  >
                    <div className="flex items-center gap-2 text-sm font-bold text-white">
                      <ShieldCheck className="w-4 h-4 text-red-400 shrink-0" />
                      <span>{pt.title}</span>
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed">{pt.desc}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => handleOpenApplyModal('Certificate Section Apply')}
                  className="btn-primary h-11 px-6 rounded-md font-semibold whitespace-nowrap"
                >
                  Apply for {program.shortName}
                </button>
                <button
                  type="button"
                  onClick={() => setZoomCertOpen(true)}
                  className="h-11 px-5 rounded-md border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Inspect Full Sample Degree
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Eligibility, Required Documents & 4-Step Admission Process */}
      <section className="py-10 lg:py-14 bg-white border-b border-gray-200">
        <div className="container space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-bold text-gray-950">Eligibility Criteria</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-gray-200 bg-gray-50 p-5 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-primary">
                    Indian Students
                  </p>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {program.eligibilityIndian}
                  </p>
                </div>
                <div className="rounded-xl border border-gray-200 bg-gray-50 p-5 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-700">
                    International / NRI Applicants
                  </p>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {program.eligibilityInternational}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-gray-200 bg-gray-50 p-5 space-y-3">
              <div className="flex items-center gap-2 text-gray-950 font-bold text-base">
                <FileCheck2 className="w-5 h-5 text-primary shrink-0" />
                <h3>Documents Required for Admission</h3>
              </div>
              <ul className="space-y-2">
                {program.documentsRequired.map((docItem, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{docItem}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 4-Step Admission Process */}
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-6 sm:p-8">
            <div className="text-center mb-8">
              <h3 className="text-xl sm:text-2xl font-bold text-gray-950">
                4-Step Online Admission Process
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                Paperless verification and quick provisional LMS access
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {ADMISSION_STEPS_DATA.map((step, idx) => (
                <div
                  key={step.id}
                  className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col gap-2.5"
                >
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-primary text-white text-sm font-bold tabular-nums">
                    {idx + 1}
                  </span>
                  <h4 className="text-sm sm:text-base font-bold text-gray-900">{step.title}</h4>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Careers, Hiring Partners & Direct Academic Counselling Form */}
      <section className="py-10 lg:py-14 bg-gray-50 border-b border-gray-200">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Careers + Hiring Partners */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                  Career Outcomes &amp; Placement Cell
                </p>
                <h2 className="font-bold text-gray-950 mt-1">
                  Job Roles &amp; Hiring Partners After {program.shortName}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {program.careerRoles.map((role) => (
                  <div
                    key={role}
                    className="rounded-lg border border-gray-200 bg-white px-4 py-3 flex items-center gap-2.5 text-sm font-semibold text-gray-800"
                  >
                    <Briefcase className="w-4 h-4 text-primary shrink-0" />
                    <span>{role}</span>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  Key Recruiting Sectors
                </p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {program.careerSectors.join(' · ')}
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  Top Hiring Partners
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                  {COMPANY_LOGOS_DATA.map((company) => (
                    <div
                      key={company.id}
                      className="rounded-lg border border-gray-200 bg-white h-16 px-3 flex items-center justify-center"
                    >
                      <img
                        src={company.logo}
                        alt={company.name}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="max-h-9 w-auto object-contain"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Direct Counselling & Brochure Request Form */}
            <div className="lg:col-span-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="space-y-1 mb-5">
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                  Free Academic Counselling
                </p>
                <h3 className="text-xl font-bold text-gray-950">
                  Enquire About {program.shortName}
                </h3>
                <p className="text-xs sm:text-sm text-gray-600">
                  Get fee concessions, syllabus PDF, and eligibility verification from an admission
                  counsellor.
                </p>
              </div>

              {submitted ? (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-5 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h4 className="text-base font-bold text-gray-900">
                    Enquiry Received Successfully
                  </h4>
                  <p className="text-xs sm:text-sm text-gray-700">
                    Our {program.shortName} admission counsellor will contact you shortly with
                    scholarship details and complete curriculum guidance.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                  >
                    Submit Another Query
                  </button>
                </div>
              ) : (
                <form onSubmit={handleInlineSubmit} className="space-y-3.5" noValidate>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Full Name <span className="text-primary">*</span>
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      required
                      className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm text-gray-900 focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Mobile Number (10 digits) <span className="text-primary">*</span>
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="10-digit mobile number"
                      required
                      className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm text-gray-900 tabular-nums focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Email Address <span className="text-primary">*</span>
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm text-gray-900 focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Qualification
                      </label>
                      <select
                        value={qualification}
                        onChange={(e) => setQualification(e.target.value)}
                        className="w-full h-10 rounded-md border border-gray-300 px-2.5 text-sm text-gray-800 bg-white focus:outline-none focus:border-primary"
                      >
                        <option value="">Select</option>
                        {QUALIFICATIONS.map((q) => (
                          <option key={q} value={q}>
                            {q}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Preferred Track
                      </label>
                      <select
                        value={selectedSpecialization}
                        onChange={(e) => setSelectedSpecialization(e.target.value)}
                        className="w-full h-10 rounded-md border border-gray-300 px-2.5 text-sm text-gray-800 bg-white focus:outline-none focus:border-primary"
                      >
                        {program.specializations.map((spec) => (
                          <option key={spec.name} value={spec.name}>
                            {spec.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <label className="flex items-start gap-2 text-xs text-gray-600 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 rounded border-gray-300 text-primary focus:ring-primary"
                    />
                    <span>
                      I authorize Online Chandigarh representatives to contact me via call, SMS,
                      WhatsApp, or email (overriding DND/NDNC).
                    </span>
                  </label>

                  {submitError && (
                    <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                      {submitError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary h-11 w-full rounded-md font-semibold disabled:opacity-60 whitespace-nowrap"
                  >
                    {submitting ? 'Submitting Enquiry...' : `Request ${program.shortName} Callback`}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Program FAQs */}
      <section className="py-10 lg:py-14 bg-white">
        <div className="container max-w-4xl">
          <div className="text-center mb-8">
            <h2 className="font-bold text-gray-950">
              {program.shortName} — Frequently Asked Questions
            </h2>
          </div>

          <div className="divide-y divide-gray-200 border-y border-gray-200">
            {program.faqs.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={idx}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className={`w-full py-4 text-left flex items-start justify-between gap-4 font-semibold text-sm sm:text-base cursor-pointer transition-colors ${
                      isOpen ? 'text-primary' : 'text-gray-900'
                    }`}
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 mt-1 transition-transform ${
                        isOpen ? 'rotate-180 text-primary' : 'text-gray-500'
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-4 text-xs sm:text-sm text-gray-600 leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-10 rounded-xl bg-primary text-white p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left">
              <h3 className="text-lg sm:text-xl font-bold">
                Ready to Start Your {program.shortName} Journey?
              </h3>
              <p className="text-xs sm:text-sm text-white/90 mt-1">
                Reserve your seat with {program.fees.seatReservationFee} and unlock{' '}
                {program.fees.scholarshipLabel}.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleOpenApplyModal('Bottom Banner Apply')}
              className="bg-white text-primary hover:bg-gray-100 h-11 px-6 rounded-md text-sm font-bold whitespace-nowrap cursor-pointer shrink-0"
            >
              Apply Now
            </button>
          </div>
        </div>
      </section>

      {/* Lightbox Modal for Sample Degree Certificate */}
      {zoomCertOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Official Chandigarh University Sample Degree Certificate Preview"
          onClick={() => setZoomCertOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full bg-white rounded-xl p-3 sm:p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 pb-3 mb-3 border-b border-gray-200">
              <div>
                <p className="text-sm font-bold text-gray-900">
                  Chandigarh University Official Sample Degree
                </p>
                <p className="text-xs text-gray-600">{program.degreeTitleOnCertificate}</p>
              </div>
              <button
                type="button"
                onClick={() => setZoomCertOpen(false)}
                aria-label="Close certificate preview"
                className="p-1.5 rounded-md text-gray-500 hover:text-gray-900 hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={program.certificateImg}
              alt={`Sample Degree Certificate — ${program.degreeTitleOnCertificate}`}
              referrerPolicy="no-referrer"
              className="w-full max-h-[75vh] object-contain mx-auto rounded"
            />
          </div>
        </div>
      )}
    </div>
  );
}
