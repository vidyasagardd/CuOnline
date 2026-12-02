export interface WhyChooseOfficialColumn {
  id: string;
  title: string;
  iconKey:
    | 'ugc'
    | 'hbpe'
    | 'support'
    | 'expert'
    | 'career'
    | 'faculty'
    | 'affordable'
    | 'lms';
  bullets: string[];
}

export interface OfficialRankingHighlightCard {
  id: string;
  eyebrow: string;
  headline: string;
  description: string;
  logo: string;
  logoAlt: string;
  variant: 'cream' | 'photo';
  bgPhoto?: string;
}

export interface StandardMetricCard {
  id: string;
  metric: string;
  description: string;
  iconKey: 'globe' | 'video' | 'masterclass' | 'alumni' | 'international';
}

export interface EmpoweredStoryCard {
  id: string;
  title: string;
  learnerName: string;
  program: string;
  role: string;
  quote: string;
  thumbnail: string;
  courseCode?: string;
}

export interface CareerServiceCard {
  id: string;
  title: string;
  iconKey: 'placement' | 'linkedin' | 'internship' | 'resume' | 'mock' | 'coaching';
}

export interface AlumniCompanyTile {
  id: string;
  name: string;
  logoImg?: string;
  brandColor?: string;
  subtitle?: string;
}

export interface LmsPillarCard {
  id: string;
  title: string;
  image: string;
  bullets: string[];
}

export interface SupportServiceCard {
  id: string;
  title: string;
  description: string;
  iconKey: 'clock' | 'ticket' | 'call' | 'mentor' | 'portal' | 'docs';
}

export interface AddedValueCard {
  id: string;
  title: string;
  iconKey: 'workshops' | 'networking' | 'certifications' | 'placement';
  bullets: string[];
}

export interface ExcellenceFeatureCard {
  id: string;
  title: string;
  description: string;
  iconKey: 'pace' | 'career' | 'mentorship';
}

export interface FacultyProfile {
  id: string;
  name: string;
  initials: string;
  credential: string;
  bio: string;
  accentColor: string;
}

export const GENERATED_CU_ASSETS = {
  naacStudents: '/src/assets/images/cu_naac_students_1796205254361.jpg',
  careerMentor: '/src/assets/images/cu_career_mentor_1796205253447.jpg',
  campusArchitecture: '/src/assets/images/cu_campus_architecture_1796205254913.jpg',
  lmsStudy: '/src/assets/images/cu_lms_study_1796205255429.jpg',
  valueSmartphone: '/src/assets/images/cu_value_smartphone_1796205255674.jpg',
  featuresStudent: '/src/assets/images/cu_features_student_1796205256311.jpg',
};

export const WES_BANNER_COPY = {
  title: 'WES Recognized Programs',
  description:
    'Aligned with international standards, making it a preferred choice for students aiming for global careers.',
};

export const WHY_CHOOSE_OFFICIAL_COLUMNS: WhyChooseOfficialColumn[] = [
  {
    id: 'ugc-entitled',
    title: 'UGC Entitled Programs:',
    iconKey: 'ugc',
    bullets: [
      'Recognition by the UGC, India is a stamp of approval for the credibility, quality & acceptance of CU Online degrees.',
      'CU Online degree is held in high regard by academicians & corporate leaders across the globe.',
    ],
  },
  {
    id: 'hbpe-kpmg',
    title: 'HBPE & KPMG Empowered Courses',
    iconKey: 'hbpe',
    bullets: [
      'Backed by prestigious universities and institutions our curriculum is at par with globally renowned industry-relevant courses.',
      'You get VIP access to world-class resources and insights from renowned industry stalwarts and global faculties staying at distant places.',
    ],
  },
  {
    id: 'support-ondemand',
    title: '24x7 Learner Support + On-Demand Examination',
    iconKey: 'support',
    bullets: [
      'Our comprehensive online infrastructure allows students to access resources, assistance, guidance at their convenience.',
      'On Demand Examination facility allows students seek freedom to schedule when they are ready for the examination.',
    ],
  },
  {
    id: 'industry-expert',
    title: 'Interactive Industry Expert Sessions',
    iconKey: 'expert',
    bullets: [
      'Engage in real-time discussions with industry leaders to gain invaluable industry insights.',
      'Regular interactive experience builds confidence & enhances practical know-how.',
    ],
  },
  {
    id: 'career-placement',
    title: 'Career & Placement Assistance',
    iconKey: 'career',
    bullets: [
      'Access to networking opportunities, internships, & job placements through industry partnerships.',
      'Support & guidance in career advancement, resume building & interview preparation.',
    ],
  },
  {
    id: 'globally-acclaimed-faculty',
    title: 'Globally Acclaimed Faculty',
    iconKey: 'faculty',
    bullets: [
      'Learn from acclaimed professionals with vast expertise, ensuring a rich & insightful learning experience.',
      'Gain overall perspectives & practical exposure guided by seasoned academicians and global mentors.',
    ],
  },
  {
    id: 'affordable-flexible-fee',
    title: 'Affordable & Flexible Fee Structure',
    iconKey: 'affordable',
    bullets: [
      'Affordable fee structure augmented by scholarships & discounts where students can book their seat by paying just ₹10,000.',
      'Easy semester-wise fee plans and EMI flexibility tailored for students and working professionals.',
    ],
  },
  {
    id: 'world-class-lms',
    title: 'World Class Learning Management System(LMS)',
    iconKey: 'lms',
    bullets: [
      'Get access to our advanced learning platform that facilitates a seamless learning experience.',
      'Personalise your learning path & access recorded lectures, e-books, and live classes anytime.',
    ],
  },
];

