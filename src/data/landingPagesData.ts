export interface LearnerStoryItem {
  id: string;
  name: string;
  uid: string;
  program: string;
  programFilter: 'MBA' | 'BBA' | 'BCA' | 'MA JMC' | 'BA JMC' | 'M.Sc.';
  role: string;
  quote: string;
  highlight: string;
  courseCode?: string;
}

export interface BlogArticleItem {
  id: string;
  title: string;
  category: 'Career Strategy' | 'Tech & AI' | 'Analytics & MBA' | 'Credentials & NEP 2020';
  date: string;
  readTime: string;
  author: string;
  excerpt: string;
  paragraphs: string[];
  keyTakeaways: string[];
  recommendedProgram: string;
  courseCode?: string;
  metaTitle?: string;
  metaDescription?: string;
  createdAt?: string;
}

export const LEARNER_STORIES_LIST: LearnerStoryItem[] = [
  {
    id: 'vaibhav-agarwal',
    name: 'Vaibhav Agarwal',
    uid: 'O21MBA16049',
    program: 'Master of Business Administration – General',
    programFilter: 'MBA',
    role: 'DEO in Income Tax Department',
    highlight: 'Balanced full-time government service with weekend mentorship',
    courseCode: '51605bf7-170e-477c-916d-6ab8bd653e80',
    quote:
      'Pursuing an online MBA from CU-Online was a great learning and skill-developing experience. My mentors wanted me to stand out and succeed in life. The lessons they taught and the training they gave along with assigning me projects pushed me to step out of my comfort zone so I could learn at each step.',
  },
  {
    id: 'sandhya-ashok-vaishya',
    name: 'Sandhya Ashok Vaishya',
    uid: 'O21MBA16057',
    program: 'Master of Business Administration – General',
    programFilter: 'MBA',
    role: 'Chief Executive Officer (CEO)',
    highlight: 'Applied Harvard-style case frameworks to executive strategy',
    courseCode: '51605bf7-170e-477c-916d-6ab8bd653e80',
    quote:
      'My online MBA experience at CU-Online turned out to be the best one because it focuses on cultivating real-life experiences that can and will be transferable to my future and career. I had several reasons for returning to college that transcend job security and career advancement, and CU-Online Learning fulfilled all those expectations.',
  },
  {
    id: 'ajinkya-ashok-udamale',
    name: 'Ajinkya Ashok Udamale',
    uid: 'O21BBA16005',
    program: 'Bachelor of Business Administration',
    programFilter: 'BBA',
    role: 'Business Development Manager',
    highlight: 'Gained industry exposure that impressed top-tier recruiters',
    courseCode: 'b9a9d8e7-8ba6-40b3-a496-18b43b1fc385',
    quote:
      'My interviewers were highly impressed with the level of exposure and industry knowledge that I shared while being interviewed at different top-tier organisations. I believe the online BBA degree program at CU-Online groomed my skills and personality which were necessary for my overall career development and for getting hired in a good organisation.',
  },
  {
    id: 'muttappa-bhimappa',
    name: 'Muttappa Bhimappa Muttalageri',
    uid: 'O21BBA16055',
    program: 'Bachelor of Business Administration',
    programFilter: 'BBA',
    role: 'Operations Officer',
    highlight: 'Hands-on business projects translated into operational leadership',
    courseCode: 'b9a9d8e7-8ba6-40b3-a496-18b43b1fc385',
    quote:
      'The online BBA degree program at CU-Online opened doors and expanded my mind in the best possible way. The program has given me opportunities to dive deeply into the heart of real-life projects and assignments that made me learn in the best way possible.',
  },
  {
    id: 'sarvesh-joglekar',
    name: 'Sarvesh Joglekar',
    uid: 'O21BCA16150',
    program: 'Bachelor of Computer Applications',
    programFilter: 'BCA',
    role: 'Senior Developer',
    highlight: 'Mastered core programming languages for production software',
    courseCode: '32cf113a-a383-48d3-8f3d-4ac7fd5d22a7',
    quote:
      'I got familiar with the latest technology and innovative methods in the world of computers and technology in my online BCA degree program at CU Online. I learnt core concepts of computers and various high-level computer languages that are useful in developing websites and software. It was a rich learning experience where my instructors supported me to grow abundantly.',
  },
  {
    id: 'kawale-komal-prashant',
    name: 'Kawale Komal Prashant',
    uid: 'O21BCA16075',
    program: 'Bachelor of Computer Applications',
    programFilter: 'BCA',
    role: 'Motion Graphics Animator & Graphic Designer',
    highlight: 'Live coding sessions built clean, glitch-free project skills',
    courseCode: '32cf113a-a383-48d3-8f3d-4ac7fd5d22a7',
    quote:
      'The subject and industry knowledge that I gained in my online BCA degree program with CU-Online helped me to delve deep into the world of software and program development. During the live classes, my mentors taught me the various steps of coding which are beneficial to me in ensuring that the projects that I work on are free of glitches.',
  },
  {
    id: 'stalin-mathias',
    name: 'Stalin Mathias',
    uid: 'O21MJM16004',
    program: 'Master of Arts in Journalism and Mass Communication',
    programFilter: 'MA JMC',
    role: 'Sports PR Officer & Sports Commentator',
    highlight: 'Built confidence across reporting, anchoring, and media PR',
    courseCode: '43317054-b882-4c7f-88cd-0c327bb79a13',
    quote:
      'The communication and presentation skills that I learned in my online MA-JMC degree program at CU-Online have turned me into a personality who can face the challenges of the world. Online Master of Arts in Journalism and Mass Communication gave me abundant exposure to careers associated with the program such as editing, reporting, anchoring and much more which helped me in choosing a dream career.',
  },
  {
    id: 'jyotsna-bhatia',
    name: 'Jyotsna Bhatia',
    uid: 'O21MJM16077',
    program: 'Master of Arts in Journalism and Mass Communication',
    programFilter: 'MA JMC',
    role: 'Director',
    highlight: 'Self-paced flexibility designed for working leaders & families',
    courseCode: '43317054-b882-4c7f-88cd-0c327bb79a13',
    quote:
      'For students who hold down jobs and have family obligations and are thinking about going back to learning, flexibility in terms of options for study and support is paramount. The online program allowed me to go at my own pace and balance other priorities as well.',
  },
  {
    id: 'nikhil-suman',
    name: 'Nikhil Suman',
    uid: 'O21BJM16035',
    program: 'Bachelor of Arts – Journalism & Mass Communication',
    programFilter: 'BA JMC',
    role: 'Digital Marketing Manager',
    highlight: 'Hands-on media tasks prepared for agency & brand leadership',
    courseCode: '75e99af2-d5c8-43c4-9bc5-9b42320b8cce',
    quote:
      'CU-Online Learning had opportunities for me to get involved where I could gain hands-on experience before I was tasked with it for living. My instructors entrusted me with tasks where I had to step out of my comfort zone so I could learn from each step.',
  },
  {
    id: 'anantha-shayana',
    name: 'Anantha Shayana',
    uid: 'O21BJM16042',
    program: 'Bachelor of Arts – Journalism & Mass Communication',
    programFilter: 'BA JMC',
    role: 'Media & Content Strategist',
    highlight: 'Weekly interactive faculty engagement & personalized support',
    courseCode: '75e99af2-d5c8-43c4-9bc5-9b42320b8cce',
    quote:
      'The course is so much more interactive than I ever expected. I never expected to have the level of engagement I had with my professors. I found incredible support within my program and feel I learned something new every week.',
  },
  {
    id: 'rakesh-dhanraj-lanjewar',
    name: 'Rakesh Dhanraj Lanjewar',
    uid: 'O21MSD16122',
    program: 'Master of Science in Data Science',
    programFilter: 'M.Sc.',
    role: 'Senior Software Engineer',
    highlight: 'Cross-industry data science readiness & peer networking',
    courseCode: '6a4139fd-8f9a-4de7-92f6-acfd2372a81c',
    quote:
      'My time at CU-Online Learning contributed to my preparation for being able to fit into nearly any industry. With the best people and opportunities I was exposed to, I believe I made the right decision, and learning here was well worth it.',
  },
  {
    id: 'princy-salvin-xavier',
    name: 'Princy Salvin Xavier',
    uid: 'O21MSD16079',
    program: 'Master of Science in Data Science',
    programFilter: 'M.Sc.',
    role: 'Deputy Manager',
    highlight: 'Cohort collaboration & industry-relevant data science curriculum',
    courseCode: '6a4139fd-8f9a-4de7-92f6-acfd2372a81c',
    quote:
      'CU-Online Learning is an amazing place to learn and grow. I learned skills with experts of their respective fields. The curriculum is extremely relevant to my future career options, and I connected with other students in my cohort during live sessions and continued networking outside classrooms too.',
  },
];

