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
  category: string;
  date: string;
  readTime: string;
  author: string;
  excerpt: string;
  featuredImage?: string;
  featuredImageAlt?: string;
  featuredImageTitle?: string;
  contentHtml?: string;
  paragraphs: string[];
  keyTakeaways: string[];
  faqs?: Array<{ question: string; answer: string }>;
  tags?: string[];
  focusKeyword?: string;
  recommendedProgram: string;
  courseCode?: string;
  metaTitle?: string;
  metaDescription?: string;
  createdAt?: string;
  updatedAt?: string;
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
    id: 'online-cu-review-2027-fees-courses-placements-honest-verdict',
    title: 'Online CU Review 2027: Fees, Courses, Placements & Honest Verdict',
    category: 'University News',
    date: 'December 05, 2026',
    createdAt: '2026-12-05T20:00:00.000Z',
    updatedAt: '2026-12-05T20:00:00.000Z',
    readTime: '9 min read',
    author: 'Chandigarh University Online',
    recommendedProgram: 'Online MBA & All UGC-Entitled Programs',
    courseCode: '51605bf7-170e-477c-916d-6ab8bd653e80',
    focusKeyword: 'Online CU Review 2027',
    metaTitle: 'Online CU Review 2027: Fees, Courses, Placements & Honest Verdict',
    metaDescription:
      'Complete Online CU Review 2027 covering Chandigarh University Online UGC-DEB approval, NAAC A+ accreditation, updated UG/PG fees, LMS experience, placements, pros & cons.',
    featuredImage: '/assets/aistudio/CU_Online_Review_2027_Banner_4b564a60.png',
    featuredImageAlt: 'Online CU Review 2027: Fees, Courses, Placements & Honest Verdict Banner',
    featuredImageTitle: 'Online CU Review 2027 — Fees, Courses, Placements & Honest Verdict',
    tags: [
      'University News',
      'Online CU Review 2027',
      'Online MBA',
      'Online BCA',
      'Chandigarh University Online',
    ],
    excerpt:
      'An independent 2027 student & career review of Chandigarh University Online (CU Online): UGC-DEB validity, updated UG & PG fee structure, Harvard-backed MBA modules, 300+ hiring partners, LMS quality, and an honest verdict.',
    contentHtml: `<h2>1. Quick Overview: Is Chandigarh University Online Worth It in 2027?</h2>
<p>If you are a working professional, fresh 10+2 graduate, or career-switcher considering a flexible Indian degree, <strong>Chandigarh University Online (CU Online)</strong> remains one of the strongest private university options in India heading into 2027. Backed by <strong>UGC-DEB entitlement</strong>, <strong>NAAC A+ accreditation</strong>, <strong>NIRF Top 20 standing</strong>, and <strong>WES recognition</strong>, its online degrees carry legal parity with conventional on-campus degrees for private sector hiring, government exams, and higher studies.</p>
<p>Where CU Online truly differentiates itself is affordability paired with industry-integrated learning: students can book a seat with just <strong>₹10,000</strong>, study via a 24x7 mobile-friendly LMS with live weekend classes and recorded lectures, and take proctored online exams on flexible schedules.</p>

<h2>2. Accreditations, Rankings &amp; Global Recognition</h2>
<p>Before paying any fee, degree validity is the #1 concern for online students. CU Online holds all mandatory statutory approvals and international recognitions:</p>
<ul>
  <li><strong>UGC-DEB Entitled:</strong> Fully approved by the University Grants Commission – Distance Education Bureau for both undergraduate and postgraduate degree programs.</li>
  <li><strong>NAAC A+ Grade:</strong> Top-tier institutional quality rating verifying academic standards, curriculum rigor, and student support systems.</li>
  <li><strong>NIRF Top 20 University &amp; QS World Ranked:</strong> Recognized as the #1 Private Indian University in QS World Rankings with strong international standing.</li>
  <li><strong>WES Recognized:</strong> World Education Services recognition simplifies international credential evaluation for Canada, US, and global immigration/study pathways.</li>
  <li><strong>Harvard Business Publishing Education (HBPE) &amp; Microsoft Content:</strong> Online MBA students access Harvard ManageMentor modules &amp; case studies, while Online MCA learners train on Microsoft cloud &amp; AI workflows.</li>
</ul>

<h2>3. Complete Online CU Courses &amp; 2027 Fee Structure</h2>
<p>CU Online offers three career-focused undergraduate degrees (3 years / 6 semesters) and five postgraduate degrees (2 years / 4 semesters). Note that early-bird scholarship rebates significantly bring down effective total fees when you enroll before batch deadlines:</p>
<table>
  <thead>
    <tr>
      <th>Program</th>
      <th>Duration &amp; Credits</th>
      <th>Standard Fee</th>
      <th>Early-Bird Scholarship Fee</th>
      <th>Per Semester (Scholarship)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Online MBA</strong> (20+ Specializations + Dual)</td>
      <td>2 Years (4 Sem, 84 Credits)</td>
      <td>₹2,20,000</td>
      <td><strong>₹1,90,400</strong></td>
      <td>₹47,600 / sem</td>
    </tr>
    <tr>
      <td><strong>Online MCA</strong> (AI &amp; ML, Full Stack, Cloud, Agentic AI)</td>
      <td>2 Years (4 Sem, 80 Credits)</td>
      <td>₹1,55,000</td>
      <td><strong>₹1,31,250</strong></td>
      <td>₹32,813 / sem</td>
    </tr>
    <tr>
      <td><strong>Online M.Sc.</strong> (Data Science / Mathematics)</td>
      <td>2 Years (4 Sem, 84 Credits)</td>
      <td>₹1,46,668</td>
      <td><strong>₹1,27,500</strong></td>
      <td>₹31,875 / sem</td>
    </tr>
    <tr>
      <td><strong>Online MA</strong> (JMC / English / Economics)</td>
      <td>2 Years (4 Sem, 80 Credits)</td>
      <td>₹1,45,000</td>
      <td><strong>₹75,000 – ₹1,08,750</strong></td>
      <td>₹18,750 – ₹27,188 / sem</td>
    </tr>
    <tr>
      <td><strong>Online BBA</strong> (General, ACCA &amp; Industry Tracks)</td>
      <td>3 Years (6 Sem, 120 Credits)</td>
      <td>₹1,75,002</td>
      <td><strong>₹1,57,500</strong></td>
      <td>₹26,250 / sem</td>
    </tr>
    <tr>
      <td><strong>Online BCA</strong> (Full Stack, Cloud &amp; AI Readiness)</td>
      <td>3 Years (6 Sem, 120 Credits)</td>
      <td>₹1,77,000</td>
      <td><strong>₹1,49,999</strong></td>
      <td>₹25,000 / sem</td>
    </tr>
    <tr>
      <td><strong>Online BA-JMC</strong> (Journalism &amp; Mass Communication)</td>
      <td>3 Years (6 Sem, 120 Credits)</td>
      <td>₹1,75,002</td>
      <td><strong>₹1,31,252</strong></td>
      <td>₹21,875 / sem</td>
    </tr>
  </tbody>
</table>
<p><strong>Payment Flexibility:</strong> Zero-cost monthly EMI plans and semester-wise payment options are available, alongside the ₹10,000 initial seat reservation amount.</p>

<h2>4. LMS Quality, Classes &amp; Exam Experience</h2>
<p>From student feedback across working professionals in IT, finance, government service, and media, CU Online’s LMS scores consistently high on usability and flexibility:</p>
<ul>
  <li><strong>Live + Recorded Sessions:</strong> Weekend interactive live classes with Chandigarh University faculty, backed by HD on-demand recordings inside the LMS mobile app and web portal.</li>
  <li><strong>On-Demand Online Proctored Exams:</strong> Examinations are conducted online with AI &amp; human proctoring, removing the need to travel to physical test centers—huge for full-time employees and international learners.</li>
  <li><strong>Dedicated Student Mentors:</strong> Each cohort is assigned an academic coordinator for ABC ID / APAAR ID linking, assignment deadlines, and project submission support.</li>
</ul>

<h2>5. Placements, Hiring Partners &amp; Career Support</h2>
<p>Unlike passive correspondence courses, CU Online integrates career services directly into its degree roadmap. Graduates gain access to interview preparation bootcamps, resume workshops, LinkedIn portfolio clinics, and virtual placement drives featuring <strong>300+ corporate hiring partners</strong> including <strong>Google, Amazon, Cognizant, Infosys, HCL, Accenture, Flipkart, HP, and Zomato</strong>.</p>
<p>Real alumni outcomes span roles from Software Engineers, Data Analysts, and Business Development Managers to CEOs and Central Government officers who upgraded their qualifications without resigning from full-time jobs.</p>

<h2>6. Honest Verdict: Pros &amp; Cons in 2027</h2>
<h3>What Works Great (Pros)</h3>
<ul>
  <li>Legitimate UGC-DEB entitlement, NAAC A+, NIRF Top 20, and WES international recognition.</li>
  <li>20+ MBA specializations—including FinTech with Grant Thornton Bharat—and modern MCA tracks like Agentic AI &amp; Cloud Computing.</li>
  <li>Highly competitive early-bird fees with ₹10,000 booking and semester/EMI options.</li>
  <li>100% online exams and DigiLocker / NAD digital degree verification for hassle-free corporate onboarding.</li>
</ul>
<h3>Who Should Think Carefully (Cons / Trade-offs)</h3>
<ul>
  <li>As with every online degree, self-discipline matters—networking happens through live sessions and virtual cohorts rather than a physical campus canteen.</li>
  <li>Students seeking traditional 2-year full-time campus hostel life or classroom-based investment banking feeder pipelines should opt for on-campus programs.</li>
</ul>
<p><strong>Final Rating (4.7 / 5):</strong> For working professionals, entrepreneurs, and graduates seeking an accredited, globally recognized Indian degree at high ROI without pausing their salary, Chandigarh University Online is easily one of the top choices in 2027.</p>`,
    paragraphs: [
      'Chandigarh University Online (CU Online) enters 2027 as one of India’s strongest UGC-DEB entitled, NAAC A+ accredited, NIRF Top 20, and WES-recognized online degree universities, offering full degree parity for corporate jobs, government exams, and global higher education.',
      'With early-bird scholarships, UG fees start around ₹21,875–₹26,250 per semester (Online BA-JMC, BCA, BBA) while PG degrees range from ₹18,750/sem for Online MA to ₹32,813/sem for Online MCA and ₹47,600/sem for the Harvard-backed Online MBA, backed by ₹10,000 seat reservation and zero-cost EMI.',
      'The 24x7 LMS pairs live weekend faculty sessions with recorded modules and online proctored exams, while career support connects learners to 300+ hiring partners including Google, Amazon, Cognizant, Infosys, HCL, Accenture, Flipkart, HP, and Zomato.',
    ],
    keyTakeaways: [
      'UGC-DEB entitled, NAAC A+ accredited, NIRF Top 20 & WES recognized with DigiLocker NAD verification.',
      'Early-bird 2027 fees: Online MBA ₹1,90,400 | MCA ₹1,31,250 | BCA ₹1,49,999 | BBA ₹1,57,500 (zero-cost EMI & ₹10,000 booking).',
      '20+ MBA specializations (with Harvard Business Publishing modules) and modern MCA AI/ML, Full Stack & Agentic AI tracks.',
      '300+ hiring partners plus online proctored exams—ideal for working professionals and career switchers.',
    ],
    faqs: [
      {
        question: 'Is a Chandigarh University Online degree valid for government jobs and abroad?',
        answer:
          'Yes. Chandigarh University Online degrees are UGC-DEB entitled and carry equal legal validity to conventional regular degrees for UPSC, SSC, banking, PSU recruitment, higher studies in India, and global WES credential evaluation.',
      },
      {
        question: 'What are the Online CU MBA and MCA fees in 2027?',
        answer:
          'Under the 2027 early-bird scholarship structure, Online MBA total fee is ₹1,90,400 (₹47,600 per semester) and Online MCA is ₹1,31,250 (₹32,813 per semester), with ₹10,000 seat booking and EMI options available.',
      },
      {
        question: 'Are exams at CU Online conducted completely online?',
        answer:
          'Yes. Semester examinations at Chandigarh University Online are conducted 100% online via remote proctoring, so students do not need to visit physical exam centers.',
      },
      {
        question: 'Does CU Online provide placement assistance?',
        answer:
          'Yes. Learners receive resume building, mock interviews, career mentoring, and placement access across 300+ corporate hiring partners including Google, Amazon, Infosys, Cognizant, Accenture, and HCL.',
      },
    ],
  },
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
