export type HeaderSectionId =
  | 'about'
  | 'programs'
  | 'admissions'
  | 'stories'
  | 'blogs';

export interface DetailHighlight {
  label: string;
  value: string;
}

export interface HeaderDetailItem {
  id: string;
  sectionId: HeaderSectionId;
  group?: 'bachelor' | 'master' | 'external' | 'main';
  column?: 1 | 2;
  shortTitle?: string;
  title: string;
  subtitle: string;
  smallPrefix?: string;
  boldTitle?: string;
  tinted?: boolean;
  summary: string;
  externalUrl?: string;
  brochureUrl?: string;
  comprehensive: {
    overview: string[];
    highlights: DetailHighlight[];
    keyPointsTitle: string;
    keyPoints: string[];
    ctaLabel?: string;
    courseCode?: string;
  };
}

export interface HeaderNavSection {
  id: HeaderSectionId;
  label: string;
  hasChevron: boolean;
  items: HeaderDetailItem[];
}

export const HEADER_NAV_SECTIONS: HeaderNavSection[] = [
  {
    id: 'about',
    label: 'About Us',
    hasChevron: true,
    items: [
      {
        id: 'about-cu-online',
        sectionId: 'about',
        group: 'main',
        title: 'About Us',
        subtitle: 'NAAC A+ · QS Top 1% Global University',
        summary: 'Discover Chandigarh University Online and its UGC-entitled digital degree programs.',
        comprehensive: {
          overview: [
            'CU Online, the Centre for Distance and Online Education (CDOE) of Chandigarh University, delivers world-class education with the same academic rigour as our on-campus programs—plus convenience, flexibility, and digital innovation.',
            'Ranked among the Top 1% of universities worldwide by QS, Chandigarh University ensures learners everywhere can access globally recognised education without compromising on quality.',
            'All CU Online degree programs are enriched with Harvard ManageMentor, giving students on-demand access to leadership, strategy, and management resources used by top global corporations. MBA students also integrate Harvard Business School Online’s CORe concepts.',
          ],
          highlights: [
            { label: 'Accreditation', value: 'NAAC A+ Grade' },
            { label: 'Entitlement', value: 'UGC-DEB Approved' },
            { label: 'Global Standing', value: 'QS Top 1% Worldwide' },
            { label: 'Enrichment', value: 'Harvard ManageMentor' },
          ],
          keyPointsTitle: 'What Makes CU Online Stand Out',
          keyPoints: [
            'Degrees carry the exact same academic validity as regular on-campus university programs.',
            '24x7 interactive LMS with live weekend classes, recorded lectures, and e-libraries.',
            'Qualified faculty from IITs, NITs, IIMs, and industry leaders.',
            'Dedicated placement assistance with 300+ hiring partners worldwide.',
          ],
          ctaLabel: 'Apply Now',
        },
      },
      {
        id: 'vision-mission',
        sectionId: 'about',
        group: 'main',
        title: 'Vision & Mission',
        subtitle: 'Continuous Growth & Digital Empowerment',
        summary: 'Inspiring lifelong learning through technology-driven higher education.',
        comprehensive: {
          overview: [
            'Chandigarh University Online is driven by a mission to foster lifelong learning, empower learners through technology, and build a global community of changemakers.',
            'Our core values—Human Dignity, Empathy, Inclusivity, and Academic Rigour—guide every virtual classroom interaction.',
          ],
          highlights: [
            { label: 'Pillar 1', value: 'Lifelong Learning' },
            { label: 'Pillar 2', value: 'Tech Innovation' },
            { label: 'Pillar 3', value: 'Global Community' },
            { label: 'Core Value', value: 'Human Dignity' },
          ],
          keyPointsTitle: 'Strategic Objectives',
          keyPoints: [
            'Inspire continuous intellectual growth and professional development across borders.',
            'Leverage interactive LMS tools and adaptive teaching practices.',
            'Connect students, faculty, and industry mentors in collaborative digital cohorts.',
          ],
        },
      },
      {
        id: 'leadership',
        sectionId: 'about',
        group: 'main',
        title: 'Leadership',
        subtitle: 'Hon’ble Chancellor & Academic Council',
        summary: 'Know the academic leaders behind Chandigarh University Online.',
        comprehensive: {
          overview: [
            'Under the visionary leadership of Hon’ble Chancellor S. Satnam Singh Sandhu, Chandigarh University has ranked #1 among private universities in India in QS World University Rankings and earned an A+ grade from NAAC.',
            'Our faculty includes distinguished academicians from IITs, NITs, and global universities dedicated to mentoring online learners.',
          ],
          highlights: [
            { label: 'Chancellor', value: 'S. Satnam Singh Sandhu' },
            { label: 'Faculty Pool', value: 'IITs, NITs & Global' },
            { label: 'Mentorship', value: 'Dedicated Advisors' },
            { label: 'Office Hours', value: 'Live Faculty Support' },
          ],
          keyPointsTitle: 'Academic Governance Highlights',
          keyPoints: [
            'Curriculum reviewed regularly by industry boards and senior professors.',
            'Weekly live office hours for personalized doubt resolution.',
            'Dedicated student facilitation desk for seamless academic progress.',
          ],
        },
      },
      {
        id: 'recognitions-approvals',
        sectionId: 'about',
        group: 'main',
        title: 'Recognitions & Approvals',
        subtitle: 'UGC-DEB · NAAC A+ · NIRF · WES',
        summary: 'Statutorily approved online degrees recognized in India and abroad.',
        comprehensive: {
          overview: [
            'Chandigarh University is recognized by the University Grants Commission (UGC) and holds UGC-DEB entitlement for its Centre for Distance and Online Education (CDOE).',
            'With NAAC A+ accreditation, top NIRF rankings, QS World University Rankings standing, and WES acceptance, CU Online degrees are valid for government exams, corporate roles, and international education.',
          ],
          highlights: [
            { label: 'NAAC Grade', value: 'A+ Accredited' },
            { label: 'Statutory Body', value: 'UGC-DEB Entitled' },
            { label: 'National Rank', value: 'NIRF Top Ranked' },
            { label: 'Global Eval', value: 'WES & QS Ranked' },
          ],
          keyPointsTitle: 'Credential Verification & Parity',
          keyPoints: [
            'Degrees are seamlessly verifiable on DigiLocker (NAD) and Academic Bank of Credits (ABC).',
            'Accepted by UPSC, SSC, State PSCs, Fortune 500 employers, and foreign institutions.',
          ],
        },
      },
      {
        id: 'honor-code',
        sectionId: 'about',
        group: 'main',
        title: 'Honor Code for Learners',
        subtitle: 'P.A.C.E. Principles for Digital Learning',
        summary: 'Personal Accountability, Authenticity, Custodianship, and Ethical Conduct.',
        comprehensive: {
          overview: [
            'Every learner at Chandigarh University Online commits to the P.A.C.E. Honor Code to uphold fairness, integrity, and mutual respect in online courses and proctored examinations.',
          ],
          highlights: [
            { label: 'P', value: 'Personal Accountability' },
            { label: 'A', value: 'Authenticity' },
            { label: 'C', value: 'Custodianship' },
            { label: 'E', value: 'Ethical Conduct' },
          ],
          keyPointsTitle: 'Learner Pledge',
          keyPoints: [
            'Personal Accountability: Meet deadlines diligently and follow university policies.',
            'Authenticity: Complete all coursework and proctored exams honestly with original effort.',
            'Custodianship: Use LMS resources responsibly and respect intellectual property.',
            'Ethical Conduct: Maintain professionalism in peer forums and live sessions.',
          ],
        },
      },
    ],
  },
  {
    id: 'programs',
    label: 'Online Programs',
    hasChevron: true,
    items: [
      {
        id: 'prog-bajmc',
        sectionId: 'programs',
        group: 'bachelor',
        column: 1,
        shortTitle: 'Online BAJMC',
        title: 'Online BAJMC',
        subtitle: 'Bachelor of Arts - Journalism & Mass Communication',
        summary: '3 Years · 10+2 or Equivalent · ₹ 1,75,002',
        comprehensive: {
          overview: [
            'The 3-year Online BA in Journalism & Mass Communication prepares creative storytellers for digital media, journalism, public relations, broadcasting, and corporate communications.',
          ],
          highlights: [
            { label: 'Duration', value: '3 Years' },
            { label: 'Total Fee', value: '₹ 1,75,002' },
            { label: 'Eligibility', value: '10+2 or Equivalent' },
            { label: 'Approvals', value: 'UGC, NIRF, NAAC' },
          ],
          keyPointsTitle: 'Key Curriculum & Outcomes',
          keyPoints: [
            'Reporting, Editing, Digital Media Production, Advertising & Public Relations.',
            'Portfolio assignments tailored for newsrooms and digital media agencies.',
            'Career roles: Digital Journalist, PR Executive, Content Strategist, Media Producer.',
          ],
          ctaLabel: 'Apply for Online BAJMC',
          courseCode: '75e99af2-d5c8-43c4-9bc5-9b42320b8cce',
        },
      },
      {
        id: 'prog-bba',
        sectionId: 'programs',
        group: 'bachelor',
        column: 1,
        shortTitle: 'Online BBA',
        title: 'Online BBA',
        subtitle: 'Bachelor of Business Administration',
        summary: '3 Years · 10+2 or Equivalent · ₹ 1,75,002',
        comprehensive: {
          overview: [
            'Build comprehensive management, finance, marketing, and business analytics skills through Chandigarh University’s UGC-entitled 3-year Online BBA program.',
          ],
          highlights: [
            { label: 'Duration', value: '3 Years' },
            { label: 'Total Fee', value: '₹ 1,75,002' },
            { label: 'Eligibility', value: '10+2 or Equivalent' },
            { label: 'Approvals', value: 'UGC, NIRF, NAAC' },
          ],
          keyPointsTitle: 'Program Highlights',
          keyPoints: [
            'Core courses in Management, Accounting, Digital Marketing, and Business Analytics.',
            'Enriched with Harvard ManageMentor leadership modules.',
            'Career roles: Business Analyst, Marketing Associate, Operations Executive.',
          ],
          ctaLabel: 'Apply for Online BBA',
          courseCode: 'b9a9d8e7-8ba6-40b3-a496-18b43b1fc385',
        },
      },
      {
        id: 'prog-bba-fintech',
        sectionId: 'programs',
        group: 'bachelor',
        column: 1,
        shortTitle: 'Online BBA FinTech (Grant Thornton Bharat)',
        title: 'Online BBA FinTech (Grant Thornton Bharat)',
        subtitle: 'Bachelor of Business Administration - Fintech',
        summary: '3 Years · 10+2 or Equivalent · Industry-Integrated',
        comprehensive: {
          overview: [
            'Co-designed with Grant Thornton Bharat, this specialized Online BBA blends core business administration with digital banking, blockchain, payments, and financial analytics.',
          ],
          highlights: [
            { label: 'Duration', value: '3 Years' },
            { label: 'Partner', value: 'Grant Thornton Bharat' },
            { label: 'Eligibility', value: '10+2 or Equivalent' },
            { label: 'Approvals', value: 'UGC, NIRF, NAAC' },
          ],
          keyPointsTitle: 'Specialization Highlights',
          keyPoints: [
            'Digital Payments, RegTech, Algorithmic Finance, and Financial Modeling.',
            'Industry masterclasses led by FinTech practitioners.',
          ],
          ctaLabel: 'Apply for Online BBA FinTech',
          courseCode: 'b9a9d8e7-8ba6-40b3-a496-18b43b1fc385',
        },
      },
      {
        id: 'prog-bca',
        sectionId: 'programs',
        group: 'bachelor',
        column: 2,
        shortTitle: 'Online BCA',
        title: 'Online BCA',
        subtitle: 'Bachelor of Computer Applications',
        summary: '3 Years · 10+2 or Equivalent · ₹ 1,77,000',
        comprehensive: {
          overview: [
            'Master software development, data structures, databases, cloud basics, and full-stack web technologies with the 3-year UGC-entitled Online BCA.',
          ],
          highlights: [
            { label: 'Duration', value: '3 Years' },
            { label: 'Total Fee', value: '₹ 1,77,000' },
            { label: 'Eligibility', value: '10+2 or Equivalent' },
            { label: 'Approvals', value: 'UGC, NIRF, NAAC' },
          ],
          keyPointsTitle: 'Technical Curriculum',
          keyPoints: [
            'C, Python, Java, DBMS, Operating Systems, and Web Development.',
            'Virtual coding labs and capstone industry project.',
            'Career roles: Software Developer, Full-Stack Engineer, QA Analyst.',
          ],
          ctaLabel: 'Apply for Online BCA',
          courseCode: '32cf113a-a383-48d3-8f3d-4ac7fd5d22a7',
        },
      },
      {
        id: 'prog-majmc',
        sectionId: 'programs',
        group: 'master',
        column: 1,
        shortTitle: 'Online MAJMC',
        title: 'Online MAJMC',
        subtitle: 'Master of Arts - Journalism & Mass Communication',
        summary: '2 Years · Bachelor Degree · ₹ 1,45,000',
        comprehensive: {
          overview: [
            'Advance into senior editorial, broadcast journalism, corporate communications, and digital media leadership roles with Online MAJMC.',
          ],
          highlights: [
            { label: 'Duration', value: '2 Years' },
            { label: 'Total Fee', value: '₹ 1,45,000' },
            { label: 'Eligibility', value: 'Bachelor Degree' },
            { label: 'Approvals', value: 'UGC, NIRF, NAAC' },
          ],
          keyPointsTitle: 'Program Highlights',
          keyPoints: [
            'Advanced Media Research, Multimedia Storytelling, and Strategic PR.',
            'Career roles: Senior Editor, Communications Director, Media Strategist.',
          ],
          ctaLabel: 'Apply for Online MAJMC',
          courseCode: '43317054-b882-4c7f-88cd-0c327bb79a13',
        },
      },
      {
        id: 'prog-mba',
        sectionId: 'programs',
        group: 'master',
        column: 1,
        shortTitle: 'Online MBA',
        title: 'Online MBA',
        subtitle: 'Master of Business Administration',
        summary: '2 Years · Bachelor Degree · ₹ 2,20,000',
        comprehensive: {
          overview: [
            'Chandigarh University’s flagship 2-year Online MBA integrates Harvard Business School Online’s CORe concepts and Harvard ManageMentor with industry specializations in Finance, Marketing, HR, IT, and Analytics.',
          ],
          highlights: [
            { label: 'Duration', value: '2 Years' },
            { label: 'Total Fee', value: '₹ 2,20,000' },
            { label: 'Eligibility', value: 'Bachelor Degree' },
            { label: 'Enrichment', value: 'HBS Online & ManageMentor' },
          ],
          keyPointsTitle: 'Program Highlights',
          keyPoints: [
            'Dual specialization options across high-demand business domains.',
            'No-Cost EMI options and ₹10,000 seat reservation available.',
            'Career roles: Product Manager, Strategy Lead, Financial Analyst.',
          ],
          ctaLabel: 'Apply for Online MBA',
          courseCode: '51605bf7-170e-477c-916d-6ab8bd653e80',
        },
      },
      {
        id: 'prog-mba-fintech',
        sectionId: 'programs',
        group: 'master',
        column: 1,
        shortTitle: 'Online MBA FinTech (Grant Thornton Bharat)',
        title: 'Online MBA FinTech (Grant Thornton Bharat)',
        subtitle: 'Master of Business Administration - Fintech',
        summary: '2 Years · Bachelor Degree · Grant Thornton Bharat',
        comprehensive: {
          overview: [
            'Co-developed with Grant Thornton Bharat, this Online MBA equips finance leaders with deep expertise in FinTech ecosystems, digital lending, blockchain, and quantitative risk.',
          ],
          highlights: [
            { label: 'Duration', value: '2 Years' },
            { label: 'Partner', value: 'Grant Thornton Bharat' },
            { label: 'Eligibility', value: 'Bachelor Degree' },
            { label: 'Approvals', value: 'UGC, NIRF, NAAC' },
          ],
          keyPointsTitle: 'Key Modules',
          keyPoints: [
            'Blockchain & DeFi, WealthTech, InsurTech, and Financial Analytics.',
            'Case-driven instruction with industry practitioners.',
          ],
          ctaLabel: 'Apply for Online MBA FinTech',
          courseCode: '51605bf7-170e-477c-916d-6ab8bd653e80',
        },
      },
      {
        id: 'prog-msc-ds',
        sectionId: 'programs',
        group: 'master',
        column: 1,
        shortTitle: 'Online M.Sc Data Science',
        title: 'Online M.Sc Data Science',
        subtitle: 'Master of Science (Data Science)',
        summary: '2 Years · Bachelor Degree · ₹ 1,46,668',
        comprehensive: {
          overview: [
            'Build deep statistical, Python/R, machine learning, and big data engineering capabilities with the UGC-entitled Online M.Sc. Data Science.',
          ],
          highlights: [
            { label: 'Duration', value: '2 Years' },
            { label: 'Total Fee', value: '₹ 1,46,668' },
            { label: 'Eligibility', value: 'Bachelor Degree' },
            { label: 'Approvals', value: 'UGC, NIRF, NAAC' },
          ],
          keyPointsTitle: 'Technical Outcomes',
          keyPoints: [
            'Applied Machine Learning, Deep Learning, NLP, and Cloud Data Pipelines.',
            'Career roles: Data Scientist, ML Engineer, Analytics Lead.',
          ],
          ctaLabel: 'Apply for Online M.Sc. Data Science',
          courseCode: '6a4139fd-8f9a-4de7-92f6-acfd2372a81c',
        },
      },
      {
        id: 'prog-msc-math',
        sectionId: 'programs',
        group: 'master',
        column: 1,
        shortTitle: 'Online M.Sc. Mathematics',
        title: 'Online M.Sc. Mathematics',
        subtitle: 'Master of Science (Mathematics)',
        summary: '2 Years · Bachelor Degree · ₹ 1,46,668',
        comprehensive: {
          overview: [
            'Strengthen pure and applied mathematical foundations in algebra, real/complex analysis, differential equations, and computational modeling.',
          ],
          highlights: [
            { label: 'Duration', value: '2 Years' },
            { label: 'Total Fee', value: '₹ 1,46,668' },
            { label: 'Eligibility', value: 'Bachelor Degree' },
            { label: 'Approvals', value: 'UGC, NIRF, NAAC' },
          ],
          keyPointsTitle: 'Key Areas',
          keyPoints: [
            'Mathematical Modeling, Numerical Computing, and Research Methodology.',
            'Prepares learners for quantitative research, edtech, and analytics careers.',
          ],
          ctaLabel: 'Apply for Online M.Sc.',
          courseCode: '6a4139fd-8f9a-4de7-92f6-acfd2372a81c',
        },
      },
      {
        id: 'prog-ma-eng',
        sectionId: 'programs',
        group: 'master',
        column: 1,
        shortTitle: 'Online M.A English',
        title: 'Online M.A English',
        subtitle: 'Master of Arts (English)',
        summary: '2 Years · Bachelor Degree · ₹ 1,45,000',
        comprehensive: {
          overview: [
            'Explore global literature, linguistics, critical theory, and academic writing through the Online M.A. English degree.',
          ],
          highlights: [
            { label: 'Duration', value: '2 Years' },
            { label: 'Total Fee', value: '₹ 1,45,000' },
            { label: 'Eligibility', value: 'Bachelor Degree' },
            { label: 'Approvals', value: 'UGC, NIRF, NAAC' },
          ],
          keyPointsTitle: 'Key Outcomes',
          keyPoints: [
            'Literary Criticism, Applied Linguistics, and Professional Communication.',
            'Ideal for publishing, editorial leadership, and academic careers.',
          ],
          ctaLabel: 'Apply for Online M.A. English',
          courseCode: '43317054-b882-4c7f-88cd-0c327bb79a13',
        },
      },
      {
        id: 'prog-ma-eco',
        sectionId: 'programs',
        group: 'master',
        column: 1,
        shortTitle: 'Online M.A Economics',
        title: 'Online M.A Economics',
        subtitle: 'Master of Arts (Economics)',
        summary: '2 Years · Bachelor Degree · ₹ 1,45,000',
        comprehensive: {
          overview: [
            'Gain mastery over micro/macroeconomics, econometrics, public policy, and international finance.',
          ],
          highlights: [
            { label: 'Duration', value: '2 Years' },
            { label: 'Total Fee', value: '₹ 1,45,000' },
            { label: 'Eligibility', value: 'Bachelor Degree' },
            { label: 'Approvals', value: 'UGC, NIRF, NAAC' },
          ],
          keyPointsTitle: 'Key Outcomes',
          keyPoints: [
            'Econometric Modeling, Monetary Policy, and Development Economics.',
            'Career roles: Policy Analyst, Economic Consultant, Research Associate.',
          ],
          ctaLabel: 'Apply for Online M.A. Economics',
          courseCode: '43317054-b882-4c7f-88cd-0c327bb79a13',
        },
      },
      {
        id: 'prog-mca',
        sectionId: 'programs',
        group: 'master',
        column: 2,
        shortTitle: 'Online MCA',
        title: 'Online MCA',
        subtitle: 'Master of Computer Applications',
        summary: '2 Years · Bachelor Degree · ₹ 1,55,000',
        comprehensive: {
          overview: [
            'Master enterprise software engineering, algorithms, cloud systems, and application architecture with the 2-year Online MCA.',
          ],
          highlights: [
            { label: 'Duration', value: '2 Years' },
            { label: 'Total Fee', value: '₹ 1,55,000' },
            { label: 'Eligibility', value: 'Bachelor Degree' },
            { label: 'Approvals', value: 'UGC, NIRF, NAAC' },
          ],
          keyPointsTitle: 'Technical Highlights',
          keyPoints: [
            'Distributed Systems, Enterprise Java/Python, DevOps, and Cloud Architecture.',
            'Career roles: Senior Software Engineer, Solutions Architect, Tech Lead.',
          ],
          ctaLabel: 'Apply for Online MCA',
          courseCode: 'e65ff216-4bd8-460e-a6b9-6d1e8dca9202',
        },
      },
      {
        id: 'prog-mca-ms',
        sectionId: 'programs',
        group: 'master',
        column: 2,
        shortTitle: 'Online MCA - Microsoft',
        title: 'Online MCA - Microsoft',
        subtitle: 'Master of Computer Applications - Microsoft',
        summary: '2 Years · Bachelor Degree · Cloud & Enterprise Track',
        comprehensive: {
          overview: [
            'An industry-aligned Online MCA track enriched with Microsoft Azure cloud engineering, DevOps, and modern enterprise tools.',
          ],
          highlights: [
            { label: 'Duration', value: '2 Years' },
            { label: 'Total Fee', value: '₹ 1,55,000' },
            { label: 'Track', value: 'Microsoft Ecosystem' },
            { label: 'Approvals', value: 'UGC, NIRF, NAAC' },
          ],
          keyPointsTitle: 'Track Focus',
          keyPoints: [
            'Azure Cloud Services, Enterprise Security, and Scalable Microservices.',
          ],
          ctaLabel: 'Apply for Online MCA',
          courseCode: 'e65ff216-4bd8-460e-a6b9-6d1e8dca9202',
        },
      },
      {
        id: 'prog-mca-aiml',
        sectionId: 'programs',
        group: 'master',
        column: 2,
        shortTitle: 'Online MCA - AI & ML',
        title: 'Online MCA - AI & ML',
        subtitle: 'Master of Computer Applications - AI & ML',
        summary: '2 Years · Bachelor Degree · Artificial Intelligence & Machine Learning',
        comprehensive: {
          overview: [
            'Specialize in neural networks, deep learning, computer vision, and applied machine learning engineering.',
          ],
          highlights: [
            { label: 'Duration', value: '2 Years' },
            { label: 'Total Fee', value: '₹ 1,55,000' },
            { label: 'Track', value: 'AI & Machine Learning' },
            { label: 'Approvals', value: 'UGC, NIRF, NAAC' },
          ],
          keyPointsTitle: 'Track Focus',
          keyPoints: [
            'Deep Learning, Model Deployment (MLOps), and Applied AI Engineering.',
          ],
          ctaLabel: 'Apply for Online MCA',
          courseCode: 'e65ff216-4bd8-460e-a6b9-6d1e8dca9202',
        },
      },
      {
        id: 'prog-mca-fsd',
        sectionId: 'programs',
        group: 'master',
        column: 2,
        shortTitle: 'Online MCA - FSD',
        title: 'Online MCA - FSD',
        subtitle: 'Master of Computer Applications - Full Stack Development',
        summary: '2 Years · Bachelor Degree · Full Stack Engineering',
        comprehensive: {
          overview: [
            'Build end-to-end production web applications covering React/TypeScript frontends, Node/Java APIs, and scalable databases.',
          ],
          highlights: [
            { label: 'Duration', value: '2 Years' },
            { label: 'Total Fee', value: '₹ 1,55,000' },
            { label: 'Track', value: 'Full Stack Development' },
            { label: 'Approvals', value: 'UGC, NIRF, NAAC' },
          ],
          keyPointsTitle: 'Track Focus',
          keyPoints: [
            'Frontend Frameworks, Microservices APIs, CI/CD, and Containerization.',
          ],
          ctaLabel: 'Apply for Online MCA',
          courseCode: 'e65ff216-4bd8-460e-a6b9-6d1e8dca9202',
        },
      },
      {
        id: 'prog-mca-cc',
        sectionId: 'programs',
        group: 'master',
        column: 2,
        shortTitle: 'Online MCA - CC',
        title: 'Online MCA - CC',
        subtitle: 'Master of Computer Applications - Cloud Computing',
        summary: '2 Years · Bachelor Degree · Cloud Architecture',
        comprehensive: {
          overview: [
            'Architect resilient multi-cloud systems, Kubernetes clusters, serverless workloads, and cloud security controls.',
          ],
          highlights: [
            { label: 'Duration', value: '2 Years' },
            { label: 'Total Fee', value: '₹ 1,55,000' },
            { label: 'Track', value: 'Cloud Computing' },
            { label: 'Approvals', value: 'UGC, NIRF, NAAC' },
          ],
          keyPointsTitle: 'Track Focus',
          keyPoints: [
            'Cloud Infrastructure, Kubernetes, IaC, and Site Reliability Engineering.',
          ],
          ctaLabel: 'Apply for Online MCA',
          courseCode: 'e65ff216-4bd8-460e-a6b9-6d1e8dca9202',
        },
      },
      {
        id: 'prog-mca-da',
        sectionId: 'programs',
        group: 'master',
        column: 2,
        shortTitle: 'Online MCA - DA',
        title: 'Online MCA - DA',
        subtitle: 'Master of Computer Applications - Data Analytics',
        summary: '2 Years · Bachelor Degree · Data Analytics',
        comprehensive: {
          overview: [
            'Transform complex enterprise datasets into executive intelligence using SQL, Python, BI tools, and predictive analytics.',
          ],
          highlights: [
            { label: 'Duration', value: '2 Years' },
            { label: 'Total Fee', value: '₹ 1,55,000' },
            { label: 'Track', value: 'Data Analytics' },
            { label: 'Approvals', value: 'UGC, NIRF, NAAC' },
          ],
          keyPointsTitle: 'Track Focus',
          keyPoints: [
            'Data Warehousing, Statistical Analysis, and Business Intelligence Dashboards.',
          ],
          ctaLabel: 'Apply for Online MCA',
          courseCode: 'e65ff216-4bd8-460e-a6b9-6d1e8dca9202',
        },
      },
      {
        id: 'prog-mca-agentic',
        sectionId: 'programs',
        group: 'master',
        column: 2,
        shortTitle: 'Online MCA - Agentic AI',
        title: 'Online MCA - Agentic AI',
        subtitle: 'Master of Computer Applications - Agentic AI',
        summary: '2 Years · Bachelor Degree · Autonomous AI Agents',
        comprehensive: {
          overview: [
            'Build next-generation LLM workflows, multi-agent orchestration, RAG architectures, and enterprise AI systems.',
          ],
          highlights: [
            { label: 'Duration', value: '2 Years' },
            { label: 'Total Fee', value: '₹ 1,55,000' },
            { label: 'Track', value: 'Agentic AI' },
            { label: 'Approvals', value: 'UGC, NIRF, NAAC' },
          ],
          keyPointsTitle: 'Track Focus',
          keyPoints: [
            'LLM Tool Calling, Agentic Reasoning, Vector Search, and AI Evaluation.',
          ],
          ctaLabel: 'Apply for Online MCA',
          courseCode: 'e65ff216-4bd8-460e-a6b9-6d1e8dca9202',
        },
      },
      {
        id: 'prog-cuchd-ext',
        sectionId: 'programs',
        group: 'external',
        tinted: true,
        smallPrefix: 'Click here to view Regular Programs',
        boldTitle: 'of Chandigarh University (CUCHD)',
        title: 'Regular On-Campus Programs — Chandigarh University (CUCHD)',
        subtitle: 'On-Campus Programs · Mohali, Punjab',
        summary: 'Explore full-time regular campus programs offered by Chandigarh University.',
        externalUrl: 'https://www.cuchd.in/',
        comprehensive: {
          overview: [
            'Chandigarh University (CUCHD) offers 200+ full-time on-campus Undergraduate, Postgraduate, and Doctoral programs across Engineering, Management, Computing, Sciences, Law, and Liberal Arts at its Gharuan, Mohali campus.',
          ],
          highlights: [
            { label: 'Campus', value: 'Mohali, Punjab' },
            { label: 'NAAC Grade', value: 'A+ Accredited' },
            { label: 'Programs', value: '200+ Regular Degrees' },
            { label: 'Official Site', value: 'cuchd.in' },
          ],
          keyPointsTitle: 'On-Campus Highlights',
          keyPoints: [
            'Ranked #1 Private University in India by QS World University Rankings.',
            'Dedicated placement cell with top Fortune 500 recruiters.',
          ],
          ctaLabel: 'Apply Now',
        },
      },
      {
        id: 'prog-cuidol-ext',
        sectionId: 'programs',
        group: 'external',
        tinted: false,
        smallPrefix: 'Click here to view our',
        boldTitle: 'Distance Learning Programs',
        title: 'Open & Distance Learning (ODL) — CUIDOL',
        subtitle: 'Distance Learning Programs · UGC-DEB Approved',
        summary: 'Explore flexible Open & Distance Learning programs offered through CUIDOL.',
        externalUrl: 'https://www.cuidol.in/',
        comprehensive: {
          overview: [
            'Chandigarh University’s Institute of Distance and Online Learning (CUIDOL) delivers UGC-DEB approved Open & Distance Learning (ODL) programs combining self-learning print/digital study materials with personal contact sessions.',
          ],
          highlights: [
            { label: 'Mode', value: 'Open & Distance (ODL)' },
            { label: 'Approval', value: 'UGC-DEB Recognized' },
            { label: 'Study Material', value: 'SLM + LMS Access' },
            { label: 'Portal', value: 'cuidol.in' },
          ],
          keyPointsTitle: 'ODL Program Benefits',
          keyPoints: [
            'Affordable fee structure designed for distance learners across India.',
            'Weekend personal contact programs and digital academic support.',
          ],
          ctaLabel: 'Apply Now',
        },
      },
    ],
  },
  {
    id: 'admissions',
    label: 'Admissions',
    hasChevron: true,
    items: [
      {
        id: 'adm-how-to-apply',
        sectionId: 'admissions',
        group: 'main',
        title: 'How to Apply',
        subtitle: 'Smooth 4-Step Online Application Process',
        summary: 'Register, receive your User ID & password, pay fees, and upload documents online.',
        comprehensive: {
          overview: [
            'Take your first step towards excellence with Chandigarh University Online’s seamless four-step digital application workflow.',
          ],
          highlights: [
            { label: 'Step 1', value: 'Click Apply Now' },
            { label: 'Step 2', value: 'Register & Get Login' },
            { label: 'Step 3', value: 'Fill Form & Pay Fee' },
            { label: 'Step 4', value: 'Upload Docs & Submit' },
          ],
          keyPointsTitle: 'Step-by-Step Instructions',
          keyPoints: [
            'Step 1: Visit the official CU Online portal and click on Apply Now.',
            'Step 2: Under “Register Today”, fill in Full Name, Email ID, Mobile No., Program, and Date of Birth to receive your User ID and Password via SMS and Email.',
            'Step 3: Log in using your User ID and Password, complete Personal, Contact, and Qualification details, and pay the Program Fee online.',
            'Step 4: Click on Document Upload, upload all required academic documents and a recent passport-size colour photograph, and click Submit.',
          ],
          ctaLabel: 'Apply Now',
        },
      },
      {
        id: 'adm-guidelines',
        sectionId: 'admissions',
        group: 'main',
        title: 'Admission Guidelines',
        subtitle: 'Procedure & Verification Guidelines',
        summary: 'Important rules regarding provisional admissions, eligibility, and timelines.',
        comprehensive: {
          overview: [
            'Candidates seeking admission to Chandigarh University, Centre for Distance and Online Education (CDOE) must complete the online application form and adhere to university verification timelines.',
          ],
          highlights: [
            { label: 'Status', value: 'Provisional Until Verified' },
            { label: 'UG Criteria', value: '10+2 Recognized Board' },
            { label: 'PG Criteria', value: 'Recognized Bachelor’s' },
            { label: 'Helpdesk', value: '1800 121 388800' },
          ],
          keyPointsTitle: 'Key Admission Guidelines',
          keyPoints: [
            'All admissions remain PROVISIONAL until full fee payment and verification of original eligibility documents.',
            'Admission stands cancelled in case of failure to submit required documents within the stipulated schedule.',
            'Applicants should verify program-specific eligibility criteria before fee submission.',
            'ABC ID (Academic Bank of Credits) and UGC-DEB ID are mandatory as per regulatory norms.',
          ],
        },
      },
      {
        id: 'adm-policy',
        sectionId: 'admissions',
        group: 'main',
        title: 'Admission Policy',
        subtitle: 'Transparent, Uniform & Student-Centric Policy',
        summary: 'Equal opportunity, lateral entry norms, and transparent merit-based admission framework.',
        comprehensive: {
          overview: [
            'The Admission Policy of Chandigarh University is devoted to transparency, uniformity, and a student-centric approach across every online degree program.',
          ],
          highlights: [
            { label: 'Access', value: 'Equal Opportunity' },
            { label: 'Selection', value: 'Qualifying Merit' },
            { label: 'Lateral Entry', value: 'As Per UGC Norms' },
            { label: 'Materials', value: 'Rich Multimedia LMS' },
          ],
          keyPointsTitle: 'Core Policy Pillars',
          keyPoints: [
            'Equal opportunity provided to learners across India and abroad through accessible online portals.',
            'Selection based on qualifying examination eligibility and regulatory prerequisites.',
            'Lateral entry permitted strictly in accordance with UGC-DEB guidelines where applicable.',
            'Well-designed self-learning materials with rich multimedia course content provided to all enrolled learners.',
          ],
        },
      },
      {
        id: 'adm-evaluation',
        sectionId: 'admissions',
        group: 'main',
        title: 'Evaluation System',
        subtitle: '70% Term-End Exam · 30% Internal Assessment',
        summary: 'Relative ten-point letter grading system with flexible online proctored examinations.',
        comprehensive: {
          overview: [
            'Chandigarh University Online adopts a relative grading-based, ten-point Letter Grade System (SGPA/CGPA). Both theory and practical papers are evaluated out of 100 marks.',
          ],
          highlights: [
            { label: 'Term-End Exams', value: '70% Weightage' },
            { label: 'Internal Assess.', value: '30% Weightage' },
            { label: 'Exam Months', value: 'June & December' },
            { label: 'Exam Mode', value: 'Online Proctored' },
          ],
          keyPointsTitle: 'Assessment & Exam Policy',
          keyPoints: [
            '30% Internal Assessment covers assignments, quizzes, and coursework uploaded on the LMS.',
            '70% Term-End Examination is conducted online with remote proctoring in June and December.',
            'Learners can view updated exam schedules and notifications directly inside the Academic Calendar and LMS.',
          ],
        },
      },
      {
        id: 'adm-calendar',
        sectionId: 'admissions',
        group: 'main',
        title: 'Academic Calendar',
        subtitle: 'Semester Milestones, LMS Release & Exam Schedule',
        summary: 'Complete semester timeline from orientation and LMS content release to end-term exams.',
        comprehensive: {
          overview: [
            'The Chandigarh University Online Academic Calendar outlines every key academic milestone for UG and PG cohorts, including orientation, weekly four-quadrant LMS content release, assignments, and proctored end-term examinations.',
          ],
          highlights: [
            { label: 'Orientation', value: 'Cohort Induction' },
            { label: 'LMS Content', value: 'Weekly 4-Quadrant' },
            { label: 'Assignments', value: '2 Graded Cycles/Sem' },
            { label: 'End-Term Exams', value: 'Proctored Online' },
          ],
          keyPointsTitle: 'Key Semester Milestones',
          keyPoints: [
            'Start of Semester & Weekend Induction / Orientation for all UG & PG learners.',
            'Weekly release of Four-Quadrant academic content on the LMS alongside live corporate mentoring sessions.',
            'Graded Assignment I & Assignment II submission windows + Mid-Semester Feedback.',
            'Pre-Exam Preparation (Datesheet, Slot Finalization & Admit Card) followed by End-Term Online Proctored Exams and Result Declaration.',
          ],
        },
      },
      {
        id: 'adm-brochure',
        sectionId: 'admissions',
        group: 'main',
        title: 'Download Brochure',
        subtitle: 'Official CU Online Program Prospectus (PDF)',
        summary: 'View or download the official Chandigarh University Online information brochure.',
        brochureUrl: 'https://cdn-websites.onlinecu.in/ONLINECU/public_html/assets/uploads/onlinecu-brochure.pdf',
        comprehensive: {
          overview: [
            'The official Chandigarh University Online Brochure contains complete semester-wise curricula, specialization options, LMS walkthroughs, fee structures, scholarship guidelines, and placement statistics across all UG and PG online programs.',
          ],
          highlights: [
            { label: 'Format', value: 'Official PDF' },
            { label: 'Programs', value: 'All UG & PG Degrees' },
            { label: 'Includes', value: 'Syllabus & Fee Table' },
            { label: 'EMI Guide', value: 'No-Cost EMI Details' },
          ],
          keyPointsTitle: 'Inside the Brochure',
          keyPoints: [
            'Detailed semester-by-semester subject breakdown for BBA, BCA, BAJMC, MBA, MCA, M.Sc., and M.A.',
            'Overview of Harvard ManageMentor & HBS Online CORe curriculum integrations.',
            'Step-by-step fee payment, scholarship criteria, and student support directory.',
          ],
          ctaLabel: 'Apply Now',
        },
      },
      {
        id: 'adm-cuchd-ext',
        sectionId: 'admissions',
        group: 'external',
        tinted: true,
        smallPrefix: 'Click here to view Regular Programs',
        boldTitle: 'of Chandigarh University (CUCHD)',
        title: 'Regular Programs of Chandigarh University (CUCHD)',
        subtitle: 'Full-Time Campus Degrees · Mohali, Punjab',
        summary: 'View full-time on-campus undergraduate, postgraduate, and doctoral programs at CUCHD.',
        externalUrl: 'https://www.cuchd.in/',
        comprehensive: {
          overview: [
            'Chandigarh University (CUCHD) delivers full-time on-campus programs across Engineering, Management, Computing, Law, Pharmacy, Architecture, and Liberal Arts.',
          ],
          highlights: [
            { label: 'Mode', value: 'Regular On-Campus' },
            { label: 'Campus', value: 'Gharuan, Mohali' },
            { label: 'NAAC Grade', value: 'A+ Accredited' },
            { label: 'Portal', value: 'cuchd.in' },
          ],
          keyPointsTitle: 'Campus Highlights',
          keyPoints: [
            'QS Top Private University in India with global exchange partnerships.',
            'Dedicated campus placement drives with leading multinational corporations.',
          ],
          ctaLabel: 'Apply Now',
        },
      },
      {
        id: 'adm-odl-ext',
        sectionId: 'admissions',
        group: 'external',
        tinted: false,
        smallPrefix: 'Click here to view Programs of',
        boldTitle: 'Open & Distance Learning (ODL)',
        title: 'Open & Distance Learning (ODL) Programs',
        subtitle: 'CUIDOL · UGC-DEB Approved Distance Degrees',
        summary: 'Explore UGC-DEB recognized Open & Distance Learning programs at Chandigarh University.',
        externalUrl: 'https://www.cuidol.in/',
        comprehensive: {
          overview: [
            'Chandigarh University Centre for Distance and Online Education (CUIDOL) offers UGC-DEB approved Open & Distance Learning (ODL) degrees designed for flexible self-paced study.',
          ],
          highlights: [
            { label: 'Mode', value: 'Distance Learning (ODL)' },
            { label: 'Approval', value: 'UGC-DEB Entitled' },
            { label: 'Resources', value: 'SLM + Contact Classes' },
            { label: 'Portal', value: 'cuidol.in' },
          ],
          keyPointsTitle: 'ODL Highlights',
          keyPoints: [
            'Flexible learning schedules tailored for working professionals and distance learners.',
            'Comprehensive printed/digital self-learning materials and regional support.',
          ],
          ctaLabel: 'Apply Now',
        },
      },
    ],
  },
  {
    id: 'stories',
    label: 'Learners Stories',
    hasChevron: false,
    items: [
      {
        id: 'story-vaibhav',
        sectionId: 'stories',
        group: 'main',
        title: 'Vaibhav Agarwal — Online MBA',
        subtitle: 'DEO in Income Tax Department · UID: O21MBA16049',
        summary: '“My mentors pushed me to step out of my comfort zone so I could learn at each step.”',
        comprehensive: {
          overview: [
            '“Pursuing an online MBA from CU-Online was a great learning and skill-developing experience. My mentors wanted me to stand out and succeed in life. The lessons they taught and the training they gave along with assigning me projects pushed me to step out of my comfort zone so I could learn at each step.”',
          ],
          highlights: [
            { label: 'Alumni', value: 'Vaibhav Agarwal' },
            { label: 'Program', value: 'Online MBA – General' },
            { label: 'UID', value: 'O21MBA16049' },
            { label: 'Role', value: 'DEO, Income Tax Dept.' },
          ],
          keyPointsTitle: 'Learner Journey Highlights',
          keyPoints: [
            'Balanced full-time government service with weekend live sessions and project mentoring.',
            'Built strategic management skills directly applicable to public administration.',
          ],
        },
      },
      {
        id: 'story-sandhya',
        sectionId: 'stories',
        group: 'main',
        title: 'Sandhya Ashok Vaishya — Online MBA',
        subtitle: 'Chief Executive Officer (CEO) · UID: O21MBA16057',
        summary: '“CU-Online focuses on cultivating real-life experiences transferable to my career.”',
        comprehensive: {
          overview: [
            '“My online MBA experience at CU-Online turned out to be the best one because it focuses on cultivating real-life experiences that can and will be transferable to my future and career. I had several reasons for returning to college that transcend job security and career advancement, and CU-Online Learning fulfilled all those expectations.”',
          ],
          highlights: [
            { label: 'Alumni', value: 'Sandhya Ashok Vaishya' },
            { label: 'Program', value: 'Online MBA – General' },
            { label: 'UID', value: 'O21MBA16057' },
            { label: 'Role', value: 'CEO' },
          ],
          keyPointsTitle: 'Learner Journey Highlights',
          keyPoints: [
            'Applied Harvard-style case learning directly to executive decision-making.',
            'Completed full postgraduate degree seamlessly alongside executive leadership.',
          ],
        },
      },
      {
        id: 'story-ajinkya',
        sectionId: 'stories',
        group: 'main',
        title: 'Ajinkya Ashok Udamale — Online BBA',
        subtitle: 'Business Development Manager · UID: O21BBA16005',
        summary: '“My interviewers were impressed with the industry knowledge I gained at CU Online.”',
        comprehensive: {
          overview: [
            '“My interviewers were highly impressed with the level of exposure and industry knowledge that I shared while being interviewed at different top-tier organisations. I believe the online BBA degree program at CU-Online groomed my skills and personality which were necessary for my overall career development and for getting hired in a good organisation.”',
          ],
          highlights: [
            { label: 'Alumni', value: 'Ajinkya Ashok Udamale' },
            { label: 'Program', value: 'Online BBA' },
            { label: 'UID', value: 'O21BBA16005' },
            { label: 'Role', value: 'Business Dev. Manager' },
          ],
          keyPointsTitle: 'Learner Journey Highlights',
          keyPoints: [
            'Developed strong interview readiness and corporate business communication.',
            'Secured a Business Development Manager role at a leading enterprise.',
          ],
        },
      },
      {
        id: 'story-muttappa',
        sectionId: 'stories',
        group: 'main',
        title: 'Muttappa Bhimappa Muttalageri — Online BBA',
        subtitle: 'Operations Officer · UID: O21BBA16055',
        summary: '“The program gave me opportunities to dive deeply into real-life projects.”',
        comprehensive: {
          overview: [
            '“The online BBA degree program at CU-Online opened doors and expanded my mind in the best possible way. The program has given me opportunities to dive deeply into the heart of real-life projects and assignments that made me learn in the best way possible.”',
          ],
          highlights: [
            { label: 'Alumni', value: 'Muttappa B. Muttalageri' },
            { label: 'Program', value: 'Online BBA' },
            { label: 'UID', value: 'O21BBA16055' },
            { label: 'Role', value: 'Operations Officer' },
          ],
          keyPointsTitle: 'Learner Journey Highlights',
          keyPoints: [
            'Hands-on business projects translated smoothly into operational leadership.',
          ],
        },
      },
    ],
  },
  {
    id: 'blogs',
    label: 'Blogs',
    hasChevron: false,
    items: [
      {
        id: 'blog-cfa-acca-cma',
        sectionId: 'blogs',
        group: 'main',
        title: 'CFA vs ACCA vs CMA: Which Finance Credential Fits After BBA or MCom?',
        subtitle: 'Career Strategy · November 27, 2026',
        summary: 'Compare CFA, ACCA and CMA eligibility, fees, duration, and career scope.',
        comprehensive: {
          overview: [
            'Finance graduates from Online BBA or Online MBA often compare CFA, ACCA, and US CMA. Choose CFA for investment banking & portfolio management, ACCA for international IFRS audit & accounting, and CMA for corporate FP&A leadership.',
          ],
          highlights: [
            { label: 'Published', value: 'November 27, 2026' },
            { label: 'CFA', value: 'Investment Banking' },
            { label: 'ACCA', value: 'Global Audit & IFRS' },
            { label: 'CMA', value: 'Corporate FP&A' },
          ],
          keyPointsTitle: 'Key Decision Criteria',
          keyPoints: [
            'Match your certification to your target industry (Buy-Side Finance vs Big-4 Audit vs Corporate CFO track).',
            'Pair your Online BBA or Online MBA with flexible weekend prep.',
          ],
        },
      },
      {
        id: 'blog-fullstack-interview',
        sectionId: 'blogs',
        group: 'main',
        title: 'Full Stack Developer Interview Questions and Answers',
        subtitle: 'Tech Careers · November 26, 2026',
        summary: '20 essential full-stack interview questions across frontend, backend, APIs, and SQL.',
        comprehensive: {
          overview: [
            'Prepare for software engineering interviews with real full-stack scenarios covering React rendering, REST API design, authentication, SQL indexing, and scalability.',
          ],
          highlights: [
            { label: 'Published', value: 'November 26, 2026' },
            { label: 'Programs', value: 'Online BCA & MCA' },
            { label: 'Stack', value: 'React, Node, SQL' },
            { label: 'Coverage', value: '20 Core Questions' },
          ],
          keyPointsTitle: 'Top Focus Areas',
          keyPoints: [
            'Frontend state, hydration, and Core Web Vitals optimization.',
            'Backend API security, rate limiting, and database query tuning.',
          ],
        },
      },
      {
        id: 'blog-digilocker',
        sectionId: 'blogs',
        group: 'main',
        title: 'How to Get Your Online Degree on DigiLocker and Verify It for Employers',
        subtitle: 'Credentials · November 25, 2026',
        summary: 'Access, download, share, and verify your UGC-entitled online degree via DigiLocker.',
        comprehensive: {
          overview: [
            'Under UGC regulations, degrees earned from UGC-entitled online universities like Chandigarh University Online hold equal status to regular campus degrees and can be fetched digitally via NAD-DigiLocker.',
          ],
          highlights: [
            { label: 'Published', value: 'November 25, 2026' },
            { label: 'Platform', value: 'NAD / DigiLocker' },
            { label: 'Verification', value: 'Instant QR Check' },
            { label: 'Validity', value: 'Govt & Corporate' },
          ],
          keyPointsTitle: 'Steps to Fetch Your Degree',
          keyPoints: [
            'Sign in to DigiLocker and select Chandigarh University under NAD Education.',
            'Enter your registration number and passing year to retrieve your verified digital certificate.',
          ],
        },
      },
      {
        id: 'blog-ba-interview',
        sectionId: 'blogs',
        group: 'main',
        title: 'Business Analyst Interview Questions (Freshers and Experienced)',
        subtitle: 'Analytics · November 24, 2026',
        summary: 'Key BA interview questions, sample answers, and a 7-day preparation roadmap.',
        comprehensive: {
          overview: [
            'Business Analysts bridge business strategy and technology delivery through requirement gathering, SQL data analysis, KPI modeling, and stakeholder alignment.',
          ],
          highlights: [
            { label: 'Published', value: 'November 24, 2026' },
            { label: 'Programs', value: 'BBA & MBA Analytics' },
            { label: 'Tools', value: 'SQL, Excel, Power BI' },
            { label: 'Plan', value: '7-Day Prep Guide' },
          ],
          keyPointsTitle: 'Core Competency Areas',
          keyPoints: [
            'Writing clear BRDs, user stories, and acceptance criteria.',
            'Translating business KPIs into actionable analytics dashboards.',
          ],
        },
      },
      {
        id: 'blog-abc',
        sectionId: 'blogs',
        group: 'main',
        title: 'Academic Bank of Credits (ABC) for Online Learners',
        subtitle: 'NEP 2020 · November 20, 2026',
        summary: 'How credits are stored, transferred, and redeemed across UGC-approved institutions.',
        comprehensive: {
          overview: [
            'The Academic Bank of Credits (ABC) under NEP 2020 provides online learners with a verified digital academic ledger for storing and transferring earned semester credits.',
          ],
          highlights: [
            { label: 'Published', value: 'November 20, 2026' },
            { label: 'Framework', value: 'NEP 2020 & UGC' },
            { label: 'Validity', value: 'Up to 7 Years' },
            { label: 'Mandatory', value: 'At Admission' },
          ],
          keyPointsTitle: 'Key Learner Benefits',
          keyPoints: [
            'Transparent credit storage verified directly by university registrars.',
            'Smooth academic mobility across UGC-recognized universities.',
          ],
        },
      },
    ],
  },
];