export const OFFICIAL_RANKING_CARDS: OfficialRankingHighlightCard[] = [
  {
    id: 'ugc-ol',
    eyebrow: 'ENTITLED',
    headline: 'ONLINE LEARNING (OL)',
    description: 'Degree Programs entitled by UGC.',
    logo: '/cuol/1763122045275_UGC.webp',
    logoAlt: 'UGC Entitled Programs',
    variant: 'cream',
  },
  {
    id: 'naac-top5',
    eyebrow: 'RANKED AMONGST',
    headline: 'TOP 5%',
    description: 'NAAC A+ Accredited Universities of India',
    logo: '/cuol/1763122045277_NAAC-A-2.jpg.webp',
    logoAlt: 'NAAC Grade A+ Accredited University',
    variant: 'photo',
    bgPhoto: GENERATED_CU_ASSETS.naacStudents,
  },
  {
    id: 'qs-rank-1',
    eyebrow: 'RANKED',
    headline: '#1',
    description: 'Among Top Private Indian Universities in QS World Rankings 2024',
    logo: '/cuol/1763122045276_QS-2025.webp',
    logoAlt: 'QS World University Rankings',
    variant: 'cream',
  },
  {
    id: 'nirf-top20',
    eyebrow: 'RANKED AMONG',
    headline: 'TOP 20',
    description: 'Leading Universities of India in NIRF Rankings',
    logo: '/cuol/1763122045276_NIRF.jpg.webp',
    logoAlt: 'NIRF Ranked University',
    variant: 'photo',
    bgPhoto: GENERATED_CU_ASSETS.campusArchitecture,
  },
  {
    id: 'wes-recognized',
    eyebrow: 'RECOGNIZED BY',
    headline: 'WES',
    description: 'International degree equivalency recognized across USA, Canada & global employers.',
    logo: '/cuol/1763122045276_WES-2.jpg.webp',
    logoAlt: 'WES Recognized Credentials',
    variant: 'cream',
  },
  {
    id: 'harvard-hbpe',
    eyebrow: 'EMPOWERED BY',
    headline: 'HARVARD (HBPE)',
    description: 'Global case studies & Harvard Business Publishing Education certified modules.',
    logo: '/cuol/1763122045276_harvard-bp-logo.webp',
    logoAlt: 'Harvard Business Publishing Education',
    variant: 'photo',
    bgPhoto: GENERATED_CU_ASSETS.lmsStudy,
  },
];

export const SETTING_STANDARDS_METRICS: StandardMetricCard[] = [
  {
    id: 'students-reach',
    metric: '25000+',
    description: 'Students from 28 Indian states, 8UT & 54+ countries',
    iconKey: 'globe',
  },
  {
    id: 'live-repository',
    metric: '4000+',
    description:
      'Live session repository on case studies, industry reports, & scholarly articles',
    iconKey: 'video',
  },
  {
    id: 'master-classes',
    metric: '1000+',
    description: 'Master Classes, Industry experts sessions & Leadership talks',
    iconKey: 'masterclass',
  },
  {
    id: 'alumni-leaders',
    metric: '800+',
    description: 'Alumni in leadership positions across the globe',
    iconKey: 'alumni',
  },
  {
    id: 'international-students',
    metric: '2500+',
    description: 'International students from 54+ countries & 100+ ethnicities',
    iconKey: 'international',
  },
];

