export interface BannerItem {
  id: number;
  image: string;
  type: 'desktop' | 'mobile';
}

export interface AccreditationItem {
  id: number;
  title: string;
  subtitle: string;
  image: string;
}

export interface ProgramItem {
  id: number;
  course: string;
  courseCode: string;
  duration: string;
  fees: string;
  approvedBy: string;
  courseImg: string;
}

export interface WhyPursueItem {
  id: number;
  title: string;
  description: string;
  icon: string;
}

export interface SampleCertificateData {
  id: number;
  title: string;
  subtitle: string;
  advantages: string[];
  certificateImg: string;
}

export interface CompanyLogoItem {
  id: number;
  logo: string;
  name: string;
}

export interface AdmissionStepItem {
  id: number;
  title: string;
  description: string;
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
}

export const UNIVERSITY_INFO = {
  id: 6,
  name: 'Online Chandigarh',
  url: 'online-chandigarh',
  logo: '/cuol/1763121741663_cu-online.webp',
  favicon: '/cuol/1763121741663_Chandigarh University logo.webp',
  metaTitle: 'Online Chandigarh',
  metaDescription:
    'Explore Online Chandigarh University—UGC-approved online degrees designed for flexible learning, expert faculty, and strong career support. Apply now to upgrade your future.',
};

export const BANNER_DATA: BannerItem[] = [
  {
    id: 29,
    image: '/cuol/1763121759320_Chandigarh University mobile.webp',
    type: 'mobile',
  },
  {
    id: 30,
    image: '/cuol/1782740446749_chandigarh-university.webp',
    type: 'desktop',
  },
];

export const ACCREDITATION_DATA: AccreditationItem[] = [
  {
    id: 46,
    title: 'National Institutional Ranking Framework',
    subtitle: '',
    image: '/cuol/1763122045276_NIRF.jpg.webp',
  },
  {
    id: 47,
    title: 'QS World University Ranking',
    subtitle: '',
    image: '/cuol/1763122045276_QS-2025.webp',
  },
  {
    id: 48,
    title: 'University Grants Commission',
    subtitle: '',
    image: '/cuol/1763122045275_UGC.webp',
  },
  {
    id: 49,
    title: 'National Assessment and Accreditation Council',
    subtitle: '',
    image: '/cuol/1763122045277_NAAC-A-2.jpg.webp',
  },
  {
    id: 50,
    title: 'Harvard Business Publishing Education',
    subtitle: '',
    image: '/cuol/1763122045276_harvard-bp-logo.webp',
  },
  {
    id: 51,
    title: 'World Education Services',
    subtitle: '',
    image: '/cuol/1763122045276_WES-2.jpg.webp',
  },
];

export const PROGRAMS_DATA: ProgramItem[] = [
  {
    id: 38,
    course: 'Bachelor of Computer Applications',
    courseCode: '32cf113a-a383-48d3-8f3d-4ac7fd5d22a7',
    duration: '3 Years',
    fees: ' ₹ 1,77,000',
    approvedBy: 'UGC, NIRF, NAAC ',
    courseImg: '/cuol/1763123636607_BCA.webp',
  },
  {
    id: 39,
    course: 'Bachelor of Arts',
    courseCode: '75e99af2-d5c8-43c4-9bc5-9b42320b8cce',
    duration: '3 Years',
    fees: ' ₹ 1,75,002',
    approvedBy: 'UGC, NIRF, NAAC ',
    courseImg: '/cuol/1763123636608_online-ba-jmc.webp',
  },
  {
    id: 40,
    course: 'Master of Business Administration',
    courseCode: '51605bf7-170e-477c-916d-6ab8bd653e80',
    duration: '2 Years',
    fees: ' ₹ 2,20,000',
    approvedBy: 'UGC, NIRF, NAAC ',
    courseImg: '/cuol/1763123636608_MBA.webp',
  },
  {
    id: 41,
    course: 'Bachelor of Business Administration ',
    courseCode: 'b9a9d8e7-8ba6-40b3-a496-18b43b1fc385',
    duration: '3 Years',
    fees: ' ₹ 1,75,002',
    approvedBy: 'UGC, NIRF, NAAC ',
    courseImg: '/cuol/1763123636607_BBA.webp',
  },
  {
    id: 42,
    course: 'Master of Arts',
    courseCode: '43317054-b882-4c7f-88cd-0c327bb79a13',
    duration: '2 Years',
    fees: ' ₹ 1,45,000',
    approvedBy: 'UGC, NIRF, NAAC ',
    courseImg: '/cuol/1763123636608_MA.webp',
  },
  {
    id: 43,
    course: 'Master of Science',
    courseCode: '6a4139fd-8f9a-4de7-92f6-acfd2372a81c',
    duration: '2 Years',
    fees: ' ₹ 1,46,668',
    approvedBy: 'UGC, NIRF, NAAC ',
    courseImg: '/cuol/1763123636609_MSC.webp',
  },
  {
    id: 44,
    course: 'Master of Computer Applications',
    courseCode: 'e65ff216-4bd8-460e-a6b9-6d1e8dca9202',
    duration: '2 Years',
    fees: ' ₹ 1,55,000',
    approvedBy: 'UGC, NIRF, NAAC ',
    courseImg: '/cuol/1763123636608_MCA.webp',
  },
];

