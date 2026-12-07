import { lazy, Suspense, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import {
  BadgeCheck,
  CalendarClock,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  GraduationCap,
  IndianRupee,
  Menu,
  X,
} from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import {
  ACCREDITATION_DATA,
  ADMISSION_STEPS_DATA,
  BANNER_DATA,
  FAQS_DATA,
  PROGRAMS_DATA,
  SAMPLE_CERTIFICATE_DATA,
  UNIVERSITY_INFO,
} from './data/cuolData';
import {
  HEADER_NAV_SECTIONS,
  HeaderDetailItem,
  HeaderSectionId,
} from './data/headerNavData';
import { auth, isApprovedSupabaseAdmin, isPrimaryAdminEmail } from './firebase';
import { supabase } from './lib/supabase';
import {
  DEFAULT_CMS_AUTHORS,
  DEFAULT_CMS_CATEGORIES,
  DEFAULT_CMS_SETTINGS,
  mapDefaultArticleToCms,
  subscribeAdminAllBlogs,
  subscribeAuthors,
  subscribeCategories,
  subscribeCmsSettings,
  subscribeMediaLibrary,
  subscribePublicPublishedBlogs,
  syncLocalCmsToFirestore,
  syncLocalCmsToSupabase,
} from './services/cmsService';
import { BLOG_ARTICLES_LIST } from './data/landingPagesData';
import type {
  AdminRouteSection,
  BlogAuthorItem,
  BlogCategoryItem,
  CmsBlogPost,
  CmsSettingsDoc,
  LeadSourceContext,
  MediaLibraryItem,
} from './types/cms';
import { ApplyModal } from './components/ApplyModal';
import { FloatingContactWidget } from './components/FloatingContactWidget';
import { HomeOfficialSections } from './components/HomeOfficialSections';
import { OfficialFooter } from './components/OfficialFooter';
import {
  getProgramLandingByCourseCode,
  getProgramLandingBySlug,
} from './data/programLandingData';
import { syncDocumentSeoMeta } from './utils/seoScoring';

const BlogsPage = lazy(() =>
  import('./components/BlogsPage').then((m) => ({ default: m.BlogsPage }))
);
const HeaderDetailModal = lazy(() =>
  import('./components/HeaderDetailModal').then((m) => ({ default: m.HeaderDetailModal }))
);
const LearnersStoriesPage = lazy(() =>
  import('./components/LearnersStoriesPage').then((m) => ({ default: m.LearnersStoriesPage }))
);
const ProgramLandingPage = lazy(() =>
  import('./components/ProgramLandingPage').then((m) => ({ default: m.ProgramLandingPage }))
);
const AdminLayout = lazy(() =>
  import('./components/admin/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const AdminDashboard = lazy(() =>
  import('./components/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const AdminBlogsList = lazy(() =>
  import('./components/admin/AdminBlogsList').then((m) => ({ default: m.AdminBlogsList }))
);
const AdminBlogEditor = lazy(() =>
  import('./components/admin/AdminBlogEditor').then((m) => ({ default: m.AdminBlogEditor }))
);
const AdminCategories = lazy(() =>
  import('./components/admin/AdminCategories').then((m) => ({ default: m.AdminCategories }))
);
const AdminAuthors = lazy(() =>
  import('./components/admin/AdminAuthors').then((m) => ({ default: m.AdminAuthors }))
);
const AdminMedia = lazy(() =>
  import('./components/admin/AdminMedia').then((m) => ({ default: m.AdminMedia }))
);
const AdminLeads = lazy(() =>
  import('./components/admin/AdminLeads').then((m) => ({ default: m.AdminLeads }))
);
const AdminSettings = lazy(() =>
  import('./components/admin/AdminSettings').then((m) => ({ default: m.AdminSettings }))
);

type ProgramTab = 'ALL' | 'UG' | 'PG';
type ActivePage = 'home' | 'stories' | 'blogs' | 'program' | 'admin' | 'not-found';

interface ParsedLocationRoute {
  page: ActivePage;
  programSlug: string | null;
  blogSlug: string | null;
  blogCategorySlug: string | null;
  adminSection: AdminRouteSection;
  adminEditBlogId: string | null;
}

function parseLocationRoute(): ParsedLocationRoute {
  if (typeof window === 'undefined') {
    return {
      page: 'home',
      programSlug: null,
      blogSlug: null,
      blogCategorySlug: null,
      adminSection: 'dashboard',
      adminEditBlogId: null,
    };
  }
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/') {
    return {
      page: 'home',
      programSlug: null,
      blogSlug: null,
      blogCategorySlug: null,
      adminSection: 'dashboard',
      adminEditBlogId: null,
    };
  }
  if (path === '/learners-stories') {
    return {
      page: 'stories',
      programSlug: null,
      blogSlug: null,
      blogCategorySlug: null,
      adminSection: 'dashboard',
      adminEditBlogId: null,
    };
  }
  if (path.startsWith('/programs/')) {
    const slug = path.slice('/programs/'.length).trim();
    const matchedProgram = getProgramLandingBySlug(slug);
    if (matchedProgram) {
      return {
        page: 'program',
        programSlug: matchedProgram.slug,
        blogSlug: null,
        blogCategorySlug: null,
        adminSection: 'dashboard',
        adminEditBlogId: null,
      };
    }
    return {
      page: 'not-found',
      programSlug: null,
      blogSlug: null,
      blogCategorySlug: null,
      adminSection: 'dashboard',
      adminEditBlogId: null,
    };
  }
  if (path === '/blogs') {
    return {
      page: 'blogs',
      programSlug: null,
      blogSlug: null,
      blogCategorySlug: null,
      adminSection: 'dashboard',
      adminEditBlogId: null,
    };
  }
  if (path.startsWith('/blogs/category/')) {
    const catSlug = path.slice('/blogs/category/'.length).trim();
    return {
      page: 'blogs',
      programSlug: null,
      blogSlug: null,
      blogCategorySlug: catSlug || null,
      adminSection: 'dashboard',
      adminEditBlogId: null,
    };
  }
  if (path.startsWith('/blogs/')) {
    const slug = path.slice('/blogs/'.length).trim();
    return {
      page: 'blogs',
      programSlug: null,
      blogSlug: slug || null,
      blogCategorySlug: null,
      adminSection: 'dashboard',
      adminEditBlogId: null,
    };
  }
  if (path === '/admin' || path === '/admin/login') {
    return {
      page: 'admin',
      programSlug: null,
      blogSlug: null,
      blogCategorySlug: null,
      adminSection: 'dashboard',
      adminEditBlogId: null,
    };
  }
  if (path.startsWith('/admin/')) {
    const rest = path.slice('/admin/'.length);
    if (rest.startsWith('blog-editor/')) {
      return {
        page: 'admin',
        programSlug: null,
        blogSlug: null,
        blogCategorySlug: null,
        adminSection: 'blog-editor',
        adminEditBlogId: rest.slice('blog-editor/'.length) || null,
      };
    }
    const validSections: AdminRouteSection[] = [
      'blogs',
      'blog-editor',
      'categories',
      'authors',
      'media',
      'leads',
      'settings',
    ];
    const matched = validSections.find((s) => s === rest) || 'dashboard';
    return {
      page: 'admin',
      programSlug: null,
      blogSlug: null,
      blogCategorySlug: null,
      adminSection: matched,
      adminEditBlogId: null,
    };
  }
  return {
    page: 'not-found',
    programSlug: null,
    blogSlug: null,
    blogCategorySlug: null,
    adminSection: 'dashboard',
    adminEditBlogId: null,
  };
}

export default function App() {
  const initialRoute = parseLocationRoute();
  const [activePage, setActivePage] = useState<ActivePage>(initialRoute.page);
  const [activeProgramSlug, setActiveProgramSlug] = useState<string | null>(
    initialRoute.programSlug
  );
  const [activeBlogSlug, setActiveBlogSlug] = useState<string | null>(initialRoute.blogSlug);
  const [activeBlogCategorySlug, setActiveBlogCategorySlug] = useState<string | null>(
    initialRoute.blogCategorySlug
  );
  const [adminSection, setAdminSection] = useState<AdminRouteSection>(initialRoute.adminSection);
  const [adminEditBlogId, setAdminEditBlogId] = useState<string | null>(
    initialRoute.adminEditBlogId
  );

  // Firebase + Supabase Owner-Only Auth & CMS state
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [supabaseUser, setSupabaseUser] = useState<SupabaseUser | null>(null);
  const [firebaseAuthReady, setFirebaseAuthReady] = useState(false);
  const [supabaseAuthReady, setSupabaseAuthReady] = useState(false);
  const [passwordRecoveryPending, setPasswordRecoveryPending] = useState(() => {
    if (typeof window === 'undefined') return false;
    const search = new URLSearchParams(window.location.search);
    const hash = window.location.hash || '';
    return search.get('setup') === 'owner' || hash.includes('type=recovery');
  });

  const authReady = firebaseAuthReady && supabaseAuthReady;
  const hasFirebaseAuth = Boolean(
    firebaseUser && firebaseUser.emailVerified && isPrimaryAdminEmail(firebaseUser.email)
  );
  const hasSupabaseAuth = Boolean(
    supabaseUser &&
      (supabaseUser.email_confirmed_at || supabaseUser.confirmed_at) &&
      isApprovedSupabaseAdmin(supabaseUser)
  );
  const isAdmin = hasFirebaseAuth || hasSupabaseAuth;
  const activeAdminEmail =
    (hasFirebaseAuth
      ? firebaseUser?.email
      : hasSupabaseAuth
        ? supabaseUser?.email
        : firebaseUser?.email || supabaseUser?.email) || null;

  const [publicBlogs, setPublicBlogs] = useState<CmsBlogPost[]>(() =>
    BLOG_ARTICLES_LIST.map(mapDefaultArticleToCms)
  );
  const [adminBlogs, setAdminBlogs] = useState<CmsBlogPost[]>(() =>
    BLOG_ARTICLES_LIST.map(mapDefaultArticleToCms)
  );
  const [loadingBlogs, setLoadingBlogs] = useState(true);
  const [categories, setCategories] = useState<BlogCategoryItem[]>(DEFAULT_CMS_CATEGORIES);
  const [authors, setAuthors] = useState<BlogAuthorItem[]>(DEFAULT_CMS_AUTHORS);
  const [mediaItems, setMediaItems] = useState<MediaLibraryItem[]>([]);
  const [cmsSettings, setCmsSettings] = useState<CmsSettingsDoc>(DEFAULT_CMS_SETTINGS);

  const [activeTab, setActiveTab] = useState<ProgramTab>('ALL');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [hasSubmittedApplication, setHasSubmittedApplication] = useState(false);
  const [selectedCourseCode, setSelectedCourseCode] = useState('');
  const [leadSourceContext, setLeadSourceContext] = useState<LeadSourceContext>({
    sourceType: 'website',
    sourcePage: '/',
    formName: 'Online Chandigarh Apply Now Modal',
  });
  const [scrollY, setScrollY] = useState(0);
  const [activeNavSection, setActiveNavSection] = useState<HeaderSectionId | null>(null);
  const [dropdownLeft, setDropdownLeft] = useState<number>(0);
  const [activeProgramGroup, setActiveProgramGroup] = useState<'bachelor' | 'master'>('bachelor');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [selectedHeaderDetail, setSelectedHeaderDetail] = useState<HeaderDetailItem | null>(null);
  const [adminPreviewPost, setAdminPreviewPost] = useState<CmsBlogPost | null>(null);
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setFirebaseAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    let active = true;

    const applySupabaseSession = (user: SupabaseUser | null) => {
      if (!active) return;
      if (user && !isApprovedSupabaseAdmin(user)) {
        void supabase.auth.signOut();
        setSupabaseUser(null);
      } else {
        setSupabaseUser(user);
      }
      setSupabaseAuthReady(true);
    };

    void supabase.auth
      .getSession()
      .then(({ data }) => {
        applySupabaseSession(data.session?.user || null);
      })
      .catch(() => {
        if (active) setSupabaseAuthReady(true);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY') {
        if (isApprovedSupabaseAdmin(session?.user)) {
          setPasswordRecoveryPending(true);
        }
      }
      applySupabaseSession(session?.user || null);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Subscribe to public CMS collections immediately on /blogs or /admin, or after initial paint on marketing pages
  useEffect(() => {
    const needsImmediateCms = activePage === 'blogs' || activePage === 'admin';
    let unsubBlogs: (() => void) | null = null;
    let unsubCats: (() => void) | null = null;
    let unsubAuthors: (() => void) | null = null;
    let unsubSettings: (() => void) | null = null;
    let timerId: number | null = null;
    let cancelled = false;

    const startSubscriptions = () => {
      if (cancelled || unsubBlogs) return;
      unsubBlogs = subscribePublicPublishedBlogs(
        (items) => {
          setPublicBlogs(items);
          setLoadingBlogs(false);
        },
        () => setLoadingBlogs(false)
      );
      unsubCats = subscribeCategories(setCategories);
      unsubAuthors = subscribeAuthors(setAuthors);
      unsubSettings = subscribeCmsSettings(setCmsSettings);
    };

    if (needsImmediateCms) {
      startSubscriptions();
    } else {
      timerId = window.setTimeout(startSubscriptions, 1800);
    }

    return () => {
      cancelled = true;
      if (timerId !== null) window.clearTimeout(timerId);
      unsubBlogs?.();
      unsubCats?.();
      unsubAuthors?.();
      unsubSettings?.();
    };
  }, [activePage]);

  // Subscribe to full admin CMS collections whenever owner is authenticated (Firebase or Supabase)
  useEffect(() => {
    if (!isAdmin) {
      setAdminBlogs([]);
      setMediaItems([]);
      return;
    }
    if (hasFirebaseAuth) {
      void syncLocalCmsToFirestore();
    }
    if (hasSupabaseAuth) {
      void syncLocalCmsToSupabase();
    }
    const unsubAllBlogs = subscribeAdminAllBlogs(setAdminBlogs);
    const unsubMedia = subscribeMediaLibrary(setMediaItems);
    return () => {
      unsubAllBlogs();
      unsubMedia();
    };
  }, [isAdmin, hasFirebaseAuth, hasSupabaseAuth]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setActiveNavSection(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveNavSection(null);
        setMobileNavOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  useEffect(() => {
    if (activePage === 'admin' || modalOpen || hasSubmittedApplication) return;
    const timer = window.setTimeout(() => {
      setLeadSourceContext({
        sourceType: 'website',
        sourcePage: window.location.pathname || '/',
        formName: '30-Second Auto Admission Popup',
      });
      setModalOpen(true);
    }, 30000);
    return () => window.clearTimeout(timer);
  }, [activePage, modalOpen, hasSubmittedApplication]);

  useEffect(() => {
    const onPopState = () => {
      const next = parseLocationRoute();
      setAdminPreviewPost(null);
      setActivePage(next.page);
      setActiveProgramSlug(next.programSlug);
      setActiveBlogSlug(next.blogSlug);
      setActiveBlogCategorySlug(next.blogCategorySlug);
      setAdminSection(next.adminSection);
      setAdminEditBlogId(next.adminEditBlogId);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const activeProgram = getProgramLandingBySlug(activeProgramSlug);

  useEffect(() => {
    if (activePage === 'blogs') return;
    const origin = window.location.origin;
    if (activePage === 'home') {
      syncDocumentSeoMeta({
        title: cmsSettings.defaultMetaTitle || 'Online Chandigarh',
        description: cmsSettings.defaultMetaDescription || UNIVERSITY_INFO.metaDescription,
        canonicalUrl: `${origin}/`,
        robots: 'index, follow',
        ogType: 'website',
        ogImage: cmsSettings.defaultOgImage || '',
        schemas: [
          {
            '@context': 'https://schema.org',
            '@type': 'EducationalOrganization',
            name: cmsSettings.universityName || 'Online Chandigarh University',
            url: `${origin}/`,
            description: cmsSettings.defaultMetaDescription || UNIVERSITY_INFO.metaDescription,
          },
        ],
      });
    } else if (activePage === 'program' && activeProgram) {
      syncDocumentSeoMeta({
        title: activeProgram.metaTitle,
        description: activeProgram.metaDescription,
        canonicalUrl: `${origin}/programs/${activeProgram.slug}`,
        robots: 'index, follow',
        ogType: 'website',
        ogImage: `${origin}${activeProgram.heroImage}`,
        schemas: [
          {
            '@context': 'https://schema.org',
            '@type': 'Course',
            name: activeProgram.title,
            description: activeProgram.metaDescription,
            provider: {
              '@type': 'EducationalOrganization',
              name: cmsSettings.universityName || 'Online Chandigarh University',
              sameAs: `${origin}/`,
            },
          },
        ],
      });
    } else if (activePage === 'stories') {
      syncDocumentSeoMeta({
        title: 'Learners Stories | Online Chandigarh University',
        description:
          'Read verified alumni reviews and career success stories from Online Chandigarh University MBA, BBA, BCA, MCA, BA/MA JMC, and M.Sc. graduates.',
        canonicalUrl: `${origin}/learners-stories`,
        robots: 'index, follow',
        ogType: 'website',
        ogImage: cmsSettings.defaultOgImage || '',
        schemas: [],
      });
    } else if (activePage === 'admin') {
      syncDocumentSeoMeta({
        title: 'CMS Admin Portal | Online Chandigarh',
        description: 'Online Chandigarh University Blog CMS & Lead Management Portal.',
        canonicalUrl: undefined,
        robots: 'noindex, nofollow',
        ogType: 'website',
        schemas: [],
      });
    } else if (activePage === 'not-found') {
      syncDocumentSeoMeta({
        title: 'Page Not Found | Online Chandigarh',
        description: 'The requested page could not be found on Online Chandigarh University.',
        canonicalUrl: undefined,
        robots: 'noindex, nofollow',
        ogType: 'website',
        schemas: [],
      });
    }
  }, [
    activePage,
    activeProgram,
    cmsSettings.defaultMetaTitle,
    cmsSettings.defaultMetaDescription,
    cmsSettings.defaultOgImage,
    cmsSettings.universityName,
  ]);

  const openApplyModal = (courseCode = '', customContext?: LeadSourceContext) => {
    setSelectedCourseCode(courseCode);
    if (customContext) {
      setLeadSourceContext(customContext);
    } else {
      const pathname = window.location.pathname || '/';
      setLeadSourceContext({
        sourceType:
          activePage === 'blogs'
            ? 'blog'
            : activePage === 'stories' || activePage === 'program'
              ? 'landing_page'
              : 'website',
        sourcePage: pathname,
        formName:
          activePage === 'blogs'
            ? 'Blog Apply Now Modal'
            : activePage === 'stories'
              ? 'Learners Stories Apply Modal'
              : activePage === 'program' && activeProgram
                ? `${activeProgram.shortName} Apply Now Modal`
                : 'Website Apply Now Modal',
      });
    }
    setModalOpen(true);
  };

  const navigateToProgram = (slug: string) => {
    const matched = getProgramLandingBySlug(slug);
    if (!matched) {
      navigateToPage('not-found');
      return;
    }
    setAdminPreviewPost(null);
    setActivePage('program');
    setActiveProgramSlug(matched.slug);
    setActiveBlogSlug(null);
    setActiveBlogCategorySlug(null);
    setActiveNavSection(null);
    setMobileNavOpen(false);
    const nextPath = `/programs/${matched.slug}`;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToPage = (
    page: ActivePage,
    blogSlug: string | null = null,
    blogCategorySlug: string | null = null,
    previewPost: CmsBlogPost | null = null
  ) => {
    setAdminPreviewPost(previewPost);
    setActivePage(page);
    if (page !== 'program') {
      setActiveProgramSlug(null);
    }
    setActiveBlogSlug(blogSlug);
    setActiveBlogCategorySlug(blogCategorySlug);
    setActiveNavSection(null);
    setMobileNavOpen(false);
    const nextPath =
      page === 'stories'
        ? '/learners-stories'
        : page === 'blogs'
          ? blogSlug
            ? `/blogs/${blogSlug}`
            : blogCategorySlug
              ? `/blogs/category/${blogCategorySlug}`
              : '/blogs'
          : page === 'admin'
            ? '/admin/'
            : '/';
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateAdminSection = (section: AdminRouteSection, editBlogId?: string | null) => {
    setAdminPreviewPost(null);
    setActivePage('admin');
    setActiveProgramSlug(null);
    setAdminSection(section);
    setAdminEditBlogId(editBlogId || null);
    setActiveNavSection(null);
    setMobileNavOpen(false);
    const nextPath =
      section === 'dashboard'
        ? '/admin/'
        : section === 'blog-editor' && editBlogId
          ? `/admin/blog-editor/${editBlogId}`
          : `/admin/${section}`;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleHeaderSection = (
    id: HeaderSectionId,
    e?: ReactMouseEvent<HTMLButtonElement>
  ) => {
    if (id === 'stories' || id === 'blogs') {
      navigateToPage(id);
      return;
    }
    if (e && e.currentTarget) {
      setDropdownLeft(e.currentTarget.offsetLeft);
    }
    setActiveNavSection((prev) => (prev === id ? null : id));
  };

  const openComprehensiveDetail = (item: HeaderDetailItem) => {
    setActiveNavSection(null);
    setMobileNavOpen(false);
    setSelectedHeaderDetail(item);
  };

  const currentNavSection =
    activeNavSection && activeNavSection !== 'stories' && activeNavSection !== 'blogs'
      ? HEADER_NAV_SECTIONS.find((s) => s.id === activeNavSection) || null
      : null;

  const desktopBanners = BANNER_DATA.filter((b) => b.type === 'desktop');
  const mobileBanners = BANNER_DATA.filter((b) => b.type === 'mobile');

  const bachelorsPrograms = PROGRAMS_DATA.filter((p) => parseInt(p.duration, 10) === 3);
  const mastersPrograms = PROGRAMS_DATA.filter((p) => parseInt(p.duration, 10) === 2);

  const displayedPrograms =
    activeTab === 'UG'
      ? bachelorsPrograms
      : activeTab === 'PG'
        ? mastersPrograms
        : PROGRAMS_DATA;

  const programHeading =
    activeTab === 'UG'
      ? 'Top Online Bachelors Programs'
      : activeTab === 'PG'
        ? 'Top Online Masters Programs'
        : 'Top Online UG & PG Programs';

  if (activePage === 'admin') {
    const editingPost = adminEditBlogId
      ? adminBlogs.find((b) => b.id === adminEditBlogId || b.slug === adminEditBlogId) || null
      : null;

    return (
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-gray-50 text-sm text-gray-600 font-poppins">
            Loading CMS workspace...
          </div>
        }
      >
        <AdminLayout
          currentSection={adminSection}
          headerTitle={
            adminSection === 'blog-editor'
              ? editingPost
                ? 'Edit Blog'
                : 'New Blog'
              : undefined
          }
          onNavigateSection={navigateAdminSection}
          onExitAdmin={() => navigateToPage('home')}
          currentUserEmail={activeAdminEmail}
          hasFirebaseAuth={hasFirebaseAuth}
          hasSupabaseAuth={hasSupabaseAuth}
          authReady={authReady}
          isAdmin={isAdmin}
          passwordRecoveryPending={passwordRecoveryPending}
          onClearPasswordRecovery={() => {
            setPasswordRecoveryPending(false);
            if (typeof window !== 'undefined' && window.location.search.includes('setup=owner')) {
              window.history.replaceState({}, '', '/admin/');
            }
          }}
        >
          <Suspense fallback={<div className="p-8 text-sm text-gray-500">Loading section...</div>}>
            {adminSection === 'dashboard' && (
              <AdminDashboard
                blogs={adminBlogs}
                categories={categories}
                authors={authors}
                onNavigateSection={navigateAdminSection}
              />
            )}
            {adminSection === 'blogs' && (
              <AdminBlogsList
                blogs={adminBlogs}
                categories={categories}
                onNavigateSection={navigateAdminSection}
                onPreviewArticle={(post) => navigateToPage('blogs', post.slug, null, post)}
              />
            )}
            {adminSection === 'blog-editor' && (
              <AdminBlogEditor
                key={editingPost?.id || 'new-blog'}
                existingPost={editingPost}
                categories={categories}
                authors={authors}
                mediaItems={mediaItems}
                onBack={() => navigateAdminSection('blogs')}
                onSaved={(savedSlug, status) => {
                  if (status === 'published') {
                    navigateAdminSection('blogs');
                  } else {
                    navigateAdminSection('blog-editor', savedSlug);
                  }
                }}
              />
            )}
            {adminSection === 'categories' && <AdminCategories categories={categories} />}
            {adminSection === 'authors' && <AdminAuthors authors={authors} />}
            {adminSection === 'media' && <AdminMedia mediaItems={mediaItems} />}
            {adminSection === 'leads' && <AdminLeads />}
            {adminSection === 'settings' && <AdminSettings settings={cmsSettings} />}
          </Suspense>
        </AdminLayout>
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen bg-white text-foreground font-poppins pt-[65px] sm:pt-[85px]">
      {/* Header / Navbar */}
      <nav
        ref={navRef}
        className={`py-2 sm:py-3 bg-white fixed top-0 left-0 right-0 z-40 border-b border-gray-100 transition-shadow ${
          scrollY > 10 ? 'shadow-md' : ''
        }`}
      >
        <div className="w-full max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative flex items-center">
            <div className="w-full flex items-center justify-between gap-6">
              <button
                type="button"
                onClick={() => navigateToPage('home')}
                aria-label="Go to Home"
                className="flex shrink-0 items-center h-[48px] sm:h-[60px] relative cursor-pointer"
              >
                <img
                  src="/assets/aistudio/image_a21efa81.png"
                  alt={UNIVERSITY_INFO.name}
                  width={231}
                  height={60}
                  className="h-full w-auto max-w-[200px] sm:max-w-none object-contain"
                />
              </button>

              <div className="ml-auto flex items-center gap-6 xl:gap-8 shrink-0">
                <div className="hidden lg:flex items-center gap-5 xl:gap-7 relative">
                  {HEADER_NAV_SECTIONS.map((section) => {
                    const isPageActive =
                      (section.id === 'stories' && activePage === 'stories') ||
                      (section.id === 'blogs' && activePage === 'blogs');
                    const isOpen = activeNavSection === section.id;
                    return (
                      <button
                        key={section.id}
                        type="button"
                        aria-expanded={section.hasChevron ? isOpen : undefined}
                        onClick={(e) => toggleHeaderSection(section.id, e)}
                        className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 text-[15px] font-semibold py-2 transition-colors cursor-pointer ${
                          isPageActive
                            ? 'text-primary'
                            : isOpen
                              ? 'text-gray-500'
                              : 'text-gray-900 hover:text-primary'
                        }`}
                      >
                        <span>{section.label}</span>
                        {section.hasChevron && (
                          <ChevronDown
                            className={`w-3.5 h-3.5 transition-transform duration-150 ${
                              isOpen ? 'rotate-180 text-gray-500' : 'text-gray-800'
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}

                  {/* Anchored Dropdown Directly Under Clicked Header Button */}
                  {currentNavSection && (
                    <div
                      style={
                        currentNavSection.id === 'about'
                          ? { left: `${Math.max(0, dropdownLeft)}px` }
                          : { right: 0 }
                      }
                      className="hidden lg:block absolute top-[calc(100%+12px)] z-50"
                    >
                      {currentNavSection.id === 'about' && (
                        <div className="w-[270px] rounded-md border border-gray-300 bg-white shadow-xl overflow-hidden py-1">
                          {currentNavSection.items.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => openComprehensiveDetail(item)}
                              className="w-full text-left px-5 py-3 text-[15px] font-semibold text-gray-900 hover:bg-[#fdf1eb] hover:text-primary transition-colors cursor-pointer block"
                            >
                              {item.title}
                            </button>
                          ))}
                        </div>
                      )}

                      {currentNavSection.id === 'programs' && (
                        <div className="relative">
                          {/* Side Submenu (Bachelor / Master programs grid matching official CU Online) */}
                          <div className="absolute right-full top-0 mr-1.5 w-[480px] xl:w-[520px] max-w-[calc(100vw-340px)] max-h-[380px] overflow-y-auto rounded-lg border border-gray-300 bg-[#f8f9fa] shadow-xl p-5">
                            <div className="grid grid-cols-2 gap-4 divide-x divide-gray-300">
                              <div className="space-y-3 pr-3">
                                {currentNavSection.items
                                  .filter(
                                    (item) =>
                                      item.group === activeProgramGroup && (item.column || 1) === 1
                                  )
                                  .map((item) => (
                                    <button
                                      key={item.id}
                                      type="button"
                                      onClick={() => openComprehensiveDetail(item)}
                                      className="w-full text-left group cursor-pointer block"
                                    >
                                      <span className="block text-[15px] font-bold text-gray-900 group-hover:text-primary leading-snug">
                                        {item.shortTitle || item.title}
                                      </span>
                                      <span className="block text-xs text-gray-600 leading-snug mt-0.5">
                                        {item.subtitle}
                                      </span>
                                    </button>
                                  ))}
                              </div>
                              <div className="space-y-3 pl-4">
                                {currentNavSection.items
                                  .filter(
                                    (item) =>
                                      item.group === activeProgramGroup && item.column === 2
                                  )
                                  .map((item) => (
                                    <button
                                      key={item.id}
                                      type="button"
                                      onClick={() => openComprehensiveDetail(item)}
                                      className="w-full text-left group cursor-pointer block"
                                    >
                                      <span className="block text-[15px] font-bold text-gray-900 group-hover:text-primary leading-snug">
                                        {item.shortTitle || item.title}
                                      </span>
                                      <span className="block text-xs text-gray-600 leading-snug mt-0.5">
                                        {item.subtitle}
                                      </span>
                                    </button>
                                  ))}
                              </div>
                            </div>
                          </div>

                          {/* Primary Programs Menu */}
                          <div className="w-[295px] rounded-md border border-gray-300 bg-white shadow-xl overflow-hidden">
                            <button
                              type="button"
                              onMouseEnter={() => setActiveProgramGroup('bachelor')}
                              onClick={() => setActiveProgramGroup('bachelor')}
                              className={`w-full flex items-center justify-between px-4 py-3.5 text-[15px] font-semibold transition-colors cursor-pointer ${
                                activeProgramGroup === 'bachelor'
                                  ? 'bg-[#e51a4b] text-white'
                                  : 'text-gray-900 hover:bg-[#fdf1eb]'
                              }`}
                            >
                              <span className="inline-flex items-center gap-2.5">
                                <GraduationCap className="w-4 h-4 shrink-0" />
                                <span>Bachelor Programs</span>
                              </span>
                              <ChevronRight className="w-4 h-4 shrink-0" />
                            </button>

                            <button
                              type="button"
                              onMouseEnter={() => setActiveProgramGroup('master')}
                              onClick={() => setActiveProgramGroup('master')}
                              className={`w-full flex items-center justify-between px-4 py-3.5 text-[15px] font-semibold transition-colors cursor-pointer border-t border-gray-100 ${
                                activeProgramGroup === 'master'
                                  ? 'bg-[#e51a4b] text-white'
                                  : 'text-gray-900 hover:bg-[#fdf1eb]'
                              }`}
                            >
                              <span className="inline-flex items-center gap-2.5">
                                <GraduationCap className="w-4 h-4 shrink-0" />
                                <span>Master Programs</span>
                              </span>
                              <ChevronRight className="w-4 h-4 shrink-0" />
                            </button>

                            {currentNavSection.items
                              .filter((item) => item.group === 'external')
                              .map((extItem) => (
                                <button
                                  key={extItem.id}
                                  type="button"
                                  onClick={() => openComprehensiveDetail(extItem)}
                                  className={`w-full text-left px-4 py-3.5 flex items-start gap-2.5 transition-colors cursor-pointer border-t border-gray-100 ${
                                    extItem.tinted
                                      ? 'bg-[#fdf1eb] hover:bg-[#fae4d8]'
                                      : 'bg-white hover:bg-[#fdf1eb]'
                                  }`}
                                >
                                  <ExternalLink className="w-4 h-4 mt-0.5 shrink-0 text-gray-900" />
                                  <span className="leading-snug">
                                    <span className="block text-xs font-medium text-gray-800">
                                      {extItem.smallPrefix}
                                    </span>
                                    <strong className="block text-[15px] font-bold text-gray-900">
                                      {extItem.boldTitle}
                                    </strong>
                                  </span>
                                </button>
                              ))}
                          </div>
                        </div>
                      )}

                      {currentNavSection.id === 'admissions' && (
                        <div className="w-[345px] rounded-md border border-gray-300 bg-white shadow-xl overflow-hidden">
                          {currentNavSection.items
                            .filter((item) => item.group !== 'external')
                            .map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => openComprehensiveDetail(item)}
                                className="w-full text-left px-5 py-3 text-[15px] font-semibold text-gray-900 hover:bg-[#fdf1eb] hover:text-primary transition-colors cursor-pointer block"
                              >
                                {item.title}
                              </button>
                            ))}

                          {currentNavSection.items
                            .filter((item) => item.group === 'external')
                            .map((extItem) => (
                              <button
                                key={extItem.id}
                                type="button"
                                onClick={() => openComprehensiveDetail(extItem)}
                                className={`w-full text-left px-5 py-3.5 flex items-start gap-3 transition-colors cursor-pointer border-t border-gray-100 ${
                                  extItem.tinted
                                    ? 'bg-[#fdf1eb] hover:bg-[#fae4d8]'
                                    : 'bg-white hover:bg-[#fdf1eb]'
                                }`}
                              >
                                <ExternalLink className="w-4 h-4 mt-1 shrink-0 text-gray-900" />
                                <span className="leading-snug">
                                  <span className="block text-xs font-medium text-gray-800">
                                    {extItem.smallPrefix}
                                  </span>
                                  <strong className="block text-[15px] font-bold text-gray-900">
                                    {extItem.boldTitle}
                                  </strong>
                                </span>
                              </button>
                            ))}
                        </div>
                      )}

                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    id="clickModal"
                    type="button"
                    onClick={() => openApplyModal()}
                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium transition-all h-10 rounded-md px-4 sm:px-6 btn-primary shrink-0"
                  >
                    Apply Now
                  </button>
                  <button
                    type="button"
                    aria-label="Toggle navigation menu"
                    aria-expanded={mobileNavOpen}
                    onClick={() => setMobileNavOpen((prev) => !prev)}
                    className="lg:hidden inline-flex items-center justify-center h-10 w-10 rounded-md border border-gray-200 text-gray-800 hover:bg-gray-100 cursor-pointer"
                  >
                    {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Level-1 Navigation & Expandable Details */}
        {mobileNavOpen && (
          <div className="lg:hidden border-t border-gray-200 bg-white shadow-lg">
            <div className="container py-3 space-y-1 max-h-[75vh] overflow-y-auto">
              {HEADER_NAV_SECTIONS.map((section) => {
                const isDirectPage = section.id === 'stories' || section.id === 'blogs';
                const isPageActive =
                  (section.id === 'stories' && activePage === 'stories') ||
                  (section.id === 'blogs' && activePage === 'blogs');
                const isExpanded = !isDirectPage && activeNavSection === section.id;
                return (
                  <div key={section.id} className="border-b border-gray-100 last:border-b-0">
                    <button
                      type="button"
                      onClick={() => toggleHeaderSection(section.id)}
                      className={`w-full flex items-center justify-between py-3 text-sm font-semibold cursor-pointer ${
                        isExpanded || isPageActive ? 'text-primary' : 'text-gray-900'
                      }`}
                    >
                      <span>{section.label}</span>
                      {!isDirectPage && (
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                        />
                      )}
                    </button>
                    {isExpanded && (
                      <div className="pb-3 space-y-2 pl-2">
                        {section.items.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => openComprehensiveDetail(item)}
                            className="w-full text-left p-3 rounded-lg border border-gray-200 bg-gray-50 hover:border-primary/40 flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="text-xs sm:text-sm font-semibold text-gray-900">
                                {item.title}
                              </p>
                              <p className="text-[11px] text-gray-600 mt-0.5">{item.subtitle}</p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-primary shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      {activePage === 'program' && activeProgram ? (
        <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center text-sm text-gray-500">Loading program details...</div>}>
          <ProgramLandingPage
            program={activeProgram}
            onBackHome={() => navigateToPage('home')}
            onSelectProgram={(slug) => navigateToProgram(slug)}
            onApply={(courseCode, sourceContext) => openApplyModal(courseCode, sourceContext)}
          />
        </Suspense>
      ) : activePage === 'stories' ? (
        <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center text-sm text-gray-500">Loading learner stories...</div>}>
          <LearnersStoriesPage
            onBackHome={() => navigateToPage('home')}
            onApply={(courseCode) => openApplyModal(courseCode)}
          />
        </Suspense>
      ) : activePage === 'blogs' ? (
        <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center text-sm text-gray-500">Loading blogs...</div>}>
          <BlogsPage
            blogs={publicBlogs}
            categories={categories}
            settings={cmsSettings}
            loadingBlogs={loadingBlogs}
            isAdmin={isAdmin}
            previewPost={isAdmin ? adminPreviewPost : null}
            initialArticleSlug={activeBlogSlug}
            initialCategorySlug={activeBlogCategorySlug}
            onBackHome={() => navigateToPage('home')}
            onApply={(courseCode, sourceContext) => openApplyModal(courseCode, sourceContext)}
            onNavigateBlog={(slug, catSlug) => navigateToPage('blogs', slug, catSlug || null)}
            onOpenAdmin={(editId) =>
              navigateAdminSection(editId ? 'blog-editor' : 'dashboard', editId || null)
            }
          />
        </Suspense>
      ) : activePage === 'not-found' ? (
        <section className="bg-gray-50 min-h-[70vh] flex items-center py-16">
          <div className="container max-w-2xl text-center">
            <div className="bg-white rounded-xl border border-gray-200 p-8 sm:p-10 shadow-sm space-y-4">
              <p className="text-xs font-bold uppercase tracking-widest text-[#d01d21]">
                404 · Page Not Found
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                We couldn&apos;t find that page
              </h1>
              <p className="text-sm text-gray-600 leading-relaxed">
                The URL you visited does not exist or may have moved. Explore our UGC-entitled
                online degree programs or read our career blogs below.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigateToPage('home')}
                  className="btn-primary px-6 py-2.5 rounded-md text-sm font-semibold"
                >
                  Back to Home
                </button>
                <button
                  type="button"
                  onClick={() => navigateToPage('blogs')}
                  className="px-5 py-2.5 rounded-md border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                >
                  Browse Blogs
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <>

      {/* Hero Banner — responsive single <picture> avoids double-downloading mobile + desktop images */}
      <section id="home" className="relative">
        {desktopBanners[0] && mobileBanners[0] && (
          <div
            onClick={() => openApplyModal()}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') openApplyModal();
            }}
            aria-label="Apply for Online Chandigarh University"
          >
            <picture>
              <source media="(min-width: 768px)" srcSet={desktopBanners[0].image} />
              <img
                src={mobileBanners[0].image}
                alt="Online Chandigarh University Banner"
                width={1920}
                height={600}
                fetchPriority="high"
                decoding="async"
                className="w-full h-auto object-cover"
              />
            </picture>
          </div>
        )}
      </section>

      {/* Ranking & Accreditation */}
      <section id="ranking" className="pt-8 lg:pt-16">
        <div className="container">
          <div className="flex flex-col items-center justify-center mb-5 lg:mb-10 text-center">
            <h2 className="mb-0 md:mb-2">Ranking &amp; Accreditation</h2>
            <p className="text-sm md:text-base text-gray-700">
              How about getting a degree from the top ranked university?
            </p>
          </div>
          <div className="relative rankingSlider">
            <Swiper
              slidesPerView={4}
              spaceBetween={30}
              centerInsufficientSlides={true}
              loop={true}
              modules={[Pagination, Autoplay]}
              autoplay={{ delay: 2500, disableOnInteraction: false }}
              pagination={{ clickable: true }}
              breakpoints={{
                0: { slidesPerView: 1, spaceBetween: 0 },
                575: { slidesPerView: 2, spaceBetween: 10 },
                768: { slidesPerView: 3, spaceBetween: 20 },
                1024: { slidesPerView: 4, spaceBetween: 30 },
              }}
              className="w-full"
            >
              {ACCREDITATION_DATA.map((item) => (
                <SwiperSlide key={item.id} className="mb-10">
                  <div className="relative flex items-center ps-14 bg-gray-50 p-3 lg:p-4 min-h-[130px] w-[90%] ms-auto border border-gray-200 rounded-lg">
                    <div className="w-[70px] h-[70px] absolute top-[50%] -translate-y-1/2 left-1 sm:-left-1.5 rounded-full overflow-hidden flex items-center justify-center shadow bg-white p-1">
                      <img
                        src={item.image}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        width={70}
                        height={70}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <p className="text-sm font-medium line-clamp-3 mb-0 text-gray-900">
                      {item.title}
                    </p>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      </section>

      {/* Programs Section */}
      <section id="programs" className="py-8">
        <div className="container">
          <div className="flex flex-col gap-2 w-full">
            <div
              role="tablist"
              aria-label="Program categories"
              className="bg-muted text-muted-foreground inline-flex h-9 md:h-auto w-fit items-center justify-center rounded-lg p-[3px] md:py-2 lg:py-2.5 gap-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'ALL'}
                onClick={() => setActiveTab('ALL')}
                className={`inline-flex items-center justify-center rounded-md px-3 py-1 md:px-4 md:py-2 font-medium whitespace-nowrap cursor-pointer text-xs sm:text-sm transition-all ${
                  activeTab === 'ALL'
                    ? 'bg-white text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                All Programs
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'UG'}
                onClick={() => setActiveTab('UG')}
                className={`inline-flex items-center justify-center rounded-md px-3 py-1 md:px-4 md:py-2 font-medium whitespace-nowrap cursor-pointer text-xs sm:text-sm transition-all ${
                  activeTab === 'UG'
                    ? 'bg-white text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Bachelors
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'PG'}
                onClick={() => setActiveTab('PG')}
                className={`inline-flex items-center justify-center rounded-md px-3 py-1 md:px-4 md:py-2 font-medium whitespace-nowrap cursor-pointer text-xs sm:text-sm transition-all ${
                  activeTab === 'PG'
                    ? 'bg-white text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Masters
              </button>
            </div>

            <div className="flex-1 outline-none mt-2">
              <h2 className="mb-8">{programHeading}</h2>
              <div className="relative">
                <Swiper
                  key={activeTab}
                  slidesPerView={3}
                  spaceBetween={20}
                  loop={displayedPrograms.length > 3}
                  autoplay={{ delay: 5000, disableOnInteraction: false }}
                  navigation={true}
                  modules={[Navigation, Autoplay]}
                  breakpoints={{
                    0: { slidesPerView: 1, spaceBetween: 0 },
                    575: { slidesPerView: 2, spaceBetween: 20 },
                    992: { slidesPerView: 3, spaceBetween: 30 },
                  }}
                  className="w-full programSlider"
                >
                  {displayedPrograms.map((program) => {
                    const matchedLanding = getProgramLandingByCourseCode(program.courseCode);
                    return (
                      <SwiperSlide key={program.id} className="mb-10">
                        <div className="border border-gray-200 rounded-xl overflow-hidden shadow bg-white flex flex-col">
                          <button
                            type="button"
                            onClick={() =>
                              matchedLanding
                                ? navigateToProgram(matchedLanding.slug)
                                : openApplyModal(program.courseCode)
                            }
                            className="relative h-[210px] lg:h-[240px] w-full overflow-hidden cursor-pointer block group"
                            aria-label={`View details for ${program.course}`}
                          >
                            <img
                              src={program.courseImg}
                              alt={program.course}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          </button>
                          <div className="p-3 md:p-4 xl:p-6 space-y-4">
                            <h3
                              onClick={() =>
                                matchedLanding && navigateToProgram(matchedLanding.slug)
                              }
                              className={`lg:text-lg font-semibold truncate ${
                                matchedLanding ? 'cursor-pointer hover:text-primary' : ''
                              }`}
                              title={program.course}
                            >
                              {program.course}
                            </h3>
                            <p className="text-sm text-gray-700 flex items-center gap-1">
                              <span className="text-black font-medium flex items-center gap-1">
                                <CalendarClock size={14} /> Duration:
                              </span>{' '}
                              {program.duration}
                            </p>
                            <p className="text-sm text-gray-700 flex items-center gap-1 tabular-nums">
                              <span className="text-black font-medium flex items-center gap-1">
                                <IndianRupee size={14} /> Fee:
                              </span>{' '}
                              {program.fees}
                            </p>
                            <p className="text-sm text-gray-700 flex items-center gap-1">
                              <span className="text-black font-medium flex items-center gap-1">
                                <BadgeCheck size={14} /> Approved:
                              </span>{' '}
                              {program.approvedBy}
                            </p>
                            <div className="grid grid-cols-2 gap-2.5 pt-1">
                              {matchedLanding && (
                                <button
                                  type="button"
                                  onClick={() => navigateToProgram(matchedLanding.slug)}
                                  className="inline-flex items-center justify-center rounded-md h-10 px-3 border border-gray-900 bg-white text-gray-900 hover:bg-gray-900 hover:text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                                >
                                  View Details
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => openApplyModal(program.courseCode)}
                                className={`inline-flex items-center justify-center rounded-md h-10 px-4 btn-primary text-xs sm:text-sm whitespace-nowrap ${
                                  matchedLanding ? '' : 'col-span-2'
                                }`}
                              >
                                Apply Now
                              </button>
                            </div>
                          </div>
                        </div>
                      </SwiperSlide>
                    );
                  })}
                </Swiper>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Official Chandigarh University Online Sections (Matching onlinecu.in showcase) */}
      <HomeOfficialSections
        onApply={(courseCode, sourceContext) => openApplyModal(courseCode, sourceContext)}
        onOpenStoriesPage={() => navigateToPage('stories')}
      />

      {/* Sample Certificate */}
      <section id="samplecertificate" className="py-8 lg:py-16 bg-primary">
        <div className="container">
          <div className="grid grid-cols-12 gap-6 lg:gap-10 items-center text-white">
            <div className="relative col-span-12 lg:col-span-5">
              <img
                src={SAMPLE_CERTIFICATE_DATA.certificateImg}
                alt="Sample Certificate"
                loading="lazy"
                decoding="async"
                width={500}
                height={360}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="col-span-12 lg:col-span-7">
              <div className="space-y-6 lg:space-y-10">
                <div className="space-y-4">
                  <h2 className="font-bold">{SAMPLE_CERTIFICATE_DATA.title}</h2>
                  <p className="text-sm lg:text-base">{SAMPLE_CERTIFICATE_DATA.subtitle}</p>
                </div>
                <ul className="text-xs sm:text-sm space-y-3 border-l-2 border-white ps-3">
                  {SAMPLE_CERTIFICATE_DATA.advantages.map((adv, idx) => (
                    <li key={idx}>{adv}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => openApplyModal()}
                  className="inline-flex items-center justify-center rounded-md h-10 px-6 bg-white text-primary w-full sm:w-auto sm:px-10 font-semibold cursor-pointer hover:bg-gray-100 transition-colors"
                >
                  Apply Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Admission Process */}
      <section id="admissionprocess" className="py-8 pt-4 lg:py-16 bg-gray-100 text-center">
        <div className="container">
          <div className="flex flex-col items-center justify-center mb-5 lg:mb-10">
            <h2>Admission Process</h2>
            <p className="text-gray-900 text-sm md:text-base mt-1">
              We are committed to providing a seamless and efficient admission process for our
              students.
            </p>
          </div>
          <div className="bg-white px-4 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12 rounded-xl shadow-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
              {ADMISSION_STEPS_DATA.map((step, index) => (
                <div key={step.id} className="flex flex-col items-center text-center px-1">
                  <div className="relative w-full flex items-center justify-center mb-5">
                    {index < ADMISSION_STEPS_DATA.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="hidden lg:block absolute left-[calc(50%+34px)] right-[calc(-50%+10px)] top-1/2 -translate-y-1/2 border-t-2 border-dotted border-gray-300"
                      />
                    )}
                    <span className="relative z-10 flex items-center justify-center w-[54px] h-[54px] rounded-full bg-[#f47b20] text-white text-[20px] font-bold">
                      {index + 1}
                    </span>
                  </div>
                  <h6 className="text-[15px] sm:text-[16px] font-bold text-[#2b2b2b] leading-snug mb-3">
                    {step.title}
                  </h6>
                  <p className="text-[13px] sm:text-[13.5px] text-[#555555] leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 lg:mt-10 flex justify-center">
              <button
                type="button"
                onClick={() => openApplyModal()}
                className="rounded-[6px] bg-[#f47b20] hover:bg-[#e06a12] px-7 py-3 text-[14px] font-semibold uppercase tracking-wide text-white cursor-pointer transition-colors"
              >
                ENROLL NOW
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section id="faq" className="py-8 pt-4 lg:py-16">
        <div className="container">
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 lg:col-span-1 xl:col-span-2" />
            <div className="col-span-12 lg:col-span-10 xl:col-span-8">
              <h2 className="mb-6 lg:mb-10 text-center">
                Frequently Asked Questions
                <span className="block border-b-2 border-primary w-[65px] lg:w-[85px] mx-auto pb-2" />
              </h2>
              <div className="w-full">
                {FAQS_DATA.map((faq, index) => {
                  const isOpen = openFaqIndex === index;
                  return (
                    <div
                      key={faq.id}
                      className="border-b border-gray-200 last:border-b-0"
                    >
                      <h3>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                          className={`flex w-full items-start justify-between gap-4 rounded-md py-4 text-left font-medium transition-all text-base lg:text-lg cursor-pointer ${
                            isOpen ? 'text-primary' : 'text-foreground'
                          }`}
                        >
                          <span>{faq.question}</span>
                          <ChevronDown
                            className={`text-muted-foreground pointer-events-none size-4 shrink-0 translate-y-1 transition-transform duration-200 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      </h3>
                      {isOpen && (
                        <div className="overflow-hidden text-sm lg:text-base text-muted-foreground pt-0 pb-4">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Connect For Your Queries */}
      <section id="contactus" className="bg-primary text-white py-8 lg:py-12 text-center">
        <div className="container">
          <div className="flex flex-col items-center justify-center gap-6 lg:gap-8 xl:gap-10">
            <div className="flex flex-col gap-2">
              <h2 className="md:text-xl lg:text-2xl xl:text-3xl font-bold">
                Connect For Your Queries
              </h2>
              <p className="text-sm lg:text-base">
                We are here to help you with your queries. Please feel free to contact us.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openApplyModal()}
              className="bg-white text-primary px-4 sm:px-8 py-2 rounded-md font-semibold cursor-pointer hover:bg-gray-100 transition-colors"
            >
              Enquire Now
            </button>
          </div>
        </div>
      </section>
        </>
      )}

      {/* Official Footer Matching onlinecu.in */}
      <OfficialFooter
        onNavigateHome={() => navigateToPage('home')}
        onNavigateProgram={(slug) => navigateToProgram(slug)}
        onNavigateBlogs={() => navigateToPage('blogs')}
        onNavigateStories={() => navigateToPage('stories')}
        onOpenAdmin={() => navigateAdminSection('dashboard')}
        onOpenDetailById={(detailId) => {
          const found = HEADER_NAV_SECTIONS.flatMap((s) => s.items).find(
            (item) => item.id === detailId
          );
          if (found) {
            openComprehensiveDetail(found);
          } else {
            openApplyModal();
          }
        }}
        onScrollToSection={(sectionId) => {
          if (activePage !== 'home') {
            navigateToPage('home');
            setTimeout(() => {
              document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
            }, 120);
          } else {
            document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
          }
        }}
        onApply={(courseCode, sourceContext) => openApplyModal(courseCode, sourceContext)}
        onLeadSubmitted={() => setHasSubmittedApplication(true)}
      />

      {/* Mobile Sticky Bottom Apply Bar */}
      <div
        className={`${
          scrollY > 100 ? 'flex' : 'hidden'
        } p-1 sm:hidden fixed bottom-0 right-0 w-full bg-white z-40 border-t border-gray-100`}
      >
        <button
          type="button"
          onClick={() => openApplyModal()}
          className="btn-primary py-2 uppercase w-full rounded-sm h-10"
        >
          Apply Now
        </button>
      </div>

      {/* Enquiry Modal */}
      <ApplyModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultCourseCode={selectedCourseCode}
        sourceContext={leadSourceContext}
        onSuccess={() => setHasSubmittedApplication(true)}
      />

      {/* Right-Side Floating WhatsApp & Direct Chat / Message Widget */}
      <FloatingContactWidget
        currentPageLabel={
          activePage === 'program' && activeProgram
            ? `CU Program: ${activeProgram.shortName}`
            : activePage === 'blogs'
              ? activeBlogSlug
                ? `CU Blog: ${activeBlogSlug}`
                : activeBlogCategorySlug
                  ? `CU Blogs Category: ${activeBlogCategorySlug}`
                  : 'CU Blogs'
              : activePage === 'stories'
                ? 'CU Learners Stories'
                : 'CU Home Page'
        }
      />

      {/* Level-2 Comprehensive Header Detail Modal */}
      {selectedHeaderDetail && (
        <Suspense fallback={null}>
          <HeaderDetailModal
            item={selectedHeaderDetail}
            onClose={() => setSelectedHeaderDetail(null)}
            onSelectItem={(item) => setSelectedHeaderDetail(item)}
            onApply={(courseCode) => openApplyModal(courseCode)}
            onViewProgramPage={(slug) => navigateToProgram(slug)}
          />
        </Suspense>
      )}
    </div>
  );
}
