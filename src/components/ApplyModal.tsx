import React, { useEffect, useId, useState } from 'react';
import { AlertCircle, CheckCircle2, ChevronDown, X } from 'lucide-react';
import { ENQUIRY_COURSES } from '../data/cuolData';
import { submitStudentLead } from '../services/leadsService';
import type { LeadSourceContext } from '../types/cms';

interface ApplyModalProps {
  open: boolean;
  onClose?: () => void;
  defaultCourseCode?: string;
  onSuccess?: () => void;
  variant?: 'modal' | 'inline';
  compact?: boolean;
  sourceContext?: LeadSourceContext;
  heading?: string;
  subheading?: string;
  submitLabel?: string;
}

interface FormErrors {
  mobile?: string;
  fullName?: string;
  email?: string;
  qualification?: string;
  course?: string;
  consent?: string;
}

const QUALIFICATION_OPTIONS = [
  '12th/ Higher Secondary',
  "Pursuing Diploma / Bachelor's",
  'Completed Diploma / Polytechnic',
  "Graduate (Bachelor's)",
  "Postgraduate (Master's)",
];

const COURSE_OPTIONS = [
  'MBA',
  'MBA FinTech (Grant Thornton Bharat)',
  'MA',
  'MSc',
  'MCA',
  'BBA',
  'BBA FinTech (Grant Thornton Bharat)',
  'BCA',
  'BA',
];

function resolveInitialCourse(code?: string): string {
  if (!code) return '';
  const mapped = (ENQUIRY_COURSES[code] || code).trim();
  const aliasMap: Record<string, string> = {
    MSC: 'MSc',
    'M.Sc.': 'MSc',
    'Online MBA': 'MBA',
    'Online BBA': 'BBA',
    'Online BCA': 'BCA',
    'Online MCA': 'MCA',
    'Online MA': 'MA',
    'Online BA': 'BA',
    'Online M.Sc.': 'MSc',
  };
  const normalized = aliasMap[mapped] || mapped;
  return COURSE_OPTIONS.includes(normalized) ? normalized : '';
}

