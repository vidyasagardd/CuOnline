import { useMemo, useRef, useState, type MouseEvent } from 'react';
import { CheckCircle2, MessageSquareText, Send, Smartphone, X } from 'lucide-react';
import { PROGRAMS_DATA } from '../data/cuolData';
import { submitStudentLead } from '../services/leadsService';

const CU_WHATSAPP_NUMBER = '916388603391';
const CU_DISPLAY_PHONE = '+91 63886 03391';
const CU_UNIVERSITY_TAG = '[CU - Online Chandigarh University]';

const QUICK_TOPICS = [
  'Please share course fees & brochure.',
  'I want to know eligibility & admission process.',
  'Please share EMI & scholarship options.',
];

interface FloatingContactWidgetProps {
  currentPageLabel: string;
}

function WhatsAppIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16.004c0 2.349.615 4.644 1.784 6.666L2.667 29.333l6.827-1.747a13.28 13.28 0 0 0 6.51 1.691h.005c7.361 0 13.324-5.972 13.324-13.333 0-3.562-1.387-6.912-3.904-9.43a13.24 13.24 0 0 0-9.425-3.847Zm7.768 18.895c-.325.918-1.908 1.755-2.648 1.86-.676.098-1.532.14-2.473-.158-.57-.182-1.302-.426-2.238-.833-3.937-1.7-6.507-5.676-6.704-5.939-.197-.263-1.6-2.129-1.6-4.06 0-1.932 1.012-2.882 1.372-3.275.36-.393.786-.491 1.048-.491.262 0 .524.003.753.014.242.012.566-.092.885.675.327.786 1.113 2.719 1.211 2.916.098.197.163.427.032.689-.13.263-.196.427-.392.656-.197.23-.413.513-.59.689-.196.197-.4.41-.172.804.229.393 1.018 1.681 2.186 2.724 1.501 1.339 2.767 1.754 3.16 1.95.393.197.622.164.851-.099.23-.262.982-1.147 1.244-1.541.262-.393.524-.328.884-.197.36.132 2.292 1.081 2.685 1.278.393.197.655.295.753.459.098.164.098.951-.227 1.869Z" />
    </svg>
  );
}