export const ENQUIRY_COURSES: Record<string, string> = {
  '75e99af2-d5c8-43c4-9bc5-9b42320b8cce': 'BA',
  'b9a9d8e7-8ba6-40b3-a496-18b43b1fc385': 'BBA',
  '32cf113a-a383-48d3-8f3d-4ac7fd5d22a7': 'BCA',
  '43317054-b882-4c7f-88cd-0c327bb79a13': 'MA',
  '51605bf7-170e-477c-916d-6ab8bd653e80': 'MBA',
  'e65ff216-4bd8-460e-a6b9-6d1e8dca9202': 'MCA',
  '6a4139fd-8f9a-4de7-92f6-acfd2372a81c': 'MSC',
};

export const WHY_PURSUE_DATA: WhyPursueItem[] = [
  {
    id: 21,
    title: 'Interactive Industry Expert Sessions',
    description:
      'Engage in real-time discussions with industry leaders to gain invaluable industry insights.',
    icon: '/cuol/1763123836949_besocial_1_1db313ae01.webp',
  },
  {
    id: 22,
    title: 'UGC Entitled Programs',
    description:
      'Recognition by the UGC, India is a stamp of approval for the credibility, quality & acceptance of CU Online degrees.',
    icon: '/cuol/1763123836948_download (2).webp',
  },
  {
    id: 23,
    title: 'Affordable & Flexible Fee Structure',
    description:
      'Affordable fee structure augmented by scholarships & discounts where students can book their seat by paying just ₹10,000',
    icon: '/cuol/1763123836949_download (1).webp',
  },
  {
    id: 24,
    title: 'World Class Learning Management System(LMS)',
    description:
      'Get access to our advanced learning platform that facilitates a seamless learning experience',
    icon: '/cuol/1763123836950_Experienced faculty & mentors.webp',
  },
];

export const SAMPLE_CERTIFICATE_DATA: SampleCertificateData = {
  id: 6,
  title: 'Online Chandigarh University Sample Certificate',
  subtitle: 'Get a UGC-Entitled Globally Recognized Degree',
  advantages: [
    'UGC-Entitled',
    'Universally Accepted in India and Abroad',
    'Degrees from a Globally Ranked University',
  ],
  certificateImg: '/cuol/1763124053021_chandigarh-university-sample-certificate.webp',
};

export const COMPANY_LOGOS_DATA: CompanyLogoItem[] = [
  { id: 79, logo: '/cuol/1763124031884_ZOMATO.webp', name: 'Zomato' },
  { id: 80, logo: '/cuol/1763124031884_GOOGLE.webp', name: 'Google' },
  { id: 81, logo: '/cuol/1763124031884_COGNIZANT.webp', name: 'Cognizant' },
  { id: 82, logo: '/cuol/1763124031883_AMAZON.webp', name: 'Amazon' },
  { id: 83, logo: '/cuol/1763124031884_HCL.webp', name: 'HCL' },
  { id: 84, logo: '/cuol/1763124031884_FLIPKART.webp', name: 'Flipkart' },
  { id: 85, logo: '/cuol/1763124031884_ACCENTURE.webp', name: 'Accenture' },
  { id: 86, logo: '/cuol/1763124031885_INFOSYS.webp', name: 'Infosys' },
  { id: 87, logo: '/cuol/1763124031884_HP.webp', name: 'HP' },
];

export const ADMISSION_STEPS_DATA: AdmissionStepItem[] = [
  {
    id: 29,
    title: 'Registration',
    description: 'Sign up and pay the initial registration fee.',
  },
  {
    id: 30,
    title: 'Online Application',
    description:
      'Complete the application form with the required details, upload all necessary documents, and pay the applicable program fee.',
  },
  {
    id: 31,
    title: 'Provisional Registration & LMS Access',
    description:
      'Receive provisional student registration & access to the Learning Management System (LMS). Login credentials are shared via email.',
  },
  {
    id: 32,
    title: 'Document Verification & Admission Confirmation',
    description:
      'Submitted documents are reviewed by the admissions team. Upon successful verification, admission is formally confirmed.',
  },
];

export const FAQS_DATA: FaqItem[] = [
  {
    id: 35,
    question: 'How does online learning with Chandigarh University Online work?',
    answer:
      'Our online learning platform provides students with access to course materials, video lectures, webinars, etc. through an Advanced Learning Management System. With this facility, students can engage with their studies at their own pace and convenience, accessing resources from anywhere and anytime.',
  },
  {
    id: 36,
    question: 'What is Chandigarh University Online?',
    answer:
      "Chandigarh University Online is the online learning platform of Chandigarh University that was created to help learners from around the world with an equal opportunity to attain online education as it is available to any regular student with more flexibility and convenience. In today's time, the Centre of Distance and Online Education (CDOE) is known to not only help students with the complexity of digitalisation but also prepare them for global workspaces.",
  },
  {
    id: 37,
    question: 'Can I take the examination from anywhere?',
    answer: 'Yes, online proctored examinations will be conducted.',
  },
  {
    id: 38,
    question: 'Is attendance for live online sessions mandatory?',
    answer:
      'Not mandatory but essential. You are required to have a minimum participation of 75% in all the activities.',
  },
];
