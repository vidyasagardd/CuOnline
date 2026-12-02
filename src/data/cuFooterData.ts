export interface FooterProgramLink {
  label: string;
  programSlug?: string;
  courseCode?: string;
}

export interface FooterProgramCategory {
  id: string;
  title: string;
  links: FooterProgramLink[];
}

export interface FooterImportantLink {
  id: string;
  label: string;
  action:
    | { type: 'home' }
    | { type: 'blogs' }
    | { type: 'stories' }
    | { type: 'admin' }
    | { type: 'scroll'; targetId: string }
    | { type: 'detail'; detailId: string }
    | { type: 'apply'; formName: string; courseCode?: string };
}

export const WEBSITE_CONTACT_DETAILS = {
  brandName: 'Online Chandigarh',
  domain: 'chandigarhadmission.online',
  helplineDisplay: '+91 63886 03391',
  helplineTel: '+916388603391',
  whatsappNumber: '916388603391',
  email: 'onlineadmissionguid@gmail.com',
  addressLines: [
    'Chandigarh University',
    'NH-05 Chandigarh-Ludhiana',
    'Highway,',
    'Mohali, Punjab (INDIA)',
  ],
};

const COURSE_CODES = {
  BCA: '32cf113a-a383-48d3-8f3d-4ac7fd5d22a7',
  BA: '75e99af2-d5c8-43c4-9bc5-9b42320b8cce',
  MBA: '51605bf7-170e-477c-916d-6ab8bd653e80',
  BBA: 'b9a9d8e7-8ba6-40b3-a496-18b43b1fc385',
  MA: '43317054-b882-4c7f-88cd-0c327bb79a13',
  MSC: '6a4139fd-8f9a-4de7-92f6-acfd2372a81c',
  MCA: 'e65ff216-4bd8-460e-a6b9-6d1e8dca9202',
};