export function FloatingContactWidget({ currentPageLabel }: FloatingContactWidgetProps) {
  const [chatOpen, setChatOpen] = useState(false);
  const [visitorName, setVisitorName] = useState('');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [selectedProgram, setSelectedProgram] = useState('');
  const [messageText, setMessageText] = useState('');
  const [validationError, setValidationError] = useState('');
  const [sentNotice, setSentNotice] = useState<'whatsapp' | 'sms' | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const pagePath =
    typeof window !== 'undefined' ? window.location.pathname || '/' : '/';

  const directWhatsAppUrl = useMemo(() => {
    const lines = [
      `*${CU_UNIVERSITY_TAG}*`,
      'Hello CU Admissions Team, I want to enquire about Online Chandigarh University programs.',
      `Source Page: ${currentPageLabel || pagePath}`,
    ];
    return `https://wa.me/${CU_WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
  }, [currentPageLabel, pagePath]);

  const formattedCustomMessage = useMemo(() => {
    const cleanName = visitorName.trim() || 'Website Visitor';
    const cleanPhone = visitorPhone.replace(/\D/g, '').slice(0, 10);
    const cleanProgram = selectedProgram.trim() || 'General Enquiry';
    const cleanMsg = messageText.trim();
    const lines = [
      CU_UNIVERSITY_TAG,
      'University: Online Chandigarh University (CU)',
      `Source Page: ${currentPageLabel || pagePath}`,
      `Name: ${cleanName}`,
      ...(cleanPhone ? [`Phone: ${cleanPhone}`] : []),
      `Program: ${cleanProgram}`,
      `Message: ${cleanMsg}`,
    ];
    return lines.join('\n');
  }, [visitorName, visitorPhone, selectedProgram, messageText, currentPageLabel, pagePath]);

  const customWhatsAppUrl = useMemo(
    () => `https://wa.me/${CU_WHATSAPP_NUMBER}?text=${encodeURIComponent(formattedCustomMessage)}`,
    [formattedCustomMessage]
  );

  const customSmsUrl = useMemo(
    () => `sms:+${CU_WHATSAPP_NUMBER}?body=${encodeURIComponent(formattedCustomMessage)}`,
    [formattedCustomMessage]
  );

  const handleSendAttempt = (channel: 'whatsapp' | 'sms', e: MouseEvent<HTMLAnchorElement>) => {
    if (!messageText.trim()) {
      e.preventDefault();
      setValidationError('Please enter your message before sending.');
      textareaRef.current?.focus();
      return;
    }
    setValidationError('');
    setSentNotice(channel);

    const cleanPhone = visitorPhone.replace(/\D/g, '').slice(0, 10);
    if (/^[6-9]\d{9}$/.test(cleanPhone)) {
      const cleanName = visitorName.trim();
      void submitStudentLead({
        fullName: cleanName.length >= 2 ? cleanName : 'WhatsApp Visitor',
        mobile: cleanPhone,
        email: 'whatsapp-chat@onlinecu.in',
        course: selectedProgram.trim() || 'General Enquiry',
        consent: true,
        sourceContext: {
          sourceType: 'website',
          sourcePage: pagePath,
          formName:
            channel === 'whatsapp' ? 'Floating WhatsApp Chat Widget' : 'Floating SMS Chat Widget',
        },
      }).catch(() => {
        // Non-blocking background lead capture
      });
    }
  };

  return (
    <div className="fixed right-3 sm:right-6 bottom-14 sm:bottom-6 z-40 flex flex-col items-end gap-3">
      {/* Expandable Direct Message / Chat Box */}
      {chatOpen && (
        <div
          role="dialog"
          aria-label="CU Online Admissions Chat & Message"
          className="w-[calc(100vw-1.5rem)] sm:w-[360px] rounded-2xl border border-gray-200 bg-white shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="bg-[#0e1b33] px-4 py-3.5 text-white flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-bold leading-snug truncate">
                CU Online Admissions Chat
              </p>
              <p className="text-[11px] text-slate-300 truncate">
                Online Chandigarh University · {CU_DISPLAY_PHONE}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setChatOpen(false);
                setValidationError('');
              }}
              aria-label="Close chat box"
              className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-3 bg-white">
            {sentNotice ? (
              <div className="py-4 text-center space-y-3">
                <div className="w-11 h-11 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-gray-900">
                    CU University Message Ready
                  </p>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Your message tagged with <strong>CU University</strong> has been opened in{' '}
                    {sentNotice === 'whatsapp' ? 'WhatsApp' : 'Messages'} for{' '}
                    <span className="tabular-nums font-medium">{CU_DISPLAY_PHONE}</span>.
                  </p>
                </div>
                <div className="flex items-center justify-center gap-2 pt-1">
                  <a
                    href={sentNotice === 'whatsapp' ? customWhatsAppUrl : customSmsUrl}
                    target={sentNotice === 'whatsapp' ? '_blank' : undefined}
                    rel={sentNotice === 'whatsapp' ? 'noopener noreferrer' : undefined}
                    className="px-3.5 py-2 rounded-lg bg-[#25D366] hover:bg-[#1fb958] text-white text-xs font-bold transition-colors"
                  >
                    Open Again
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSentNotice(null);
                      setMessageText('');
                    }}
                    className="px-3.5 py-2 rounded-lg border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    New Message
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                    placeholder="Your Name (Optional)"
                    aria-label="Your Name"
                    className="w-full h-9 rounded-lg border border-gray-300 px-3 text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#d01d21]"
                  />
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={visitorPhone}
                    onChange={(e) => setVisitorPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="Mobile No. (Optional)"
                    aria-label="Mobile Number"
                    className="w-full h-9 rounded-lg border border-gray-300 px-3 text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#d01d21]"
                  />
                  <select
                    value={selectedProgram}
                    onChange={(e) => setSelectedProgram(e.target.value)}
                    aria-label="Select CU Program"
                    className="sm:col-span-2 w-full h-9 rounded-lg border border-gray-300 px-2.5 text-xs text-gray-800 bg-white focus:outline-none focus:border-[#d01d21]"
                  >
                    <option value="">Select Program (Optional)</option>
                    {PROGRAMS_DATA.map((p) => (
                      <option key={p.id} value={p.course}>
                        {p.course}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {QUICK_TOPICS.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => {
                        setMessageText(topic);
                        setValidationError('');
                      }}
                      className="text-left text-[11px] font-medium px-2.5 py-1 rounded-md border border-gray-200 bg-gray-50 hover:border-[#d01d21]/50 hover:bg-red-50/40 text-gray-700 cursor-pointer transition-colors"
                    >
                      {topic}
                    </button>
                  ))}
                </div>

                <div>
                  <textarea
                    ref={textareaRef}
                    rows={3}
                    value={messageText}
                    onChange={(e) => {
                      setMessageText(e.target.value);
                      if (validationError) setValidationError('');
                    }}
                    placeholder="Write your message for CU Online Admissions..."
                    aria-label="Message for CU Online Admissions"
                    className="w-full rounded-lg border border-gray-300 p-2.5 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#d01d21] resize-none"
                  />
                  {validationError && (
                    <p className="mt-1 text-[11px] font-medium text-red-600">
                      {validationError}
                    </p>
                  )}
                  <p className="mt-1 text-[11px] text-gray-500">
                    Tagged automatically as <strong>CU University</strong> on WhatsApp ({CU_DISPLAY_PHONE}).
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                  <a
                    href={customWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => handleSendAttempt('whatsapp', e)}
                    className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-lg bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-bold transition-colors whitespace-nowrap"
                  >
                    <Send className="w-3.5 h-3.5 shrink-0" />
                    <span>Send on WhatsApp</span>
                  </a>
                  <a
                    href={customSmsUrl}
                    onClick={(e) => handleSendAttempt('sms', e)}
                    className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-lg bg-[#0e1b33] hover:bg-[#16294b] text-white text-xs font-bold transition-colors whitespace-nowrap"
                  >
                    <Smartphone className="w-3.5 h-3.5 shrink-0" />
                    <span>Normal Message</span>
                  </a>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Right-Side Stacked Floating Icons: WhatsApp + Normal Chat/Message */}
      <div className="flex flex-col items-end gap-2.5">
        <a
          href={directWhatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp CU Online University (+91 6388603391)"
          title="WhatsApp CU Online (+91 63886 03391)"
          className="group relative h-12 w-12 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white shadow-lg flex items-center justify-center transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2"
        >
          <WhatsAppIcon className="w-6 h-6" />
          <span className="pointer-events-none hidden sm:block absolute right-14 whitespace-nowrap rounded-md bg-gray-900 px-2.5 py-1 text-[11px] font-medium text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100">
            WhatsApp CU Online
          </span>
        </a>

        <button
          type="button"
          onClick={() => {
            setChatOpen((prev) => !prev);
            setValidationError('');
          }}
          aria-label="Chat & Normal Message with CU Online (+91 6388603391)"
          aria-expanded={chatOpen}
          title="Chat / Normal Message"
          className="group relative h-12 w-12 rounded-full bg-[#d01d21] hover:bg-[#b5171b] text-white shadow-lg flex items-center justify-center transition-transform duration-150 hover:scale-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d01d21] focus-visible:ring-offset-2"
        >
          {chatOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <MessageSquareText className="w-5 h-5" />
          )}
          <span className="pointer-events-none hidden sm:block absolute right-14 whitespace-nowrap rounded-md bg-gray-900 px-2.5 py-1 text-[11px] font-medium text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100">
            Chat / Message CU
          </span>
        </button>
      </div>
    </div>
  );
}