export const ApplyModal: React.FC<ApplyModalProps> = ({
  open,
  onClose,
  defaultCourseCode = '',
  onSuccess,
  variant = 'modal',
  compact = false,
  sourceContext,
  heading = 'Apply Now',
  subheading,
  submitLabel = 'Enquire Now',
}) => {
  const [mobile, setMobile] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [qualification, setQualification] = useState('');
  const [course, setCourse] = useState(() => resolveInitialCourse(defaultCourseCode));
  const [consent, setConsent] = useState(true);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState<{
    fullName: string;
    email: string;
    mobile: string;
    qualification: string;
    course: string;
  } | null>(null);

  useEffect(() => {
    setCourse(resolveInitialCourse(defaultCourseCode));
  }, [defaultCourseCode]);

  useEffect(() => {
    if (!open || variant !== 'modal') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose, variant]);

  const uniqueId = useId();

  if (!open) return null;

  const isInline = variant === 'inline';
  const formIdPrefix = `${isInline ? 'inline-apply' : 'apply'}-${uniqueId}`;

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    const cleanMobile = mobile.trim();
    if (!cleanMobile) {
      nextErrors.mobile = 'Phone Number is required';
    } else if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      nextErrors.mobile = 'Please enter a valid 10-digit mobile number';
    }
    if (!fullName.trim() || fullName.trim().length < 2) {
      nextErrors.fullName = 'Full Name is required';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address';
    }
    if (!isInline && !qualification) {
      nextErrors.qualification = 'Please select your highest qualification';
    }
    if (!course) {
      nextErrors.course = 'Please select a course';
    }
    if (!isInline && !consent) {
      nextErrors.consent = 'Please allow Chandigarh University to contact you';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const resolvedContext: LeadSourceContext = sourceContext || {
        sourceType: 'website',
        sourcePage: typeof window !== 'undefined' ? window.location.pathname : '/',
        formName: isInline ? 'Blog Inline Apply Now Form' : 'Online Chandigarh Apply Now Form',
      };

      const resolvedQualification = isInline ? qualification || 'Not Specified' : qualification;

      await submitStudentLead({
        fullName: fullName.trim(),
        mobile: mobile.trim(),
        email: email.trim(),
        qualification: resolvedQualification,
        course,
        consent: isInline ? true : consent,
        sourceContext: resolvedContext,
      });

      setSubmittedData({
        fullName: fullName.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
        qualification: resolvedQualification,
        course,
      });
      onSuccess?.();
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your enquiry right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    if (submittedData) {
      setSubmittedData(null);
      setMobile('');
      setFullName('');
      setEmail('');
      setQualification('');
      setCourse(resolveInitialCourse(defaultCourseCode));
      setConsent(true);
    }
    setErrors({});
    setSubmitError('');
    onClose?.();
  };

  // Exact Screenshot 6 Dark Navy Inline Blog / CMS Apply Now Card
  if (isInline) {
    return (
      <div
        className={`relative w-full overflow-hidden rounded-2xl bg-[#0e1b33] shadow-xl ${
          compact ? 'px-5 py-6' : 'px-5 py-6 sm:px-8 sm:py-8'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle dark circular accent matching reference screenshot */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-8 h-40 w-40 rounded-full bg-[#242040]/65"
        />

        <div className="relative z-10">
          <div className="text-center mb-5 sm:mb-6">
            <h3 className="text-xl sm:text-[26px] font-bold text-white tracking-tight">
              {heading}
            </h3>
            {subheading && (
              <p className="mt-1.5 text-xs sm:text-sm text-[#cbd5e1] leading-relaxed">
                {subheading}
              </p>
            )}
          </div>

          {submittedData ? (
            <div className="py-3 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h4 className="text-lg font-bold text-white">Application Received!</h4>
              <p className="text-xs sm:text-sm text-gray-300 max-w-sm mx-auto">
                Thank you, <span className="font-semibold text-white">{submittedData.fullName}</span>.
                Our Online Chandigarh University counsellor will call you regarding{' '}
                <span className="font-semibold text-white">{submittedData.course}</span>.
              </p>
              <div className="rounded-lg bg-white/10 border border-white/15 p-3 text-left text-xs text-gray-200 space-y-1">
                <p>
                  <span className="font-semibold text-white">Phone:</span> {submittedData.mobile}
                </p>
                <p>
                  <span className="font-semibold text-white">Email:</span> {submittedData.email}
                </p>
                <p>
                  <span className="font-semibold text-white">Course:</span> {submittedData.course}
                </p>
              </div>
              <button
                type="button"
                onClick={resetAndClose}
                className="w-full h-11 rounded-lg bg-[#dc2626] hover:bg-[#b91c1c] text-white text-sm font-bold cursor-pointer transition-colors"
              >
                Submit Another Enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
              {submitError && (
                <div className="rounded-lg bg-red-950/75 border border-red-400/50 p-2.5 text-xs text-rose-100 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
                  <span>{submitError}</span>
                </div>
              )}

              <div
                className={
                  compact ? 'grid grid-cols-1 gap-3' : 'grid grid-cols-1 sm:grid-cols-2 gap-3.5'
                }
              >
                <div>
                  <label htmlFor={`${formIdPrefix}-fullname`} className="sr-only">
                    Your Name *
                  </label>
                  <input
                    id={`${formIdPrefix}-fullname`}
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errors.fullName) setErrors({ ...errors, fullName: undefined });
                    }}
                    placeholder="Your Name *"
                    className="w-full h-11 rounded-lg bg-[#f8fafc] border border-gray-200 px-3.5 text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#dc2626]"
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-[11px] text-rose-300">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor={`${formIdPrefix}-mobile`} className="sr-only">
                    Phone Number *
                  </label>
                  <input
                    id={`${formIdPrefix}-mobile`}
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => {
                      const clean = e.target.value.replace(/[^0-9]/g, '').slice(0, 10);
                      setMobile(clean);
                      if (errors.mobile) setErrors({ ...errors, mobile: undefined });
                    }}
                    placeholder="Phone Number *"
                    className="w-full h-11 rounded-lg bg-[#f8fafc] border border-gray-200 px-3.5 text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#dc2626]"
                  />
                  {errors.mobile && (
                    <p className="mt-1 text-[11px] text-rose-300">{errors.mobile}</p>
                  )}
                </div>

                <div>
                  <label htmlFor={`${formIdPrefix}-email`} className="sr-only">
                    Email Address *
                  </label>
                  <input
                    id={`${formIdPrefix}-email`}
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors({ ...errors, email: undefined });
                    }}
                    placeholder="Email Address *"
                    className="w-full h-11 rounded-lg bg-[#f8fafc] border border-gray-200 px-3.5 text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#dc2626]"
                  />
                  {errors.email && (
                    <p className="mt-1 text-[11px] text-rose-300">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label htmlFor={`${formIdPrefix}-course`} className="sr-only">
                    Select Course *
                  </label>
                  <div className="relative">
                    <select
                      id={`${formIdPrefix}-course`}
                      value={course}
                      onChange={(e) => {
                        setCourse(e.target.value);
                        if (errors.course) setErrors({ ...errors, course: undefined });
                      }}
                      className="w-full h-11 appearance-none rounded-lg bg-[#f8fafc] border border-gray-200 pl-3.5 pr-9 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#dc2626] cursor-pointer"
                    >
                      <option value="">Select Course *</option>
                      {COURSE_OPTIONS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-700" />
                  </div>
                  {errors.course && (
                    <p className="mt-1 text-[11px] text-rose-300">{errors.course}</p>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 rounded-lg bg-[#dc2626] hover:bg-[#b91c1c] text-white font-bold text-sm sm:text-base cursor-pointer transition-colors disabled:opacity-60"
              >
                {submitting
                  ? 'Submitting...'
                  : submitLabel === 'Enquire Now'
                    ? 'Apply Now'
                    : submitLabel}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const cardInner = (
    <div
      className="relative w-full max-w-[440px] overflow-hidden rounded-[8px] bg-white shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Solid Red Header matching official CU Online styling */}
      <div className="relative bg-[#d60c13] px-5 py-2.5 text-center">
        <h3
          id="apply-modal-title"
          className="text-[19px] sm:text-[20px] font-bold text-white tracking-tight"
        >
          {heading}
        </h3>
        {subheading && (
          <p className="text-[11.5px] text-white/90 mt-0.5 leading-snug">{subheading}</p>
        )}
        <button
          type="button"
          onClick={resetAndClose}
          aria-label="Close modal"
          className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded p-1 text-white/95 hover:text-white cursor-pointer transition-opacity"
        >
          <X className="h-4 w-4 stroke-[2.5]" />
        </button>
      </div>

      {/* Body */}
      <div className="px-4 py-3.5 sm:px-5 sm:py-4">
        {submittedData ? (
          <div className="py-2 text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h4 className="text-lg font-bold text-gray-900">Thank You for Enquiring!</h4>
            <p className="text-xs sm:text-sm text-gray-600 max-w-sm mx-auto">
              Our Chandigarh University Online counsellor will contact you shortly regarding{' '}
              <span className="font-semibold text-gray-900">{submittedData.course}</span>.
            </p>
            <div className="rounded-md bg-gray-50 border border-gray-200 p-3 text-left text-xs text-gray-700 space-y-1">
              <p>
                <span className="font-semibold">Full Name:</span> {submittedData.fullName}
              </p>
              <p>
                <span className="font-semibold">Mobile No.:</span> {submittedData.mobile}
              </p>
              <p>
                <span className="font-semibold">Email:</span> {submittedData.email}
              </p>
              <p>
                <span className="font-semibold">Qualification:</span> {submittedData.qualification}
              </p>
              <p>
                <span className="font-semibold">Course:</span> {submittedData.course}
              </p>
            </div>
            <button
              type="button"
              onClick={resetAndClose}
              className="inline-flex items-center justify-center rounded-[5px] bg-[#d60c13] hover:bg-[#b80a10] px-7 py-2 text-[14px] font-bold text-white cursor-pointer transition-colors"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-2" noValidate>
            {submitError && (
              <div className="rounded-md bg-red-50 border border-red-200 p-2.5 text-[11.5px] text-[#d60c13] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="space-y-2">
              <div>
                <label
                  htmlFor={`${formIdPrefix}-mobile`}
                  className="block text-[12.5px] font-medium text-[#222222] mb-0.5"
                >
                  Mobile No.
                </label>
                <input
                  id={`${formIdPrefix}-mobile`}
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => {
                    const clean = e.target.value.replace(/[^0-9]/g, '').slice(0, 10);
                    setMobile(clean);
                    if (errors.mobile) setErrors({ ...errors, mobile: undefined });
                  }}
                  placeholder="Mobile"
                  className="w-full h-[34px] rounded-[5px] border border-[#d1d5db] bg-white px-3 text-[13px] text-[#222222] placeholder:text-[#7a7a7a] focus:outline-none focus:border-[#d60c13]"
                />
                {errors.mobile && (
                  <p className="mt-0.5 text-[11px] leading-tight text-[#d60c13]">{errors.mobile}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor={`${formIdPrefix}-fullname`}
                  className="block text-[12.5px] font-medium text-[#222222] mb-0.5"
                >
                  Full Name
                </label>
                <input
                  id={`${formIdPrefix}-fullname`}
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) setErrors({ ...errors, fullName: undefined });
                  }}
                  placeholder="Enter your full name"
                  className="w-full h-[34px] rounded-[5px] border border-[#d1d5db] bg-white px-3 text-[13px] text-[#222222] placeholder:text-[#7a7a7a] focus:outline-none focus:border-[#d60c13]"
                />
                {errors.fullName && (
                  <p className="mt-0.5 text-[11px] leading-tight text-[#d60c13]">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor={`${formIdPrefix}-email`}
                  className="block text-[12.5px] font-medium text-[#222222] mb-0.5"
                >
                  Email
                </label>
                <input
                  id={`${formIdPrefix}-email`}
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors({ ...errors, email: undefined });
                  }}
                  placeholder="Enter your email"
                  className="w-full h-[34px] rounded-[5px] border border-[#d1d5db] bg-white px-3 text-[13px] text-[#222222] placeholder:text-[#7a7a7a] focus:outline-none focus:border-[#d60c13]"
                />
                {errors.email && (
                  <p className="mt-0.5 text-[11px] leading-tight text-[#d60c13]">{errors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor={`${formIdPrefix}-qualification`}
                  className="block text-[12.5px] font-medium text-[#222222] mb-0.5"
                >
                  Qualification
                </label>
                <select
                  id={`${formIdPrefix}-qualification`}
                  value={qualification}
                  onChange={(e) => {
                    setQualification(e.target.value);
                    if (errors.qualification) setErrors({ ...errors, qualification: undefined });
                  }}
                  className="w-full h-[34px] rounded-[5px] border border-[#d1d5db] bg-white px-3 text-[13px] text-[#222222] focus:outline-none focus:border-[#d60c13]"
                >
                  <option value="">Select Highest Qualification</option>
                  {QUALIFICATION_OPTIONS.map((q) => (
                    <option key={q} value={q}>
                      {q}
                    </option>
                  ))}
                </select>
                {errors.qualification && (
                  <p className="mt-0.5 text-[11px] leading-tight text-[#d60c13]">
                    {errors.qualification}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor={`${formIdPrefix}-course`}
                  className="block text-[12.5px] font-medium text-[#222222] mb-0.5"
                >
                  Course
                </label>
                <select
                  id={`${formIdPrefix}-course`}
                  value={course}
                  onChange={(e) => {
                    setCourse(e.target.value);
                    if (errors.course) setErrors({ ...errors, course: undefined });
                  }}
                  className="w-full h-[34px] rounded-[5px] border border-[#d1d5db] bg-white px-3 text-[13px] text-[#222222] focus:outline-none focus:border-[#d60c13]"
                >
                  <option value="">Select Course</option>
                  {COURSE_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                {errors.course && (
                  <p className="mt-0.5 text-[11px] leading-tight text-[#d60c13]">{errors.course}</p>
                )}
              </div>
            </div>

            <div className="pt-0.5">
              <label className="flex items-start gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => {
                    setConsent(e.target.checked);
                    if (errors.consent) setErrors({ ...errors, consent: undefined });
                  }}
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-[3px] border-gray-300 accent-[#0d6efd] cursor-pointer"
                />
                <span className="text-[11px] leading-[1.35] text-[#333333]">
                  By Clicking on submit I allow Chandigarh University to send program
                  communication on email / sms / WhatsApp etc.
                </span>
              </label>
              {errors.consent && (
                <p className="mt-0.5 text-[11px] leading-tight text-[#d60c13]">{errors.consent}</p>
              )}
            </div>

            <div className="pt-1 flex justify-center">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-[5px] bg-[#d60c13] hover:bg-[#b80a10] px-7 py-2 text-[14px] font-bold text-white cursor-pointer transition-colors disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : submitLabel}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-modal-title"
      onClick={resetAndClose}
    >
      {cardInner}
    </div>
  );
};
