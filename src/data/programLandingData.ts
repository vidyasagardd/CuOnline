export interface ProgramSemester {
  semesterNumber: number;
  label: string;
  totalCredits: number;
  subjects: { name: string; credits: number }[];
}

export interface ProgramFaqItem {
  question: string;
  answer: string;
}

export interface ProgramLandingData {
  slug: string;
  courseCode: string;
  shortName: string;
  title: string;
  degreeTitleOnCertificate: string;
  subtitle: string;
  level: 'UG' | 'PG';
  heroImage: string;
  certificateImg: string;
  brochureUrl: string;
  duration: string;
  semestersCount: number;
  totalCredits: number;
  learningFormat: string;
  examinationMode: string;
  approvedBy: string;
  metaTitle: string;
  metaDescription: string;
  overviewParagraphs: string[];
  keyHighlights: { title: string; description: string }[];
  valueAddedPartnerNote: string;
  idealCandidates: string[];
  eligibilityIndian: string;
  eligibilityInternational: string;
  documentsRequired: string[];
  fees: {
    standardTotal: string;
    earlyBirdTotal: string;
    scholarshipLabel: string;
    annualFee: string;
    semesterFee: string;
    seatReservationFee: string;
    emiNote: string;
  };
  specializations: { name: string; focus: string }[];
  semesters: ProgramSemester[];
  careerRoles: string[];
  careerSectors: string[];
  faqs: ProgramFaqItem[];
}

const OFFICIAL_BROCHURE_URL =
  'https://cdn-websites.onlinecu.in/ONLINECU/public_html/assets/uploads/onlinecu-brochure.pdf';
const SAMPLE_CERT_IMG = '/cuol/1763124053021_chandigarh-university-sample-certificate.webp';