export const EMPOWERED_STORY_CARDS: EmpoweredStoryCard[] = [
  {
    id: 'proud-parent-moment',
    title: '"Proud Parent Moment"',
    learnerName: 'Vaibhav Agarwal & Family',
    program: 'Online MBA · Income Tax Department Officer',
    role: 'DEO in Income Tax Department',
    quote:
      'Pursuing an online MBA from CU-Online was a skill-developing journey that helped me balance full-time government duties with structured weekend live sessions and proud family milestones at convocation.',
    thumbnail: GENERATED_CU_ASSETS.naacStudents,
    courseCode: '51605bf7-170e-477c-916d-6ab8bd653e80',
  },
  {
    id: 'mothers-success-story',
    title: '"A Mother\'s Success Story"',
    learnerName: 'Jyotsna Bhatia',
    program: 'Online MA JMC · Director',
    role: 'Director & Working Parent',
    quote:
      'For students balancing full-time work and family obligations, flexibility is paramount. Chandigarh University Online empowered me to learn at my own pace and earn my postgraduate degree with confidence.',
    thumbnail: GENERATED_CU_ASSETS.featuresStudent,
    courseCode: '43317054-b882-4c7f-88cd-0c327bb79a13',
  },
  {
    id: 'executive-mba-leap',
    title: '"Executive Career Leap"',
    learnerName: 'Sandhya Ashok Vaishya',
    program: 'Online MBA · Chief Executive Officer',
    role: 'Chief Executive Officer (CEO)',
    quote:
      'My online MBA experience at CU-Online focused on cultivating real-life leadership capabilities through Harvard-style case studies and continuous mentorship.',
    thumbnail: GENERATED_CU_ASSETS.lmsStudy,
    courseCode: '51605bf7-170e-477c-916d-6ab8bd653e80',
  },
  {
    id: 'tech-developer-journey',
    title: '"From Learner to Tech Lead"',
    learnerName: 'Sarvesh Joglekar',
    program: 'Online BCA · Senior Developer',
    role: 'Senior Software Developer',
    quote:
      'I mastered modern computer applications and production programming workflows in Online BCA with supportive instructors and practical hands-on projects.',
    thumbnail: GENERATED_CU_ASSETS.valueSmartphone,
    courseCode: '32cf113a-a383-48d3-8f3d-4ac7fd5d22a7',
  },
];

export const CAREER_SERVICE_CARDS: CareerServiceCard[] = [
  {
    id: 'placement-support',
    title: 'End-to-End Placement Support',
    iconKey: 'placement',
  },
  {
    id: 'linkedin-masterclass',
    title: 'LinkedIn Masterclass',
    iconKey: 'linkedin',
  },
  {
    id: 'internship-support',
    title: 'Internship Support',
    iconKey: 'internship',
  },
  {
    id: 'resume-workshops',
    title: 'Resume Writing Workshops',
    iconKey: 'resume',
  },
  {
    id: 'mock-interviews',
    title: 'Mock Interviews',
    iconKey: 'mock',
  },
  {
    id: 'career-coaching',
    title: 'Career Coaching Sessions',
    iconKey: 'coaching',
  },
];