export const BLOG_ARTICLES_LIST: BlogArticleItem[] = [
  {
    id: 'cfa-vs-acca-vs-cma',
    title: 'CFA vs ACCA vs CMA: Which Finance Credential Fits After BBA or MCom?',
    category: 'Career Strategy',
    date: 'November 27, 2026',
    readTime: '6 min read',
    author: 'Chandigarh University Online',
    recommendedProgram: 'Online MBA & Online BBA',
    courseCode: '51605bf7-170e-477c-916d-6ab8bd653e80',
    excerpt:
      'Compare CFA, ACCA and CMA after BBA or MCom. Explore eligibility, fees, exam structure, duration, career scope and how to choose the right finance qualification.',
    paragraphs: [
      'Graduates completing an Online BBA, BCom, or Online MBA frequently weigh three premier global finance designations: the Chartered Financial Analyst (CFA), the Association of Chartered Certified Accountants (ACCA), and the Certified Management Accountant (US CMA).',
      'While all three carry strong global recognition, they lead toward distinct career tracks. CFA is tailored for equity research, portfolio management, and investment banking; ACCA specializes in international IFRS reporting, statutory audit, and Big-4 assurance; while CMA focuses on corporate FP&A, cost management, and CFO-track decision support.',
      'For learners pursuing an Online BBA or Online MBA at Chandigarh University Online, pairing flexible weekend LMS learning with one of these credentials significantly accelerates early-career placement and compensation growth.',
    ],
    keyTakeaways: [
      'Choose CFA if your target roles are Asset Management, Equity Research, or Investment Banking.',
      'Choose ACCA for multinational IFRS Accounting, External Audit, and Global Shared Services.',
      'Choose US CMA for faster completion (6–12 months) focused on Corporate Finance & FP&A.',
    ],
  },
  {
    id: 'full-stack-developer-interview',
    title: 'Full Stack Developer Interview Questions and Answers',
    category: 'Tech & AI',
    date: 'November 26, 2026',
    readTime: '8 min read',
    author: 'Chandigarh University Online',
    recommendedProgram: 'Online MCA & Online BCA',
    courseCode: 'e65ff216-4bd8-460e-a6b9-6d1e8dca9202',
    excerpt:
      'Explore 20 full stack developer interview questions and answers covering programming fundamentals, frontend development, databases, APIs and practical problem-solving.',
    paragraphs: [
      'Modern technical interviews assess not only syntax knowledge but also end-to-end architectural reasoning—from React component state and browser rendering performance to RESTful API design, authentication security, and SQL query indexing.',
      'Recruiters consistently ask candidates to explain how virtual DOM diffing works, why database transactions require ACID properties, how JWT and HttpOnly cookies protect user sessions, and how caching reduces backend latency.',
      'Students enrolled in Online BCA and Online MCA Full Stack Development build real capstone applications so they can walk interviewers through concrete production trade-offs.',
    ],
    keyTakeaways: [
      'Master JavaScript event loop, closures, promises, and TypeScript type safety.',
      'Be ready to design normalized SQL schemas and explain B-Tree index performance.',
      'Practice explaining real project trade-offs around error handling, security, and scaling.',
    ],
  },
  {
    id: 'online-degree-digilocker',
    title: 'How to Get Your Online Degree on DigiLocker and Verify It for Employers',
    category: 'Credentials & NEP 2020',
    date: 'November 25, 2026',
    readTime: '5 min read',
    author: 'Chandigarh University Online',
    recommendedProgram: 'All UGC-Entitled Online Degrees',
    courseCode: '51605bf7-170e-477c-916d-6ab8bd653e80',
    excerpt:
      'Find out how to get your online degree certificate on DigiLocker. Explore the steps to access, download, share and verify academic documents for employers.',
    paragraphs: [
      'Under UGC regulations, degrees awarded by UGC-entitled institutions like Chandigarh University Online carry complete parity with conventional on-campus degrees for government jobs, higher education, and corporate hiring.',
      'Through the National Academic Depository (NAD) integration on DigiLocker, graduates can pull cryptographically signed digital marksheets and degree certificates directly into their verified Aadhaar-linked wallet.',
      'Employers and background-verification agencies can scan the embedded QR code or verify the issued URI instantaneously, eliminating paper delays during onboarding.',
    ],
    keyTakeaways: [
      'Sign in to DigiLocker and search for Chandigarh University under NAD Education.',
      'Provide your University Roll Number / Registration ID and passing year.',
      'Share verified digital credentials directly with HR teams and global credential evaluators.',
    ],
  },
  {
    id: 'business-analyst-interview-questions',
    title: 'Business Analyst Interview Questions (Freshers and Experienced)',
    category: 'Analytics & MBA',
    date: 'November 24, 2026',
    readTime: '7 min read',
    author: 'Chandigarh University Online',
    recommendedProgram: 'Online MBA & Online BBA',
    courseCode: '51605bf7-170e-477c-916d-6ab8bd653e80',
    excerpt:
      'Prepare for business analyst interviews with key questions and sample answers for freshers and experienced candidates, plus expert tips and a 7-day prep roadmap.',
    paragraphs: [
      'Business Analysts bridge corporate strategy and engineering execution by translating ambiguous business problems into clear Business Requirements Documents (BRDs), process diagrams, and measurable KPIs.',
      'Interview panels typically probe requirement elicitation techniques, stakeholder conflict resolution, SQL joins/aggregations, and how you prioritize features using MoSCoW or RICE scoring.',
      'Whether you are transitioning from an Online BBA or upskilling through an Online MBA, structuring your answers with the STAR method makes your analytical impact clear and memorable.',
    ],
    keyTakeaways: [
      'Know the difference between BRD, FRD, and Agile User Stories with acceptance criteria.',
      'Practice SQL window functions, GROUP BY queries, and Excel/Power BI KPI modeling.',
      'Prepare two real case examples showing measurable revenue growth or cost savings.',
    ],
  },
  {
    id: 'product-manager-without-engineering',
    title: 'How to Become a Product Manager Without an Engineering Degree',
    category: 'Career Strategy',
    date: 'November 23, 2026',
    readTime: '6 min read',
    author: 'Chandigarh University Online',
    recommendedProgram: 'Online MBA & Online BBA',
    courseCode: '51605bf7-170e-477c-916d-6ab8bd653e80',
    excerpt:
      'There is no mandatory engineering prerequisite to become a product manager. Learn how customer empathy, analytical thinking, and MBA/BBA foundations open PM roles.',
    paragraphs: [
      'Product management sits at the intersection of user experience, business viability, and technology feasibility. While technical literacy helps you collaborate smoothly with engineers, many successful PMs come from commerce, arts, operations, and business management backgrounds.',
      'Hiring managers prioritize structured problem solving, user research synthesis, funnel metrics (activation, retention, LTV), and clear cross-functional communication over writing production backend code.',
      'Online BBA and Online MBA learners can break into Associate Product Manager roles by building a 2–3 case study portfolio tearing down real apps and proposing data-backed improvements.',
    ],
    keyTakeaways: [
      'Build product sense by studying onboarding flows, retention loops, and pricing models.',
      'Learn API basics, analytics dashboards, and A/B testing fundamentals.',
      'Showcase a concise product portfolio alongside your management degree.',
    ],
  },
  {
    id: 'academic-bank-of-credits-abc',
    title: 'Academic Bank of Credits (ABC) for Online Learners: How Credits Are Stored & Used',
    category: 'Credentials & NEP 2020',
    date: 'November 20, 2026',
    readTime: '5 min read',
    author: 'Chandigarh University Online',
    recommendedProgram: 'All UG & PG Online Programs',
    courseCode: 'b9a9d8e7-8ba6-40b3-a496-18b43b1fc385',
    excerpt:
      'The Academic Bank of Credits (ABC) makes higher education flexible for online learners by allowing verified credit storage, transfer, and redemption.',
    paragraphs: [
      'Introduced under India’s National Education Policy (NEP 2020), the Academic Bank of Credits (ABC) functions as a digital academic ledger managed via DigiLocker.',
      'Every semester completed at a UGC-recognized online university deposits verified academic credits into the learner’s unique 12-digit ABC ID account, enabling seamless credit mobility across institutions.',
      'Generating your ABC ID and UGC-DEB ID ahead of admission ensures faster document verification and full regulatory compliance throughout your degree.',
    ],
    keyTakeaways: [
      'Generate your free 12-digit ABC ID directly through DigiLocker before admission.',
      'Credits remain securely stored for up to 7 years for academic flexibility.',
      'Mandatory for all UGC-DEB entitled online undergraduate and postgraduate cohorts.',
    ],
  },
  {
    id: 'mba-after-bcom-specialisations',
    title: 'MBA After BCom: Which Specialisation Pays Off for Commerce Graduates?',
    category: 'Analytics & MBA',
    date: 'November 19, 2026',
    readTime: '6 min read',
    author: 'Chandigarh University Online',
    recommendedProgram: 'Online MBA & MBA FinTech',
    courseCode: '51605bf7-170e-477c-916d-6ab8bd653e80',
    excerpt:
      'Compare top MBA specialisations after BCom—including Finance, FinTech, Business Analytics, Marketing, and HRM—based on roles, salary growth, and skills.',
    paragraphs: [
      'Commerce graduates enter an MBA with a strong head start in financial accounting, taxation, and business economics. Choosing the right specialisation turns that foundation into high-growth corporate leadership.',
      'Finance and FinTech (in collaboration with Grant Thornton Bharat) remain top picks for banking, advisory, and corporate treasury roles, while Business Analytics opens doors to data-driven consulting and strategy.',
      'Online MBA allows working commerce graduates to continue gaining corporate experience while earning an accredited postgraduate degree.',
    ],
    keyTakeaways: [
      'MBA Finance / FinTech leverages BCom accounting fluency for high-paying advisory tracks.',
      'Business Analytics pairs commerce fundamentals with SQL, Excel, and BI visualization.',
      'Dual-specialisation flexibility prepares graduates for cross-functional leadership.',
    ],
  },
  {
    id: 'apaar-id-online-degree',
    title: 'APAAR ID and Your Online Degree: What Students Must Link Before Admission',
    category: 'Credentials & NEP 2020',
    date: 'November 18, 2026',
    readTime: '4 min read',
    author: 'Chandigarh University Online',
    recommendedProgram: 'All UG & PG Online Programs',
    courseCode: '51605bf7-170e-477c-916d-6ab8bd653e80',
    excerpt:
      'Understand what APAAR ID is, why universities request it during online admission, and how to link it smoothly with your ABC and UGC-DEB profile.',
    paragraphs: [
      'APAAR (Automated Permanent Academic Account Registry) is India’s unified “One Nation, One Student ID” framework designed to connect school records, higher education credits, and skill certifications securely.',
      'When applying for online UG or PG programs, creating and linking your APAAR ID alongside your ABC ID simplifies enrollment verification and prevents duplicate credential issues.',
    ],
    keyTakeaways: [
      'APAAR ID consolidates academic records across institutions in one verified registry.',
      'Takes under 3 minutes to generate via the official DigiLocker / Academic Bank portal.',
    ],
  },
  {
    id: 'government-jobs-after-bca',
    title: 'Government Jobs After BCA: Exams, Posts and Eligibility for Online BCA Graduates',
    category: 'Tech & AI',
    date: 'November 17, 2026',
    readTime: '7 min read',
    author: 'Chandigarh University Online',
    recommendedProgram: 'Online BCA',
    courseCode: '32cf113a-a383-48d3-8f3d-4ac7fd5d22a7',
    excerpt:
      'Explore government IT and administrative job opportunities after Online BCA, including UPSC, SSC CGL, IBPS IT Officer, NIC, and state PSC roles.',
    paragraphs: [
      'Because Chandigarh University’s Online BCA is UGC-entitled and NAAC A+ accredited, graduates meet the exact bachelor’s degree eligibility criteria required for Central and State Government competitive exams.',
      'Popular career avenues include SSC CGL, UPSC Civil Services, IBPS Specialist IT Officer, NIC Scientific/Technical Assistant posts, and railway/defence technical wings.',
    ],
    keyTakeaways: [
      'UGC-entitled Online BCA holds equal validity to regular BCA for government recruitment.',
      'Combine degree coursework with quantitative aptitude and CS core prep for PSU/IT exams.',
    ],
  },
  {
    id: 'data-analyst-salary-india',
    title: 'Data Analyst Salary in India 2026: By Experience, City and Skill',
    category: 'Analytics & MBA',
    date: 'November 16, 2026',
    readTime: '6 min read',
    author: 'Chandigarh University Online',
    recommendedProgram: 'Online M.Sc. Data Science & MCA',
    courseCode: '6a4139fd-8f9a-4de7-92f6-acfd2372a81c',
    excerpt:
      'Explore Data Analyst compensation trends in India across entry-level, mid-level, and senior tiers along with high-value tools like SQL, Python, and Power BI.',
    paragraphs: [
      'Demand for data analysts across fintech, e-commerce, healthcare, and SaaS continues to surge across Bengaluru, Gurugram, Mumbai, Hyderabad, and Pune.',
      'Candidates pairing SQL and Power BI with Python statistical modeling and domain storytelling command significantly higher salary bands than spreadsheet-only analysts.',
    ],
    keyTakeaways: [
      'Core skill stack: SQL + Excel + Power BI/Tableau + Python (Pandas/NumPy).',
      'Online M.Sc. Data Science builds both statistical rigor and applied industry portfolios.',
    ],
  },
  {
    id: 'power-bi-vs-tableau-vs-excel',
    title: 'Power BI vs Tableau vs Excel: Which Analytics Tool Should MBA Students Learn First?',
    category: 'Analytics & MBA',
    date: 'November 13, 2026',
    readTime: '5 min read',
    author: 'Chandigarh University Online',
    recommendedProgram: 'Online MBA',
    courseCode: '51605bf7-170e-477c-916d-6ab8bd653e80',
    excerpt:
      'Compare Power BI, Tableau, and Microsoft Excel for MBA learners with a structured 12-week roadmap to build corporate dashboarding fluency.',
    paragraphs: [
      'Every MBA graduate needs Excel mastery (PivotTables, XLOOKUP, financial modeling) as Day-1 table stakes, followed closely by Microsoft Power BI for automated enterprise reporting and DAX metrics.',
      'Tableau remains widely adopted in consulting and product analytics firms where visual storytelling and exploratory slicing take center stage.',
    ],
    keyTakeaways: [
      'Start with Excel modeling, then progress to Power BI + DAX for enterprise BI workflows.',
      'Showcase 2 interactive executive dashboards on GitHub or LinkedIn before placement interviews.',
    ],
  },
  {
    id: 'online-mca-vs-bca-certifications',
    title: 'Online MCA vs BCA + Certifications: What is a Better Career Path?',
    category: 'Tech & AI',
    date: 'November 05, 2026',
    readTime: '6 min read',
    author: 'Chandigarh University Online',
    recommendedProgram: 'Online MCA (AI & ML / Full Stack / Agentic AI)',
    courseCode: 'e65ff216-4bd8-460e-a6b9-6d1e8dca9202',
    excerpt:
      'Compare pursuing an accredited Online MCA against stacking short-term certifications after BCA for long-term engineering leadership and eligibility.',
    paragraphs: [
      'Short-term bootcamps teach individual frameworks quickly, yet enterprise HR filters, international work visas, and senior engineering leadership tracks often require a postgraduate master’s credential.',
      'Online MCA specializations in AI & ML, Full Stack Development, Cloud Computing, Data Analytics, and Agentic AI deliver both recognized postgraduate degree status and industry-aligned technical depth.',
    ],
    keyTakeaways: [
      'Online MCA unlocks postgraduate eligibility for global tech roles and senior pay bands.',
      'Specialized tracks combine university credibility with practical modern engineering stacks.',
    ],
  },
];