export const PROGRAM_LANDING_PAGES: ProgramLandingData[] = [
  {
    slug: 'online-bca',
    courseCode: '32cf113a-a383-48d3-8f3d-4ac7fd5d22a7',
    shortName: 'Online BCA',
    title: 'Bachelor of Computer Applications (Online BCA)',
    degreeTitleOnCertificate: 'Bachelor of Computer Applications',
    subtitle:
      'UGC-entitled 3-year undergraduate IT degree enriched with generative AI labs, cloud modules, Microsoft certifications, and live coding sessions.',
    level: 'UG',
    heroImage: '/cuol/1763123636607_BCA.webp',
    certificateImg: SAMPLE_CERT_IMG,
    brochureUrl: OFFICIAL_BROCHURE_URL,
    duration: '3 Years (6 Semesters)',
    semestersCount: 6,
    totalCredits: 120,
    learningFormat: 'Live Weekend Sessions + Recorded Lectures + Virtual Coding Labs',
    examinationMode: 'Online Proctored / On-Demand',
    approvedBy: 'UGC-DEB, NIRF, NAAC A+, WES',
    metaTitle: 'Online BCA - Fees, Syllabus, Eligibility & Degree | Online Chandigarh',
    metaDescription:
      'Explore Chandigarh University Online BCA: 3-year UGC-entitled program with 25% early-bird scholarship, AI & cloud tracks, semester syllabus, sample degree, and placement assistance.',
    overviewParagraphs: [
      'The Bachelor of Computer Applications (Online BCA) from Chandigarh University Online equips learners with end-to-end expertise in programming languages, data structures, databases, web technologies, cloud infrastructure, and generative AI tools.',
      'Designed by academicians from IITs, NITs, and senior industry engineers, the curriculum balances theoretical computing fundamentals with real-world capstone software projects—preparing graduates for high-growth tech roles or seamless progression to MCA.',
    ],
    keyHighlights: [
      {
        title: 'Industry-Aligned Tech Curriculum',
        description:
          'Covers C, C++, Python, Java, Data Structures, DBMS, Computer Architecture, and modern Web Frameworks.',
      },
      {
        title: 'Generative AI & Cloud Readiness',
        description:
          'Includes specialization pathways in Data Science, Cloud Computing, Cyber Security, UI/UX, AR/VR, and Agentic AI.',
      },
      {
        title: 'Harvard ManageMentor Access',
        description:
          'Complimentary leadership, problem-solving, and workplace communication modules from Harvard Business Publishing Education.',
      },
      {
        title: '24x7 Interactive LMS & Labs',
        description:
          'Access recorded HD lectures, live doubt-clearing weekend classes, e-books, and continuous assignment feedback anywhere.',
      },
      {
        title: 'On-Demand Online Proctored Exams',
        description:
          'Take semester examinations remotely with flexible slot booking—70% term-end exam and 30% continuous internal assessment.',
      },
      {
        title: 'Dedicated Placement Support',
        description:
          'Resume reviews, mock coding interviews, and internship drives across 300+ hiring partners including Infosys, HCL, and Amazon.',
      },
    ],
    valueAddedPartnerNote:
      'Enriched with NSDC & Microsoft technical skill pathways alongside Harvard ManageMentor modules.',
    idealCandidates: [
      '10+2 graduates aiming for a career in software development, web engineering, or data science.',
      'Working IT support professionals seeking a UGC-entitled undergraduate degree alongside their job.',
      'Aspirants planning to pursue Online MCA or global master’s degrees in computer science.',
    ],
    eligibilityIndian:
      'Passed 10+2 or its equivalent examination in any stream conducted by a recognized Board, University, or Council.',
    eligibilityInternational:
      'Equivalent senior secondary (Grade 12) qualification recognized by the Association of Indian Universities (AIU) with English proficiency.',
    documentsRequired: [
      'Class 10th Marksheet & Passing Certificate',
      'Class 12th Marksheet & Passing Certificate',
      'Government Photo ID Proof (Aadhaar Card / Passport / PAN)',
      'Recent Passport-Size Colour Photograph',
      'Academic Bank of Credits (ABC ID) & UGC-DEB ID',
    ],
    fees: {
      standardTotal: '₹ 1,77,000',
      earlyBirdTotal: '₹ 1,49,999',
      scholarshipLabel: 'Up to 25% Early-Bird Scholarship Available',
      annualFee: '₹ 50,000 / Year',
      semesterFee: '₹ 25,000 / Semester',
      seatReservationFee: '₹ 10,000',
      emiNote: 'No-Cost EMI options starting with semester-wise or annual flexibility',
    },
    specializations: [
      { name: 'BCA General', focus: 'Full-spectrum programming, DBMS, web apps, and enterprise IT.' },
      { name: 'Data Science', focus: 'Python analytics, statistical modeling, and data visualization.' },
      { name: 'Cloud Computing & Cyber Security', focus: 'AWS/Azure foundations, network defense, and cloud security.' },
      { name: 'Agentic AI', focus: 'Generative AI, prompt engineering, and autonomous AI workflows.' },
      { name: 'AR & VR', focus: '3D spatial interfaces, Unity workflows, and immersive computing.' },
      { name: 'UI & UX Design', focus: 'Human-centered interaction design, prototyping, and web usability.' },
    ],
    semesters: [
      {
        semesterNumber: 1,
        label: 'Semester 1',
        totalCredits: 20,
        subjects: [
          { name: 'Computer Programming (C)', credits: 4 },
          { name: 'Communication Skills', credits: 4 },
          { name: 'Finance & Economics', credits: 4 },
          { name: 'Discrete Mathematics', credits: 4 },
          { name: 'Electrical and Electronic Circuits', credits: 4 },
        ],
      },
      {
        semesterNumber: 2,
        label: 'Semester 2',
        totalCredits: 20,
        subjects: [
          { name: 'Object Oriented Programming (C++ / Java)', credits: 4 },
          { name: 'Data Structures and Algorithms', credits: 4 },
          { name: 'Introduction to Management & Leadership', credits: 4 },
          { name: 'Soft Skills & Workplace Readiness', credits: 4 },
          { name: 'Computer Systems Architecture', credits: 4 },
        ],
      },
      {
        semesterNumber: 3,
        label: 'Semester 3',
        totalCredits: 20,
        subjects: [
          { name: 'Database Management Systems (SQL)', credits: 4 },
          { name: 'Operating Systems', credits: 4 },
          { name: 'Web Technologies (HTML5, CSS3, JavaScript)', credits: 4 },
          { name: 'Specialization Elective - I', credits: 4 },
          { name: 'Specialization Elective - II', credits: 4 },
        ],
      },
      {
        semesterNumber: 4,
        label: 'Semester 4',
        totalCredits: 20,
        subjects: [
          { name: 'Software Engineering & Testing', credits: 4 },
          { name: 'Computer Networks', credits: 4 },
          { name: 'Python Programming', credits: 4 },
          { name: 'Specialization Elective - III', credits: 4 },
          { name: 'Specialization Elective - IV', credits: 4 },
        ],
      },
      {
        semesterNumber: 5,
        label: 'Semester 5',
        totalCredits: 20,
        subjects: [
          { name: 'Full-Stack Web Development', credits: 4 },
          { name: 'Cloud Computing Essentials', credits: 4 },
          { name: 'Information Security Fundamentals', credits: 4 },
          { name: 'Specialization Elective - V', credits: 4 },
          { name: 'Minor Industry Project', credits: 4 },
        ],
      },
      {
        semesterNumber: 6,
        label: 'Semester 6',
        totalCredits: 20,
        subjects: [
          { name: 'Generative AI Tools & Applications', credits: 4 },
          { name: 'Specialization Elective - VI', credits: 4 },
          { name: 'Capstone Project (Specialization-Based Live Industry Project)', credits: 12 },
        ],
      },
    ],
    careerRoles: [
      'Software Developer',
      'Full-Stack Web Engineer',
      'Database Administrator',
      'Cloud Support Associate',
      'Junior Data Analyst',
      'UI/UX Developer',
    ],
    careerSectors: [
      'IT Services & SaaS Companies',
      'FinTech & E-Commerce Platforms',
      'Cloud Infrastructure & Cybersecurity',
      'Product Engineering Startups',
    ],
    faqs: [
      {
        question: 'Is Chandigarh University Online BCA valid for government jobs and MCA?',
        answer:
          'Yes. The Online BCA degree is UGC-DEB entitled and awarded by a NAAC A+ accredited university, carrying full equivalence with regular on-campus degrees for private sector roles, government exams, and higher studies like MCA/MBA.',
      },
      {
        question: 'Do I need Mathematics in 10+2 to apply for Online BCA?',
        answer:
          'No. Students who have passed 10+2 or equivalent in any stream (Arts, Commerce, or Science) from a recognized board are eligible for Online BCA.',
      },
      {
        question: 'Are exams conducted online or at a physical center?',
        answer:
          'All semester examinations are conducted 100% online via remote proctoring, allowing learners to appear safely from home or office.',
      },
      {
        question: 'Can I book my seat before paying the full semester fee?',
        answer:
          'Yes, eligible applicants can reserve their seat with an initial ₹10,000 booking amount and opt for semester-wise payments or No-Cost EMI.',
      },
    ],
  },
  {
    slug: 'online-ba-jmc',
    courseCode: '75e99af2-d5c8-43c4-9bc5-9b42320b8cce',
    shortName: 'Online BA-JMC',
    title: 'Bachelor of Arts — Journalism & Mass Communication (Online BA-JMC)',
    degreeTitleOnCertificate: 'Bachelor of Arts (Journalism & Mass Communication)',
    subtitle:
      'UGC-entitled 3-year undergraduate media degree covering digital journalism, broadcast storytelling, advertising, PR, and new media production.',
    level: 'UG',
    heroImage: '/cuol/1763123636608_online-ba-jmc.webp',
    certificateImg: SAMPLE_CERT_IMG,
    brochureUrl: OFFICIAL_BROCHURE_URL,
    duration: '3 Years (6 Semesters)',
    semestersCount: 6,
    totalCredits: 120,
    learningFormat: 'Live Studio Workshops + Recorded Lectures + Portfolio Assignments',
    examinationMode: 'Online Proctored / On-Demand',
    approvedBy: 'UGC-DEB, NIRF, NAAC A+, WES',
    metaTitle: 'Online BA-JMC - Fees, Syllabus, Eligibility & Degree | Online Chandigarh',
    metaDescription:
      'Explore Chandigarh University Online BA in Journalism & Mass Communication: 3-year UGC-entitled degree with digital media production, fee plans, syllabus, and sample degree.',
    overviewParagraphs: [
      'The Online Bachelor of Arts in Journalism & Mass Communication (BA-JMC) is built for aspiring journalists, content creators, public relations strategists, and digital media professionals who want a strong academic foundation alongside hands-on media portfolios.',
      'Across six structured semesters, learners master news reporting, editing, radio & television production, digital photography, brand communication, media laws, and convergent social-media storytelling.',
    ],
    keyHighlights: [
      {
        title: '360° Media & Communication Mastery',
        description:
          'Covers print, broadcast, digital journalism, advertising, corporate PR, and multi-platform storytelling.',
      },
      {
        title: 'Portfolio-Focused Practicals',
        description:
          'Build real newsroom scripts, PR campaign decks, editorial articles, and digital media projects.',
      },
      {
        title: 'Industry Veteran Masterclasses',
        description:
          'Learn directly from seasoned editors, broadcast anchors, and brand communication strategists.',
      },
      {
        title: 'Harvard ManageMentor Enrichment',
        description:
          'Access on-demand executive leadership, persuasion, and creative problem-solving modules.',
      },
      {
        title: 'Flexible 100% Online Delivery',
        description:
          'Balance media internships or freelance content creation with self-paced LMS materials.',
      },
    ],
    valueAddedPartnerNote:
      'Includes editorial portfolio workshops and Harvard ManageMentor communication certifications.',
    idealCandidates: [
      '10+2 graduates passionate about journalism, filmmaking, digital marketing, or corporate PR.',
      'Aspiring content creators, podcasters, and social media strategists seeking a recognized degree.',
      'Working media executives formalizing their communication credentials.',
    ],
    eligibilityIndian:
      'Passed 10+2 or equivalent examination in any stream conducted by a recognized Board, University, or Council.',
    eligibilityInternational:
      'Completed Grade 12 / senior secondary qualification recognized by AIU with functional English proficiency.',
    documentsRequired: [
      'Class 10th Marksheet & Certificate',
      'Class 12th Marksheet & Certificate',
      'Government ID Proof (Aadhaar / Passport / PAN)',
      'Recent Passport-Size Colour Photograph',
      'ABC ID & UGC-DEB ID',
    ],
    fees: {
      standardTotal: '₹ 1,75,002',
      earlyBirdTotal: '₹ 1,31,252',
      scholarshipLabel: '25% Early-Bird Scholarship Eligible',
      annualFee: '₹ 43,750 / Year',
      semesterFee: '₹ 21,875 / Semester',
      seatReservationFee: '₹ 10,000',
      emiNote: 'Flexible annual, semester-wise, and No-Cost EMI payment plans available',
    },
    specializations: [
      { name: 'Digital Journalism', focus: 'Investigative reporting, mobile journalism (MoJo), and news writing.' },
      { name: 'Advertising & PR', focus: 'Brand storytelling, media planning, and crisis communication.' },
      { name: 'Broadcast & Film Production', focus: 'Scriptwriting, audio-video editing, and studio production.' },
      { name: 'Social Media & Content Strategy', focus: 'Audience analytics, creator economy, and campaign design.' },
    ],
    semesters: [
      {
        semesterNumber: 1,
        label: 'Semester 1',
        totalCredits: 20,
        subjects: [
          { name: 'Introduction to Journalism & Mass Communication', credits: 4 },
          { name: 'History of Indian & Global Media', credits: 4 },
          { name: 'Reporting & News Writing Fundamentals', credits: 4 },
          { name: 'Communication Theories & Models', credits: 4 },
          { name: 'English Communication & Editorial Grammar', credits: 4 },
        ],
      },
      {
        semesterNumber: 2,
        label: 'Semester 2',
        totalCredits: 20,
        subjects: [
          { name: 'Print Media Editing & Page Design', credits: 4 },
          { name: 'Basics of Photography & Visual Storytelling', credits: 4 },
          { name: 'Indian Polity, Economy & Current Affairs', credits: 4 },
          { name: 'Radio Production & Podcasting', credits: 4 },
          { name: 'Development Communication', credits: 4 },
        ],
      },
      {
        semesterNumber: 3,
        label: 'Semester 3',
        totalCredits: 20,
        subjects: [
          { name: 'Television Journalism & Camera Techniques', credits: 4 },
          { name: 'Principles of Advertising & Copywriting', credits: 4 },
          { name: 'Public Relations & Corporate Communication', credits: 4 },
          { name: 'Media Laws, Ethics & Press Freedom', credits: 4 },
          { name: 'Digital Design & Content Creation Lab', credits: 4 },
        ],
      },
      {
        semesterNumber: 4,
        label: 'Semester 4',
        totalCredits: 20,
        subjects: [
          { name: 'New Media & Digital Journalism', credits: 4 },
          { name: 'Social Media Marketing & Analytics', credits: 4 },
          { name: 'Feature Writing & Opinion Columns', credits: 4 },
          { name: 'Film Appreciation & Documentary Studies', credits: 4 },
          { name: 'Event Management & Brand Activation', credits: 4 },
        ],
      },
      {
        semesterNumber: 5,
        label: 'Semester 5',
        totalCredits: 20,
        subjects: [
          { name: 'Broadcast Newsroom & Anchoring', credits: 4 },
          { name: 'Media Research & Audience Survey Methods', credits: 4 },
          { name: 'Crisis & Reputation Management', credits: 4 },
          { name: 'Integrated Marketing Communications', credits: 4 },
          { name: 'Media Internship / Portfolio Review', credits: 4 },
        ],
      },
      {
        semesterNumber: 6,
        label: 'Semester 6',
        totalCredits: 20,
        subjects: [
          { name: 'AI Tools in Modern Media & Newsrooms', credits: 4 },
          { name: 'Entrepreneurship in Digital Media', credits: 4 },
          { name: 'Capstone Media Production / Research Dissertation', credits: 12 },
        ],
      },
    ],
    careerRoles: [
      'Digital Journalist',
      'Public Relations Executive',
      'Content & Social Media Strategist',
      'Broadcast Producer',
      'Advertising Copywriter',
      'Corporate Communications Specialist',
    ],
    careerSectors: [
      'Digital & Print News Networks',
      'Advertising & Creative Agencies',
      'OTT, Podcast & Film Production Houses',
      'Corporate PR & Brand Consulting',
    ],
    faqs: [
      {
        question: 'Is Online BA-JMC valid for UPSC, SSC, and PG degrees like MAJMC or MBA?',
        answer:
          'Yes. Chandigarh University Online BA-JMC is UGC-DEB entitled, making graduates eligible for civil services, government exams, and postgraduate admissions worldwide.',
      },
      {
        question: 'Does the course include practical media skills?',
        answer:
          'Yes, learners complete graded practical assignments in news writing, PR campaign planning, digital storytelling, and a final capstone media project.',
      },
      {
        question: 'Can I pursue Online BA-JMC while doing an internship or part-time job?',
        answer:
          'Absolutely. All lectures are available both live on weekends and recorded 24x7 inside the CU Online LMS.',
      },
    ],
  },
  {
    slug: 'online-mba',
    courseCode: '51605bf7-170e-477c-916d-6ab8bd653e80',
    shortName: 'Online MBA',
    title: 'Master of Business Administration (Online MBA)',
    degreeTitleOnCertificate: 'Master of Business Administration',
    subtitle:
      'Flagship 2-year UGC-entitled Online MBA integrated with Harvard Business School Online CORe, KPMG/PMI modules, and 20+ industry specializations.',
    level: 'PG',
    heroImage: '/cuol/1763123636608_MBA.webp',
    certificateImg: SAMPLE_CERT_IMG,
    brochureUrl: OFFICIAL_BROCHURE_URL,
    duration: '2 Years (4 Semesters)',
    semestersCount: 4,
    totalCredits: 84,
    learningFormat: 'Live Corporate Sessions + Case Studies + HBS Online Integration',
    examinationMode: 'Online Proctored / On-Demand',
    approvedBy: 'UGC-DEB, NIRF, NAAC A+, QS Top 1%, WES',
    metaTitle: 'Online MBA - Fees, Specializations, Syllabus & Degree | Online Chandigarh',
    metaDescription:
      'Explore Chandigarh University Online MBA: Harvard-enriched 2-year degree with 20+ specializations, 20% early-bird scholarship, semester syllabus, sample certificate & placement aid.',
    overviewParagraphs: [
      'Chandigarh University’s flagship Online MBA empowers working professionals and ambitious graduates to accelerate into strategic management and leadership roles without pausing their careers.',
      'Integrated with Harvard Business Publishing Education (HBPE) and Harvard ManageMentor alongside live corporate mentoring from PwC, KPMG, and PMI practitioners, the program blends core financial, marketing, and operational decision-making with AI for Managers and dual-specialization electives.',
    ],
    keyHighlights: [
      {
        title: 'Harvard Business Publishing & ManageMentor',
        description:
          'Access 300+ Harvard case studies, CORe concepts, and globally respected management modules.',
      },
      {
        title: '20+ High-Demand Specializations',
        description:
          'Choose from Finance, Marketing, HRM, Business Analytics, FinTech (Grant Thornton), IT, IB, and Operations.',
      },
      {
        title: 'AI for Managers & Live Industry Projects',
        description:
          'Hands-on strategic projects solving real enterprise challenges alongside global faculty.',
      },
      {
        title: 'Globally Ranked University Parity',
        description:
          'Ranked #1 Private University in India (QS World Rankings) with full NAAC A+ and WES recognition.',
      },
      {
        title: 'Dedicated Executive Career Services',
        description:
          'Resume branding, 1-on-1 interview prep, and access to 300+ corporate hiring partners.',
      },
      {
        title: 'Flexible Fee & On-Demand Exams',
        description:
          'Book your seat with ₹10,000, apply early-bird scholarship benefits, and take proctored exams online.',
      },
    ],
    valueAddedPartnerNote:
      'Enriched with Harvard Business Publishing Education, Harvard ManageMentor, KPMG, and Grant Thornton Bharat pathways.',
    idealCandidates: [
      'Working professionals aiming for managerial promotions, salary growth, or leadership transitions.',
      'Entrepreneurs and family business owners scaling operations, finance, and digital growth.',
      'Fresh graduates targeting high-impact careers in consulting, finance, product, or marketing.',
    ],
    eligibilityIndian:
      'Bachelor’s degree in any discipline from a recognized University / Institution. Graduates of recognized professional programs like CA / ICWA / CS are also eligible to apply.',
    eligibilityInternational:
      'Recognized undergraduate degree equivalent to an Indian 3-year Bachelor’s degree with English proficiency.',
    documentsRequired: [
      'Class 10th & 12th Certificates',
      'Bachelor’s Degree & All Semester Marksheets',
      'Government Photo ID Proof (Aadhaar / Passport / PAN)',
      'Recent Passport-Size Colour Photograph',
      'ABC ID & UGC-DEB ID',
    ],
    fees: {
      standardTotal: '₹ 2,20,000',
      earlyBirdTotal: '₹ 1,90,400',
      scholarshipLabel: '20% Early-Bird Scholarship Eligible',
      annualFee: '₹ 95,200 / Year',
      semesterFee: '₹ 47,600 / Semester',
      seatReservationFee: '₹ 10,000',
      emiNote: 'No-Cost EMI and flexible semester-wise / annual payment options available',
    },
    specializations: [
      { name: 'Finance', focus: 'Corporate valuation, investment banking, risk & portfolio management.' },
      { name: 'Marketing', focus: 'Brand strategy, digital consumer behavior, and B2B growth.' },
      { name: 'Human Resource Management', focus: 'Talent strategy, org design, and people analytics.' },
      { name: 'Business Analytics', focus: 'Data-driven executive decisions, forecasting, and BI.' },
      { name: 'FinTech (Grant Thornton Bharat)', focus: 'Digital payments, RegTech, blockchain, and wealth tech.' },
      { name: 'International Business', focus: 'Global trade, cross-border finance, and export strategy.' },
      { name: 'Operations & Supply Chain', focus: 'Six Sigma, procurement, logistics, and lean ops.' },
      { name: 'Information Technology', focus: 'IT governance, enterprise digital transformation, and product.' },
    ],
    semesters: [
      {
        semesterNumber: 1,
        label: 'Semester 1',
        totalCredits: 20,
        subjects: [
          { name: 'Business, Society and Law', credits: 4 },
          { name: 'Financial Reporting and Analysis', credits: 4 },
          { name: 'Leadership & Organization Behavior', credits: 4 },
          { name: 'Managerial Economics', credits: 4 },
          { name: 'Marketing Management', credits: 4 },
        ],
      },
      {
        semesterNumber: 2,
        label: 'Semester 2',
        totalCredits: 20,
        subjects: [
          { name: 'Strategic People Management (with Live Industry Project)', credits: 4 },
          { name: 'Consumer Behaviour', credits: 4 },
          { name: 'Business Research Methods', credits: 4 },
          { name: 'Financial Management', credits: 4 },
          { name: 'Operations & Supply Chain Management', credits: 4 },
        ],
      },
      {
        semesterNumber: 3,
        label: 'Semester 3',
        totalCredits: 20,
        subjects: [
          { name: 'Strategy, Business and Globalization', credits: 4 },
          { name: 'Decision Science & Quantitative Methods', credits: 4 },
          { name: 'Elective as per Specialization - I', credits: 4 },
          { name: 'Elective as per Specialization - II', credits: 4 },
          { name: 'Elective as per Specialization - III', credits: 4 },
        ],
      },
      {
        semesterNumber: 4,
        label: 'Semester 4',
        totalCredits: 24,
        subjects: [
          { name: 'Project Management', credits: 4 },
          { name: 'AI for Managers', credits: 4 },
          { name: 'Elective as per Specialization - IV', credits: 4 },
          { name: 'Elective as per Specialization - V', credits: 4 },
          { name: 'Capstone Industry Project', credits: 8 },
        ],
      },
    ],
    careerRoles: [
      'Product Manager',
      'Business Strategy Lead',
      'Financial Analyst',
      'HR Business Partner',
      'Marketing & Brand Manager',
      'Management Consultant',
    ],
    careerSectors: [
      'Management Consulting & BFSI',
      'Technology, SaaS & Product Firms',
      'E-Commerce, FMCG & Retail',
      'Global Supply Chain & Healthcare',
    ],
    faqs: [
      {
        question: 'Is Chandigarh University Online MBA equivalent to a regular MBA?',
        answer:
          'Yes. As per UGC Regulations, an online MBA from a UGC-DEB entitled, NAAC A+ accredited university carries complete academic and employment equivalence with a regular on-campus MBA.',
      },
      {
        question: 'Can I choose dual specializations in Online MBA?',
        answer:
          'Yes, learners can select primary and secondary specialization electives across Finance, Marketing, HRM, Business Analytics, IT, International Business, and more.',
      },
      {
        question: 'Does the Online MBA include Harvard certifications?',
        answer:
          'Yes, the curriculum integrates Harvard ManageMentor modules and Harvard Business Publishing case pedagogy at no extra tuition cost.',
      },
      {
        question: 'Is there any entrance test like CAT or MAT required?',
        answer:
          'No separate CAT/MAT score is mandatory; admission is based on graduation eligibility and timely document verification.',
      },
    ],
  },
  {
    slug: 'online-bba',
    courseCode: 'b9a9d8e7-8ba6-40b3-a496-18b43b1fc385',
    shortName: 'Online BBA',
    title: 'Bachelor of Business Administration (Online BBA)',
    degreeTitleOnCertificate: 'Bachelor of Business Administration',
    subtitle:
      'UGC-entitled 3-year management degree building core expertise in finance, digital marketing, HR, entrepreneurship, and AI-enabled business operations.',
    level: 'UG',
    heroImage: '/cuol/1763123636607_BBA.webp',
    certificateImg: SAMPLE_CERT_IMG,
    brochureUrl: OFFICIAL_BROCHURE_URL,
    duration: '3 Years (6 Semesters)',
    semestersCount: 6,
    totalCredits: 120,
    learningFormat: 'Live Weekend Classes + Case Discussions + LMS E-Content',
    examinationMode: 'Online Proctored / On-Demand',
    approvedBy: 'UGC-DEB, NIRF, NAAC A+, WES',
    metaTitle: 'Online BBA - Fees, Syllabus, Eligibility & Degree | Online Chandigarh',
    metaDescription:
      'Explore Chandigarh University Online BBA: 3-year UGC-entitled business degree with Grant Thornton FinTech track, 25% early-bird scholarship, 6-semester syllabus & sample degree.',
    overviewParagraphs: [
      'The 3-year Online BBA from Chandigarh University prepares future business leaders with strong foundations in micro/macroeconomics, accounting, marketing, operations, commercial law, and digital entrepreneurship.',
      'Students benefit from Grant Thornton Bharat FinTech tracks, live industry mentorship, Harvard ManageMentor courses, and AI for Managers in the final semester—ensuring career readiness immediately upon graduation.',
    ],
    keyHighlights: [
      {
        title: '12+ Industry Specializations',
        description:
          'Specialize in Digital Marketing, FinTech (Grant Thornton Bharat), HRM, AI, Banking & Finance, or International Business.',
      },
      {
        title: 'Practical Corporate Projects',
        description:
          'Includes live industry projects in HRM and a final-year business capstone.',
      },
      {
        title: 'Harvard ManageMentor Enrichment',
        description:
          'Develop executive leadership, negotiation, and strategic communication credentials.',
      },
      {
        title: '24x7 LMS & Flexible Scheduling',
        description:
          'Study alongside internships, family business operations, or competitive exam prep.',
      },
    ],
    valueAddedPartnerNote:
      'Industry-integrated specialization option co-designed with Grant Thornton Bharat plus Harvard ManageMentor.',
    idealCandidates: [
      '10+2 students aspiring for careers in management, marketing, banking, or corporate consulting.',
      'Young entrepreneurs and family business successors seeking modern management skills.',
      'Learners preparing for future MBA or global management programs.',
    ],
    eligibilityIndian:
      'Passed 10+2 or its equivalent examination in any stream conducted by a recognized Board, University, or Council.',
    eligibilityInternational:
      'Grade 12 or equivalent secondary school qualification recognized by AIU.',
    documentsRequired: [
      'Class 10th Marksheet & Certificate',
      'Class 12th Marksheet & Certificate',
      'Government ID Proof (Aadhaar / Passport / PAN)',
      'Recent Passport-Size Photograph',
      'ABC ID & UGC-DEB ID',
    ],
    fees: {
      standardTotal: '₹ 1,75,002',
      earlyBirdTotal: '₹ 1,57,500',
      scholarshipLabel: 'Up to 25% Early-Bird Scholarship Eligible',
      annualFee: '₹ 52,500 / Year',
      semesterFee: '₹ 26,250 / Semester',
      seatReservationFee: '₹ 10,000',
      emiNote: 'No-Cost EMI and flexible semester/annual payment plans available',
    },
    specializations: [
      { name: 'Marketing & Digital Marketing', focus: 'Performance marketing, SEO/SEM, branding, and e-commerce.' },
      { name: 'FinTech (Grant Thornton Bharat)', focus: 'Digital banking, financial modeling, and payments tech.' },
      { name: 'Human Resource Management', focus: 'Recruitment, employee relations, and talent analytics.' },
      { name: 'Artificial Intelligence in Business', focus: 'AI business automation, analytics, and decision tools.' },
      { name: 'Entrepreneurship & Family Business', focus: 'Venture building, startup finance, and scaling.' },
      { name: 'Logistics & Supply Chain', focus: 'Inventory systems, global trade, and fulfillment operations.' },
    ],
    semesters: [
      {
        semesterNumber: 1,
        label: 'Semester 1',
        totalCredits: 20,
        subjects: [
          { name: 'Microeconomics', credits: 4 },
          { name: 'Marketing Management', credits: 4 },
          { name: 'Accounting for Managers', credits: 4 },
          { name: 'Management Principles & Organizational Behaviour', credits: 4 },
          { name: 'Communication Skills', credits: 4 },
        ],
      },
      {
        semesterNumber: 2,
        label: 'Semester 2',
        totalCredits: 20,
        subjects: [
          { name: 'Macroeconomics', credits: 4 },
          { name: 'Human Resource Management (with Live Industry Project)', credits: 4 },
          { name: 'Business Mathematics and Statistics', credits: 4 },
          { name: 'Environmental, Waste and Disaster Management', credits: 4 },
          { name: 'Financial Accounting & Reporting', credits: 4 },
        ],
      },
      {
        semesterNumber: 3,
        label: 'Semester 3',
        totalCredits: 20,
        subjects: [
          { name: 'Research Methodology', credits: 4 },
          { name: 'Indian Knowledge System (IKS)', credits: 4 },
          { name: 'Gender Equity and Women Empowerment', credits: 4 },
          { name: 'Elective as per Specialization - I', credits: 4 },
          { name: 'Elective as per Specialization - II', credits: 4 },
        ],
      },
      {
        semesterNumber: 4,
        label: 'Semester 4',
        totalCredits: 20,
        subjects: [
          { name: 'Operations Research', credits: 4 },
          { name: 'Commercial & Company Law', credits: 4 },
          { name: 'Consumer Behaviour', credits: 4 },
          { name: 'Elective as per Specialization - I', credits: 4 },
          { name: 'Elective as per Specialization - II', credits: 4 },
        ],
      },
      {
        semesterNumber: 5,
        label: 'Semester 5',
        totalCredits: 20,
        subjects: [
          { name: 'Strategy, Business and Globalization', credits: 4 },
          { name: 'Business Environment', credits: 4 },
          { name: 'Elective as per Specialization - I', credits: 4 },
          { name: 'Elective as per Specialization - II', credits: 4 },
          { name: 'Capstone Project', credits: 4 },
        ],
      },
      {
        semesterNumber: 6,
        label: 'Semester 6',
        totalCredits: 20,
        subjects: [
          { name: 'AI for Managers', credits: 4 },
          { name: 'Digital Marketing', credits: 4 },
          { name: 'Banking & Insurance', credits: 4 },
          { name: 'Elective as per Specialization - I', credits: 4 },
          { name: 'Elective as per Specialization - II', credits: 4 },
        ],
      },
    ],
    careerRoles: [
      'Business Analyst',
      'Digital Marketing Specialist',
      'HR Executive',
      'Banking & Finance Associate',
      'Operations Coordinator',
      'Business Development Manager',
    ],
    careerSectors: [
      'Banking, Financial Services & FinTech',
      'Digital Marketing & E-Commerce',
      'Retail, FMCG & Corporate Operations',
      'Startups & Business Consulting',
    ],
    faqs: [
      {
        question: 'Is Online BBA recognized for MBA admissions in India and abroad?',
        answer:
          'Yes, Online BBA from Chandigarh University is UGC-DEB entitled and NAAC A+ accredited, qualifying graduates for IIMs, CAT, GMAT, and international master’s degrees.',
      },
      {
        question: 'Can I switch into BBA FinTech with Grant Thornton Bharat?',
        answer:
          'Yes, you can select the FinTech specialization track during admission or consult our academic counsellor for exact fee and curriculum details.',
      },
      {
        question: 'Are weekend live lectures recorded for later viewing?',
        answer:
          'Yes, every live session is automatically archived inside the 24x7 LMS so you never miss a lecture.',
      },
    ],
  },
  {
    slug: 'online-ma',
    courseCode: '43317054-b882-4c7f-88cd-0c327bb79a13',
    shortName: 'Online MA',
    title: 'Master of Arts (Online MA — JMC / English / Economics)',
    degreeTitleOnCertificate: 'Master of Arts',
    subtitle:
      'UGC-entitled 2-year postgraduate humanities & media program offering specializations in Journalism & Mass Communication, English, and Economics.',
    level: 'PG',
    heroImage: '/cuol/1763123636608_MA.webp',
    certificateImg: SAMPLE_CERT_IMG,
    brochureUrl: OFFICIAL_BROCHURE_URL,
    duration: '2 Years (4 Semesters)',
    semestersCount: 4,
    totalCredits: 80,
    learningFormat: 'Live Faculty Seminars + Digital E-Library + Research Dissertations',
    examinationMode: 'Online Proctored / On-Demand',
    approvedBy: 'UGC-DEB, NIRF, NAAC A+, WES',
    metaTitle: 'Online MA - Fees, Syllabus, Specializations & Degree | Online Chandigarh',
    metaDescription:
      'Explore Chandigarh University Online MA (JMC, English, Economics): 2-year UGC-entitled postgraduate degree with 25% early-bird scholarship, semester curriculum & degree details.',
    overviewParagraphs: [
      'Chandigarh University’s Online Master of Arts (MA) empowers graduates, educators, writers, civil service aspirants, and media professionals with deep analytical mastery in Journalism & Mass Communication, Economics, or English Literature.',
      'Delivered through an intuitive 4-quadrant LMS with live interactive seminars and research guidance, the program provides full parity with on-campus postgraduate degrees.',
    ],
    keyHighlights: [
      {
        title: 'Three Distinct PG Tracks',
        description:
          'Choose from MA in Journalism & Mass Communication, MA in Economics, or MA in English.',
      },
      {
        title: 'Policy, Media & Literary Depth',
        description:
          'Covers econometric policy analysis, strategic communications, or global literary criticism depending on your track.',
      },
      {
        title: 'Ideal for Competitive & Academic Paths',
        description:
          'Strong alignment with UGC-NET, UPSC, State PSC, research fellowships, and editorial leadership.',
      },
      {
        title: 'Affordable Early-Bird Fee Structure',
        description:
          'Accessible semester fee plans with scholarship concessions and No-Cost EMI support.',
      },
    ],
    valueAddedPartnerNote:
      'Includes Harvard ManageMentor communication & research effectiveness modules.',
    idealCandidates: [
      'Graduates from any stream seeking senior careers in media, publishing, policy, or teaching.',
      'Civil service & UGC-NET aspirants looking for a structured, UGC-valid postgraduate degree.',
      'Educators, copy editors, and economic analysts upgrading their academic qualifications.',
    ],
    eligibilityIndian:
      'A Bachelor’s degree in any discipline from a recognized university or institution.',
    eligibilityInternational:
      'Recognized 3-year or 4-year undergraduate degree from an accredited university with English proficiency.',
    documentsRequired: [
      'Class 10th & 12th Certificates',
      'Graduation Degree & Consolidated Marksheets',
      'Government ID Proof (Aadhaar / Passport / PAN)',
      'Recent Passport-Size Colour Photograph',
      'ABC ID & UGC-DEB ID',
    ],
    fees: {
      standardTotal: '₹ 1,45,000',
      earlyBirdTotal: '₹ 1,08,750',
      scholarshipLabel: '25% Early-Bird Scholarship (Economics/English from ₹75,000)',
      annualFee: '₹ 37,500 – ₹ 54,375 / Year',
      semesterFee: '₹ 18,750 – ₹ 27,188 / Semester',
      seatReservationFee: '₹ 10,000',
      emiNote: 'Semester-wise, annual, and No-Cost EMI payment plans available',
    },
    specializations: [
      { name: 'Journalism & Mass Communication (MAJMC)', focus: 'Investigative journalism, TV/radio production, and convergent media.' },
      { name: 'Economics', focus: 'Micro/macro theory, econometrics, Indian economy, and public policy.' },
      { name: 'English', focus: 'British & postcolonial literature, linguistics, and literary theory.' },
    ],
    semesters: [
      {
        semesterNumber: 1,
        label: 'Semester 1',
        totalCredits: 20,
        subjects: [
          { name: 'Core Discipline Foundations (Mass Comm / Micro Economics / Literary Theory)', credits: 4 },
          { name: 'Applied Communication & Analytical Frameworks', credits: 4 },
          { name: 'Historical & Contemporary Perspectives in Specialization', credits: 4 },
          { name: 'Quantitative / Qualitative Methods & Academic Writing', credits: 4 },
          { name: 'Professional Business Communication', credits: 4 },
        ],
      },
      {
        semesterNumber: 2,
        label: 'Semester 2',
        totalCredits: 20,
        subjects: [
          { name: 'Advanced Discipline Studies (Macro Analysis / Media Law / Criticism)', credits: 4 },
          { name: 'Statistical & Research Techniques', credits: 4 },
          { name: 'National & Global Development Issues', credits: 4 },
          { name: 'Applied Media / Economic / Literary Seminar', credits: 4 },
          { name: 'Digital Research & Documentation Tools', credits: 4 },
        ],
      },
      {
        semesterNumber: 3,
        label: 'Semester 3',
        totalCredits: 20,
        subjects: [
          { name: 'Research Methodology & Dissertation Planning', credits: 4 },
          { name: 'International Perspectives & Policy Analysis', credits: 4 },
          { name: 'Track Specialization Elective - I', credits: 4 },
          { name: 'Track Specialization Elective - II', credits: 4 },
          { name: 'Strategic Communication / Policy Workshop', credits: 4 },
        ],
      },
      {
        semesterNumber: 4,
        label: 'Semester 4',
        totalCredits: 20,
        subjects: [
          { name: 'Contemporary Debates & Applied Case Studies', credits: 4 },
          { name: 'Track Specialization Elective - III', credits: 4 },
          { name: 'Ethics & Governance in Public / Media Spheres', credits: 4 },
          { name: 'Final Research Dissertation / Capstone Project', credits: 8 },
        ],
      },
    ],
    careerRoles: [
      'Senior Content Editor',
      'Policy & Economic Analyst',
      'Corporate Communications Lead',
      'University Lecturer / Educator (Post-NET)',
      'Broadcast Producer',
      'Research Associate',
    ],
    careerSectors: [
      'News Networks & Publishing Houses',
      'Economic Think Tanks & Public Policy',
      'Higher Education & EdTech Institutions',
      'PR, Brand Strategy & Government Research',
    ],
    faqs: [
      {
        question: 'Can a B.Com or B.Tech graduate apply for Online MA?',
        answer:
          'Yes, candidates with a Bachelor’s degree in any discipline from a recognized university are eligible to apply for Online MA.',
      },
      {
        question: 'Is Online MA valid for UGC-NET or PhD applications?',
        answer:
          'Yes. Because CU Online MA is UGC-DEB entitled, it satisfies eligibility for UGC-NET, PhD entrances, and government positions.',
      },
      {
        question: 'Which specializations can I select under Online MA?',
        answer:
          'You can choose Journalism & Mass Communication (MAJMC), Economics, or English during your admission.',
      },
    ],
  },
  {
    slug: 'online-msc',
    courseCode: '6a4139fd-8f9a-4de7-92f6-acfd2372a81c',
    shortName: 'Online M.Sc.',
    title: 'Master of Science (Online M.Sc. — Data Science / Mathematics)',
    degreeTitleOnCertificate: 'Master of Science',
    subtitle:
      'UGC-entitled 2-year quantitative postgraduate degree featuring Python, Machine Learning, Big Data, Deep Learning, Agentic AI, or Advanced Mathematics.',
    level: 'PG',
    heroImage: '/cuol/1763123636609_MSC.webp',
    certificateImg: SAMPLE_CERT_IMG,
    brochureUrl: OFFICIAL_BROCHURE_URL,
    duration: '2 Years (4 Semesters)',
    semestersCount: 4,
    totalCredits: 84,
    learningFormat: 'Live Coding & Quantitative Labs + Recorded Lectures + Capstone Project',
    examinationMode: 'Online Proctored / On-Demand',
    approvedBy: 'UGC-DEB, NIRF, NAAC A+, WES',
    metaTitle: 'Online M.Sc. Data Science & Maths - Fees, Syllabus & Degree | Online Chandigarh',
    metaDescription:
      'Explore Chandigarh University Online M.Sc. in Data Science & Mathematics: 2-year UGC-entitled PG program with ML, Generative AI, Big Data syllabus & sample degree.',
    overviewParagraphs: [
      'The Online Master of Science (M.Sc.) at Chandigarh University bridges rigorous mathematical & statistical foundations with modern machine learning, deep learning, big data engineering, and generative AI architectures.',
      'Mentored by distinguished computer science professors and data leaders (including IISc & ACM faculty collaborators), learners build production-ready analytics portfolios and complete a 12-credit live industry capstone.',
    ],
    keyHighlights: [
      {
        title: 'AI, Data Science & Mathematics Tracks',
        description:
          'Choose M.Sc. Data Science (Data Analytics, Applied AI, Generative AI, Agentic AI) or M.Sc. Mathematics.',
      },
      {
        title: 'Hands-On Python, SQL & Big Data Stack',
        description:
          'Master statistical inference, numerical optimization, deep neural networks, and cloud data pipelines.',
      },
      {
        title: '12-Credit Live Industry Capstone',
        description:
          'Solve real enterprise datasets in your final semester with guided faculty & industry reviews.',
      },
      {
        title: 'Research & Placement Readiness',
        description:
          'Equips graduates for senior Data Scientist, ML Engineer, Quantitative Analyst, and PhD pathways.',
      },
    ],
    valueAddedPartnerNote:
      'Guided by senior CS & Statistics faculty with Microsoft/cloud analytics toolkits and Harvard ManageMentor.',
    idealCandidates: [
      'B.Sc., B.Tech, BCA, or B.A./B.Com graduates with Mathematics/Statistics transitioning into Data Science.',
      'Software engineers looking to formalize machine learning and applied AI credentials.',
      'Mathematics educators and analysts pursuing advanced quantitative mastery.',
    ],
    eligibilityIndian:
      'Passed Bachelor’s degree in relevant discipline (B.A./B.Sc./B.E./B.Tech/BCA) or graduation with Mathematics, Statistics, or Computer Science background from a recognized university.',
    eligibilityInternational:
      'Recognized Bachelor’s degree in Science, Engineering, Mathematics, or Computing equivalent to Indian degree norms.',
    documentsRequired: [
      'Class 10th & 12th Certificates',
      'Graduation Degree & Semester Marksheets',
      'Government Photo ID Proof',
      'Recent Passport-Size Colour Photograph',
      'ABC ID & UGC-DEB ID',
    ],
    fees: {
      standardTotal: '₹ 1,46,668',
      earlyBirdTotal: '₹ 1,27,500',
      scholarshipLabel: '25% Early-Bird Scholarship Eligible',
      annualFee: '₹ 63,750 / Year',
      semesterFee: '₹ 31,875 / Semester',
      seatReservationFee: '₹ 10,000',
      emiNote: 'Flexible annual, semester-wise, and No-Cost EMI financing available',
    },
    specializations: [
      { name: 'Data Analytics', focus: 'Predictive modeling, BI dashboards, and statistical inference.' },
      { name: 'Applied AI', focus: 'Computer vision, NLP, and production ML engineering.' },
      { name: 'Generative AI', focus: 'Transformers, LLMs, prompt systems, and model fine-tuning.' },
      { name: 'Agentic AI', focus: 'Autonomous tool-calling AI agents and orchestration pipelines.' },
      { name: 'M.Sc. Mathematics', focus: 'Pure & applied algebra, real/complex analysis, and modeling.' },
    ],
    semesters: [
      {
        semesterNumber: 1,
        label: 'Semester 1',
        totalCredits: 20,
        subjects: [
          { name: 'Fundamentals of Programming — Python', credits: 4 },
          { name: 'Database Management Systems', credits: 4 },
          { name: 'Design and Analysis of Algorithms', credits: 4 },
          { name: 'Evolutionary Algorithms & Numerical Optimization', credits: 4 },
          { name: 'Probability & Statistical Foundations', credits: 4 },
        ],
      },
      {
        semesterNumber: 2,
        label: 'Semester 2',
        totalCredits: 20,
        subjects: [
          { name: 'Software Engineering for Data Science', credits: 4 },
          { name: 'Data Visualization & Storytelling', credits: 4 },
          { name: 'Big Data Processing & Analytics', credits: 4 },
          { name: 'Machine Learning', credits: 4 },
          { name: 'Statistical Inference', credits: 4 },
        ],
      },
      {
        semesterNumber: 3,
        label: 'Semester 3',
        totalCredits: 20,
        subjects: [
          { name: 'Deep Learning & Neural Architectures', credits: 4 },
          { name: 'Natural Language Processing (NLP)', credits: 4 },
          { name: 'Specialization Elective - I (with Live Industry Project)', credits: 4 },
          { name: 'Specialization Elective - II (with Live Industry Project)', credits: 4 },
          { name: 'Cloud Computing for Data Pipelines', credits: 4 },
        ],
      },
      {
        semesterNumber: 4,
        label: 'Semester 4',
        totalCredits: 24,
        subjects: [
          { name: 'MLOps & Scalable AI Deployment', credits: 4 },
          { name: 'Specialization Elective - III', credits: 4 },
          { name: 'Specialization Elective - IV', credits: 4 },
          { name: 'Capstone Project (Live Industry Data Science Project)', credits: 12 },
        ],
      },
    ],
    careerRoles: [
      'Data Scientist',
      'Machine Learning Engineer',
      'Data & BI Analyst',
      'Quantitative Researcher',
      'AI Solutions Engineer',
      'Mathematics Faculty / Specialist',
    ],
    careerSectors: [
      'AI Research & Product Engineering',
      'Banking, Risk & Quantitative Finance',
      'E-Commerce & Healthcare Analytics',
      'Enterprise Cloud & IT Consulting',
    ],
    faqs: [
      {
        question: 'Does Online M.Sc. Data Science include Python and Machine Learning?',
        answer:
          'Yes, starting from Semester 1, learners program in Python, SQL, Big Data tools, Machine Learning, Deep Learning, and complete a 12-credit Capstone project.',
      },
      {
        question: 'Can I choose M.Sc. in Mathematics instead of Data Science?',
        answer:
          'Yes! Chandigarh University Online offers dedicated M.Sc. tracks in both Data Science and Mathematics.',
      },
      {
        question: 'Is this degree valid for PhD or overseas technical roles?',
        answer:
          'Yes, it is UGC-DEB entitled, NAAC A+ accredited, and WES recognized for international credential evaluations.',
      },
    ],
  },
  {
    slug: 'online-mca',
    courseCode: 'e65ff216-4bd8-460e-a6b9-6d1e8dca9202',
    shortName: 'Online MCA',
    title: 'Master of Computer Applications (Online MCA)',
    degreeTitleOnCertificate: 'Master of Computer Applications',
    subtitle:
      'UGC-entitled 2-year postgraduate software engineering degree with Microsoft certifications and specializations in Cloud, Full-Stack, AI/ML, Data Analytics, and Agentic AI.',
    level: 'PG',
    heroImage: '/cuol/1763123636608_MCA.webp',
    certificateImg: SAMPLE_CERT_IMG,
    brochureUrl: OFFICIAL_BROCHURE_URL,
    duration: '2 Years (4 Semesters)',
    semestersCount: 4,
    totalCredits: 80,
    learningFormat: 'Live Microsoft-Aligned Labs + Recorded Lectures + Capstone Project',
    examinationMode: 'Online Proctored / On-Demand',
    approvedBy: 'UGC-DEB, NIRF, NAAC A+, WES',
    metaTitle: 'Online MCA - Fees, Specializations, Syllabus & Degree | Online Chandigarh',
    metaDescription:
      'Explore Chandigarh University Online MCA: 2-year UGC-entitled program with AI/ML, Full Stack, Cloud Computing & Agentic AI specializations, 25% early-bird scholarship & syllabus.',
    overviewParagraphs: [
      'The Online Master of Computer Applications (MCA) from Chandigarh University prepares software engineers, system architects, and IT graduates for senior engineering roles across cloud architecture, full-stack development, data analytics, and artificial intelligence.',
      'Spread across 4 semesters (80 credits) with Microsoft-aligned cloud modules and an industry-backed capstone project, learners advance their technical leadership without stepping away from their current careers.',
    ],
    keyHighlights: [
      {
        title: '5 Cutting-Edge Specializations',
        description:
          'Specialize in Cloud Computing, Full Stack Development, Data Analytics, AI & ML, or Agentic AI.',
      },
      {
        title: 'Microsoft Cloud & Enterprise Integration',
        description:
          'Gain practical exposure to Azure services, AWS, Google Cloud, DevOps pipelines, and scalable APIs.',
      },
      {
        title: '80-Credit Structured Engineering Core',
        description:
          'Deep mastery of Advanced DBMS, Algorithms, Cryptography, Software Testing, and Distributed Systems.',
      },
      {
        title: 'Placement Support Across 300+ Hiring Partners',
        description:
          'Dedicated technical interview prep with recruiters like Infosys, Cognizant, HCL, Accenture, and Flipkart.',
      },
    ],
    valueAddedPartnerNote:
      'Enriched with Microsoft Azure / cloud practitioner learning paths and Harvard ManageMentor modules.',
    idealCandidates: [
      'BCA, B.Sc. (CS/IT), or B.Tech graduates aiming for senior software engineering or architect tracks.',
      'Working developers upgrading into Cloud, Full-Stack Engineering, or AI/ML leadership.',
      'Graduates with Mathematics/Programming seeking formal postgraduate IT credentials.',
    ],
    eligibilityIndian:
      'Passed BCA / B.Sc. (Computer Science / IT) / B.E. / B.Tech (CSE / IT), OR passed any graduation degree with Mathematics / Statistics / Business Mathematics / Programming at 10+2 or graduation level.',
    eligibilityInternational:
      'Equivalent recognized Bachelor’s degree with Computing or Mathematics prerequisite and English proficiency.',
    documentsRequired: [
      'Class 10th & 12th Certificates',
      'Bachelor’s Degree & All Semester Marksheets',
      'Government ID Proof (Aadhaar / Passport / PAN)',
      'Recent Passport-Size Photograph',
      'ABC ID & UGC-DEB ID',
    ],
    fees: {
      standardTotal: '₹ 1,55,000',
      earlyBirdTotal: '₹ 1,31,250',
      scholarshipLabel: '25% Early-Bird Scholarship Eligible',
      annualFee: '₹ 65,625 / Year',
      semesterFee: '₹ 32,813 / Semester',
      seatReservationFee: '₹ 10,000',
      emiNote: 'No-Cost EMI and flexible semester-wise / annual payment options available',
    },
    specializations: [
      { name: 'Cloud Computing', focus: 'AWS, Microsoft Azure, Google Cloud, Kubernetes & DevOps.' },
      { name: 'Full Stack Development', focus: 'Modern frontend frameworks, REST/microservices, and databases.' },
      { name: 'AI & Machine Learning', focus: 'Neural networks, deep learning, computer vision, and MLOps.' },
      { name: 'Data Analytics', focus: 'Data warehousing, Python/SQL analytics, and predictive BI.' },
      { name: 'Agentic AI', focus: 'LLM tool orchestration, RAG pipelines, and autonomous enterprise agents.' },
    ],
    semesters: [
      {
        semesterNumber: 1,
        label: 'Semester 1',
        totalCredits: 20,
        subjects: [
          { name: 'Advanced Database Management Systems', credits: 4 },
          { name: 'Advanced Computer Networks', credits: 4 },
          { name: 'Web Programming', credits: 4 },
          { name: 'Python Programming', credits: 4 },
          { name: 'Network Security and Cryptography', credits: 4 },
        ],
      },
      {
        semesterNumber: 2,
        label: 'Semester 2',
        totalCredits: 20,
        subjects: [
          { name: 'Advanced Internet Programming', credits: 4 },
          { name: 'Design and Analysis of Algorithms', credits: 4 },
          { name: 'Software Testing & Quality Assurance', credits: 4 },
          { name: 'Web Application Development', credits: 4 },
          { name: 'Cyber Security Essentials', credits: 4 },
        ],
      },
      {
        semesterNumber: 3,
        label: 'Semester 3',
        totalCredits: 20,
        subjects: [
          { name: 'Cloud Computing Architecture (AWS & Azure)', credits: 4 },
          { name: 'Machine Learning & Applied Statistics', credits: 4 },
          { name: 'Specialization Elective - I', credits: 4 },
          { name: 'Specialization Elective - II', credits: 4 },
          { name: 'Specialization Elective - III', credits: 4 },
        ],
      },
      {
        semesterNumber: 4,
        label: 'Semester 4',
        totalCredits: 20,
        subjects: [
          { name: 'DevOps & Multi-Cloud Engineering', credits: 4 },
          { name: 'Specialization Elective - IV', credits: 4 },
          { name: 'Capstone Project (Specialization-Based Live Industry Project)', credits: 12 },
        ],
      },
    ],
    careerRoles: [
      'Senior Software Engineer',
      'Full-Stack Developer',
      'Cloud Solutions Architect',
      'AI / ML Engineer',
      'Data Analytics Engineer',
      'IT Technical Consultant',
    ],
    careerSectors: [
      'Global Software Product & SaaS Firms',
      'Enterprise Cloud & Consulting Majors',
      'FinTech, HealthTech & E-Commerce',
      'AI Engineering & Automation Teams',
    ],
    faqs: [
      {
        question: 'Can non-CS graduates apply for Online MCA?',
        answer:
          'Yes! Graduates from any stream who studied Mathematics, Business Mathematics, Statistics, or Programming at either the 10+2 or graduation level are eligible for Online MCA.',
      },
      {
        question: 'Does the Online MCA include specialization projects?',
        answer:
          'Yes. Semester 4 features a dedicated 12-credit specialization-based Capstone Project aligned with live industry requirements.',
      },
      {
        question: 'Can I complete Online MCA while working full-time?',
        answer:
          'Yes, live sessions are scheduled cleanly alongside 24x7 recorded lectures, assignments, and online proctored exams designed for working professionals.',
      },
    ],
  },
];

export function getProgramLandingBySlug(slug?: string | null): ProgramLandingData | null {
  if (!slug) return null;
  const normalized = slug.trim().toLowerCase();
  return PROGRAM_LANDING_PAGES.find((p) => p.slug === normalized) || null;
}

export function getProgramLandingByCourseCode(courseCode?: string | null): ProgramLandingData | null {
  if (!courseCode) return null;
  return PROGRAM_LANDING_PAGES.find((p) => p.courseCode === courseCode) || null;
}