export const ALUMNI_WORK_AT_COMPANIES: AlumniCompanyTile[] = [
  { id: 'watchguard', name: 'WatchGuard', brandColor: '#1f2937' },
  { id: 'google', name: 'Google', logoImg: '/cuol/1763124031884_GOOGLE.webp' },
  { id: 'amazon', name: 'Amazon', logoImg: '/cuol/1763124031883_AMAZON.webp' },
  { id: 'flipkart', name: 'Flipkart', logoImg: '/cuol/1763124031884_FLIPKART.webp' },
  { id: 'hp', name: 'Hewlett Packard', logoImg: '/cuol/1763124031884_HP.webp' },
  {
    id: 'directi',
    name: 'Directi',
    brandColor: '#111827',
    subtitle: 'Intelligent People. Uncommon Ideas.',
  },
  { id: 'john-deere', name: 'JOHN DEERE', brandColor: '#15803d' },
  { id: 'schindler', name: 'Schindler', brandColor: '#dc2626' },
  { id: 'dell', name: 'DELL', brandColor: '#0284c7' },
  { id: 'cognizant', name: 'Cognizant', logoImg: '/cuol/1763124031884_COGNIZANT.webp' },
  { id: 'vmware', name: 'vmware', brandColor: '#4b5563' },
  { id: 'hitachi', name: 'HITACHI', brandColor: '#1f2937' },
  { id: 'zomato', name: 'Zomato', logoImg: '/cuol/1763124031884_ZOMATO.webp' },
  { id: 'sapient', name: 'Sapient', brandColor: '#b91c1c' },
  { id: 'tafe', name: 'TAFE', brandColor: '#dc2626' },
  { id: 'newgen', name: 'NEWGEN', brandColor: '#1e3a8a' },
  {
    id: 'itc-infotech',
    name: 'ITC INFOTECH',
    brandColor: '#3b0764',
    subtitle: 'Business-friendly Solutions',
  },
  { id: 'hcl', name: 'HCL', logoImg: '/cuol/1763124031884_HCL.webp' },
  { id: 'godrej', name: 'Godrej', brandColor: '#be185d' },
  { id: 'radisson-blu', name: 'Radisson Blu', brandColor: '#1e3a8a' },
  {
    id: 'the-grand',
    name: 'THE GRAND',
    brandColor: '#374151',
    subtitle: 'NEW DELHI',
  },
  { id: 'emerson', name: 'EMERSON', brandColor: '#0369a1' },
  { id: 'everest', name: 'EVEREST', brandColor: '#dc2626' },
  {
    id: 'allengers',
    name: 'Allengers',
    brandColor: '#0284c7',
    subtitle: 'Passion for excellence',
  },
];

export const LMS_EXPERIENCE_PILLARS: LmsPillarCard[] = [
  {
    id: 'personalized-virtual-learning',
    title: 'Personalized Virtual Learning',
    image: GENERATED_CU_ASSETS.lmsStudy,
    bullets: [
      'Customized learning paths based on student performance',
      'Personalized & dedicated support from instructors',
      'Self-assessment tools for tracking progress',
    ],
  },
  {
    id: 'interactive-learning-environment',
    title: 'Interactive Learning Environment',
    image: GENERATED_CU_ASSETS.naacStudents,
    bullets: [
      'Group projects & assignments for collaborative learning experiences',
      'Interactive quizzes & assessments for immediate feedback',
      'Discussion forums for peer-to-peer interaction',
    ],
  },
  {
    id: 'flexible-virtual-classrooms',
    title: 'Flexible Virtual Classrooms',
    image: '/cuol/1763123636607_BCA.webp',
    bullets: [
      'Study on-the-go using mobile-friendly platforms',
      'On-demand examination for convenience & balance',
      'Ebooks, Recorded lectures, video sessions accessible anytime',
    ],
  },
  {
    id: 'user-friendly-learning-space',
    title: 'User-Friendly Learning Space',
    image: '/cuol/1763123636608_MBA.webp',
    bullets: [
      'User-friendly interface for easy navigation & exploration',
      'Centralized repository for lectures & notes',
      'Interactive tools & platforms integrated with LMS',
    ],
  },
];

export const AI_SUPPORT_SERVICES: SupportServiceCard[] = [
  {
    id: 'instant-query-24x7',
    title: 'Instant Query Resolution, 24x7',
    description:
      'Get quick answers to your course, fees, and deadline-related queries anytime, with round-the-clock support.',
    iconKey: 'clock',
  },
  {
    id: 'easy-ticketing',
    title: 'Easy Ticketing System',
    description:
      'Raise concerns via email or web portal and track responses seamlessly.',
    iconKey: 'ticket',
  },
  {
    id: 'quick-call-support',
    title: 'Quick Call Support',
    description: 'Connect directly with experts for personalized assistance.',
    iconKey: 'call',
  },
  {
    id: 'dedicated-academic-mentor',
    title: 'Dedicated Academic Mentors',
    description:
      'One-on-one guidance from admission onboarding through coursework and final project submission.',
    iconKey: 'mentor',
  },
  {
    id: 'live-alerts-portal',
    title: 'Real-Time Portal Alerts',
    description:
      'Stay updated on live weekend sessions, internal assessment dates, and exam slots.',
    iconKey: 'portal',
  },
  {
    id: 'document-digilocker-help',
    title: 'Smooth Document & Exam Help',
    description:
      'Step-by-step support for ABC ID creation, document verification, and on-demand exam scheduling.',
    iconKey: 'docs',
  },
];