export const FOOTER_PROGRAM_CATEGORIES: FooterProgramCategory[] = [
  {
    id: 'ug',
    title: 'Undergraduate Programs',
    links: [
      { label: 'Online BCA Degree Program', programSlug: 'online-bca', courseCode: COURSE_CODES.BCA },
      { label: 'Online BBA Degree Program', programSlug: 'online-bba', courseCode: COURSE_CODES.BBA },
      { label: 'Online BBA in Business Analytics', courseCode: COURSE_CODES.BBA },
      {
        label: 'Online BA in Journalism and Mass Communication',
        programSlug: 'online-ba-jmc',
        courseCode: COURSE_CODES.BA,
      },
    ],
  },
  {
    id: 'pg',
    title: 'Postgraduate Programs',
    links: [
      { label: 'Online MBA', programSlug: 'online-mba', courseCode: COURSE_CODES.MBA },
      { label: 'Online MBA in Business Analytics', courseCode: COURSE_CODES.MBA },
      { label: 'Online MCA', programSlug: 'online-mca', courseCode: COURSE_CODES.MCA },
      { label: 'Online MCA in Cloud Computing', courseCode: COURSE_CODES.MCA },
      {
        label: 'Online M.Sc. in Data Science',
        programSlug: 'online-msc',
        courseCode: COURSE_CODES.MSC,
      },
      { label: 'Online M.Sc. in Mathematics', courseCode: COURSE_CODES.MSC },
      {
        label: 'Online MA in Journalism & Mass Communication',
        programSlug: 'online-ma',
        courseCode: COURSE_CODES.MA,
      },
      { label: 'Online MA in English', courseCode: COURSE_CODES.MA },
      { label: 'Online MA in Economics', courseCode: COURSE_CODES.MA },
    ],
  },
  {
    id: 'mba-spec',
    title: 'MBA Specialization',
    links: [
      { label: 'MBA in Human Resource Management (HRM)', courseCode: COURSE_CODES.MBA },
      { label: 'MBA in Marketing', courseCode: COURSE_CODES.MBA },
      { label: 'MBA in International Business (IB)', courseCode: COURSE_CODES.MBA },
      { label: 'MBA in Entrepreneurship', courseCode: COURSE_CODES.MBA },
      { label: 'MBA in Finance', courseCode: COURSE_CODES.MBA },
      { label: 'MBA in Information Technology (IT)', courseCode: COURSE_CODES.MBA },
      { label: 'MBA in Retail Management', courseCode: COURSE_CODES.MBA },
      { label: 'MBA in Operation Management', courseCode: COURSE_CODES.MBA },
      { label: 'MBA in Banking and Insurance', courseCode: COURSE_CODES.MBA },
      { label: 'MBA in Hospital Management', courseCode: COURSE_CODES.MBA },
      { label: 'MBA in Event Management', courseCode: COURSE_CODES.MBA },
      { label: 'MBA in Media Management', courseCode: COURSE_CODES.MBA },
      { label: 'MBA in Travel and Tourism Management', courseCode: COURSE_CODES.MBA },
      { label: 'MBA in Airlines & Airport Management', courseCode: COURSE_CODES.MBA },
      { label: 'MBA in Digital Marketing', courseCode: COURSE_CODES.MBA },
      { label: 'MBA in Data Science & Artificial Intelligence', courseCode: COURSE_CODES.MBA },
      { label: 'MBA in International Relations', courseCode: COURSE_CODES.MBA },
      { label: 'MBA in FinTech', courseCode: COURSE_CODES.MBA },
      { label: 'MBA in General Management', courseCode: COURSE_CODES.MBA },
      { label: 'MBA in Business Analytics', courseCode: COURSE_CODES.MBA },
      { label: 'MBA in Disaster Management', courseCode: COURSE_CODES.MBA },
      { label: 'MBA in Brand Management', courseCode: COURSE_CODES.MBA },
    ],
  },
  {
    id: 'bba-spec',
    title: 'BBA Specialization',
    links: [
      { label: 'BBA in Entrepreneurship', courseCode: COURSE_CODES.BBA },
      { label: 'BBA in Human Resource Management (HRM)', courseCode: COURSE_CODES.BBA },
      { label: 'BBA in Marketing', courseCode: COURSE_CODES.BBA },
      { label: 'BBA in International Business', courseCode: COURSE_CODES.BBA },
      { label: 'BBA in Family Business', courseCode: COURSE_CODES.BBA },
      { label: 'BBA in Digital Marketing', courseCode: COURSE_CODES.BBA },
      { label: 'BBA in Fin-Tech', courseCode: COURSE_CODES.BBA },
      { label: 'BBA in Retail and E-Commerce', courseCode: COURSE_CODES.BBA },
      { label: 'BBA in Artificial Intelligence', courseCode: COURSE_CODES.BBA },
      { label: 'BBA in HealthCare Management', courseCode: COURSE_CODES.BBA },
      { label: 'BBA in Logistics and Supply Chain Management', courseCode: COURSE_CODES.BBA },
      { label: 'BBA in Foreign Exchange Management', courseCode: COURSE_CODES.BBA },
      { label: 'BBA in Travel & Tourism Management', courseCode: COURSE_CODES.BBA },
      { label: 'BBA in Event Management', courseCode: COURSE_CODES.BBA },
      { label: 'BBA in Banking and Finance', courseCode: COURSE_CODES.BBA },
    ],
  },
  {
    id: 'mca-spec',
    title: 'MCA Specialization',
    links: [
      { label: 'MCA in Cloud Computing', courseCode: COURSE_CODES.MCA },
      { label: 'MCA in Full Stack Development', courseCode: COURSE_CODES.MCA },
      { label: 'MCA in Data Analytics', courseCode: COURSE_CODES.MCA },
      { label: 'MCA in Artificial Intelligence and Machine Learning', courseCode: COURSE_CODES.MCA },
    ],
  },
];

export const FOOTER_IMPORTANT_LINKS: FooterImportantLink[] = [
  { id: 'fl-home', label: 'Home', action: { type: 'home' } },
  { id: 'fl-about', label: 'About Us', action: { type: 'detail', detailId: 'about-cu-online' } },
  {
    id: 'fl-vision',
    label: 'Vision & Mission',
    action: { type: 'detail', detailId: 'vision-mission' },
  },
  {
    id: 'fl-apply',
    label: 'How to Apply',
    action: { type: 'detail', detailId: 'adm-how-to-apply' },
  },
  {
    id: 'fl-guidelines',
    label: 'Admission Guideline',
    action: { type: 'detail', detailId: 'adm-guidelines' },
  },
  {
    id: 'fl-ugc',
    label: 'UGC-DEB Approval',
    action: { type: 'detail', detailId: 'recognitions-approvals' },
  },
  {
    id: 'fl-online-degree',
    label: 'Online Degree',
    action: { type: 'scroll', targetId: 'programs' },
  },
  { id: 'fl-stories', label: 'Student Stories', action: { type: 'stories' } },
  {
    id: 'fl-contact',
    label: 'Contact Us',
    action: { type: 'apply', formName: 'Footer Contact Us Enquiry' },
  },
  {
    id: 'fl-ciqa',
    label: 'CIQA Report',
    action: { type: 'detail', detailId: 'recognitions-approvals' },
  },
  {
    id: 'fl-disclosure',
    label: 'Mandatory Disclosure',
    action: { type: 'detail', detailId: 'adm-policy' },
  },
];