export const DEGREE_ADDED_VALUE_CARDS: AddedValueCard[] = [
  {
    id: 'customized-workshops',
    title: 'Customized Workshops:',
    iconKey: 'workshops',
    bullets: [
      'Expert-led online workshops tailored for skill enhancement.',
      'Keeps you updated with latest industry trends.',
    ],
  },
  {
    id: 'networking-opportunities',
    title: 'Networking Opportunities:',
    iconKey: 'networking',
    bullets: [
      'Forge valuable connections for future opportunities.',
      'Access exclusive events to connect with industry leaders.',
    ],
  },
  {
    id: 'industry-certifications',
    title: 'Harvard & KPMG Resources:',
    iconKey: 'certifications',
    bullets: [
      'Curated Harvard Business Publishing Education case modules.',
      'Industry-aligned specialization electives for career growth.',
    ],
  },
  {
    id: 'career-readiness-labs',
    title: 'Career Readiness Labs:',
    iconKey: 'placement',
    bullets: [
      'Aptitude, portfolio building, and soft-skill bootcamps.',
      'Dedicated placement cell connecting learners with 300+ hirers.',
    ],
  },
];

export const WHY_STUDY_ONLINE_BANNER = {
  title: 'Why Study Online?',
  subtitle: 'Develop Relevant and Up-To-Date Skills',
};

export const ONLINE_EXCELLENCE_FEATURES: ExcellenceFeatureCard[] = [
  {
    id: 'interactive-flexibility',
    title: 'Self-Paced & Live Flexibility',
    description:
      'Attend weekend live interactive classes or revise recorded lectures anytime to suit working schedules.',
    iconKey: 'pace',
  },
  {
    id: 'career-advancement',
    title: 'Global Career Readiness',
    description:
      'WES-recognized UGC-entitled curricula engineered to boost employability and leadership mobility.',
    iconKey: 'career',
  },
  {
    id: 'expert-mentorship',
    title: 'Structured Faculty Mentorship',
    description:
      'Learn directly from distinguished academicians and corporate practitioners through guided doubt resolution.',
    iconKey: 'mentorship',
  },
];

export const FACULTY_PROFILES: FacultyProfile[] = [
  {
    id: 'sunayan-bhattacharjee',
    name: 'Prof. Sunayan Bhattacharjee',
    initials: 'SB',
    credential: 'MMC with Journalism Specialization · July 2008 – April 2010',
    bio: 'Prof. Sunayan has industry experience with renowned organizations such as TOI, Reuters News and The Cinemaholic and a teaching experience of more than 10 years.',
    accentColor: '#991b1b',
  },
  {
    id: 'kriti-khurana',
    name: 'Dr. Kriti Khurana',
    initials: 'KK',
    credential: 'PhD in English, Guru Gobind Singh Indraprastha University',
    bio: 'Dr. Kriti Khurana has almost seven years of experience as an educator with four years of experience in higher education. She holds a PhD in English with specialization in Campus Narratives.',
    accentColor: '#1e293b',
  },
  {
    id: 'rajesh-verma',
    name: 'Dr. Rajesh Verma',
    initials: 'RV',
    credential: 'PhD in Management & Corporate Strategy · 16+ Years Experience',
    bio: 'Dr. Rajesh brings extensive executive consulting experience across FMCG and fintech operations alongside published management case research for MBA cohorts.',
    accentColor: '#7c2d12',
  },
  {
    id: 'ananya-sharma',
    name: 'Prof. Ananya Sharma',
    initials: 'AS',
    credential: 'M.Tech in Computer Science & Data Engineering · 12+ Years Experience',
    bio: 'Prof. Ananya mentors Online BCA, MCA, and M.Sc. Data Science learners on cloud architecture, applied machine learning, and production software engineering.',
    accentColor: '#0f172a',
  },
];
