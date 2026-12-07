import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Cloud,
  Copy,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  FolderOpen,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  LogIn,
  LogOut,
  Mail,
  Menu,
  PenSquare,
  Plus,
  RefreshCw,
  Settings,
  ShieldCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { getRedirectResult, signInWithPopup, signInWithRedirect, signOut } from 'firebase/auth';
import {
  auth,
  googleProvider,
  isApprovedSupabaseAdmin,
  isPrimaryAdminEmail,
} from '../../firebase';
import {
  getCloudBackendMode,
  getPostgresTablesReady,
  getSupabaseCmsReady,
  recheckSupabaseCmsReady,
  subscribeSupabaseCmsReady,
  syncAllCmsToServerCloud,
  syncLocalCmsToFirestore,
  syncLocalCmsToSupabase,
} from '../../services/cmsService';
import { supabase } from '../../lib/supabase';
import { UNIVERSITY_INFO } from '../../data/cuolData';
import type { AdminRouteSection } from '../../types/cms';

type AuthPanelMode = 'login' | 'signin' | 'forgot';

const FIREBASE_AUTH_SETTINGS_URL =
  'https://console.firebase.google.com/project/methodical-composite-qlcf1/authentication/settings';
const SUPABASE_SQL_EDITOR_URL =
  'https://supabase.com/dashboard/project/alczjjbvtiepelkttarr/sql/new';
const PREAUTHORIZED_ADMIN_URL =
  'https://ais-pre-4nkv3lio53vk3cptn6xtyk-937816062486.asia-northeast1.run.app/admin/';

const SUPABASE_CMS_SQL = `CREATE TABLE IF NOT EXISTS public.cms_posts (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('published', 'draft', 'pending_review', 'scheduled')),
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by TEXT
);
CREATE INDEX IF NOT EXISTS idx_cms_posts_status ON public.cms_posts (status);
CREATE INDEX IF NOT EXISTS idx_cms_posts_slug ON public.cms_posts (slug);
CREATE INDEX IF NOT EXISTS idx_cms_posts_updated_at_desc ON public.cms_posts (updated_at DESC);

CREATE TABLE IF NOT EXISTS public.cms_meta (
  key TEXT PRIMARY KEY CHECK (key IN ('categories', 'authors', 'media', 'settings')),
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by TEXT
);

ALTER TABLE public.cms_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cms_meta ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_cu_cms_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    lower(coalesce(auth.jwt()->>'email', '')) IN (
      'mrvidhya11@gmail.com',
      'vidyasagarchaurasiya38@gmail.com',
      'vidyasagar.chaurasiya38@gmail.com'
    )
    OR (
      coalesce((auth.jwt()->'app_metadata'->>'approved_by_owner')::boolean, false) = true
      AND coalesce(auth.jwt()->'app_metadata'->>'role', '') = 'cms_admin'
    ),
    false
  );
$$;

REVOKE ALL ON FUNCTION public.is_cu_cms_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_cu_cms_admin() TO anon, authenticated;
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON TABLE public.cms_posts, public.cms_meta TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.cms_posts, public.cms_meta TO authenticated;

DROP POLICY IF EXISTS "cms_posts_read_published_or_admin" ON public.cms_posts;
CREATE POLICY "cms_posts_read_published_or_admin" ON public.cms_posts FOR SELECT TO anon, authenticated USING (status = 'published' OR public.is_cu_cms_admin());
DROP POLICY IF EXISTS "cms_posts_admin_insert" ON public.cms_posts;
CREATE POLICY "cms_posts_admin_insert" ON public.cms_posts FOR INSERT TO authenticated WITH CHECK (public.is_cu_cms_admin());
DROP POLICY IF EXISTS "cms_posts_admin_update" ON public.cms_posts;
CREATE POLICY "cms_posts_admin_update" ON public.cms_posts FOR UPDATE TO authenticated USING (public.is_cu_cms_admin()) WITH CHECK (public.is_cu_cms_admin());
DROP POLICY IF EXISTS "cms_posts_admin_delete" ON public.cms_posts;
CREATE POLICY "cms_posts_admin_delete" ON public.cms_posts FOR DELETE TO authenticated USING (public.is_cu_cms_admin());

DROP POLICY IF EXISTS "cms_meta_read_public_or_admin" ON public.cms_meta;
CREATE POLICY "cms_meta_read_public_or_admin" ON public.cms_meta FOR SELECT TO anon, authenticated USING (key IN ('categories', 'authors', 'settings') OR public.is_cu_cms_admin());
DROP POLICY IF EXISTS "cms_meta_admin_insert" ON public.cms_meta;
CREATE POLICY "cms_meta_admin_insert" ON public.cms_meta FOR INSERT TO authenticated WITH CHECK (public.is_cu_cms_admin());
DROP POLICY IF EXISTS "cms_meta_admin_update" ON public.cms_meta;
CREATE POLICY "cms_meta_admin_update" ON public.cms_meta FOR UPDATE TO authenticated USING (public.is_cu_cms_admin()) WITH CHECK (public.is_cu_cms_admin());
DROP POLICY IF EXISTS "cms_meta_admin_delete" ON public.cms_meta;
CREATE POLICY "cms_meta_admin_delete" ON public.cms_meta FOR DELETE TO authenticated USING (public.is_cu_cms_admin());`;

function getAlternateGmailVariant(email: string): string | null {
  const clean = email.trim().toLowerCase();
  if (!isPrimaryAdminEmail(clean)) return null;
  const atIdx = clean.indexOf('@');
  if (atIdx <= 0) return null;
  const local = clean.slice(0, atIdx);
  const domain = clean.slice(atIdx + 1);
  if (local.includes('.')) {
    return `${local.replace(/\./g, '')}@${domain}`;
  }
  if (clean === 'vidyasagarchaurasiya38@gmail.com') {
    return 'vidyasagar.chaurasiya38@gmail.com';
  }
  return null;
}

interface AdminLayoutProps {
  currentSection: AdminRouteSection;
  headerTitle?: string;
  onNavigateSection: (section: AdminRouteSection, editBlogId?: string | null) => void;
  onExitAdmin: () => void;
  currentUserEmail: string | null;
  hasFirebaseAuth: boolean;
  hasSupabaseAuth: boolean;
  authReady: boolean;
  isAdmin: boolean;
  passwordRecoveryPending: boolean;
  onClearPasswordRecovery: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: AdminRouteSection; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'blogs', label: 'All Blogs', icon: BookOpen },
  { id: 'blog-editor', label: 'New Blog', icon: PenSquare },
  { id: 'categories', label: 'Categories', icon: FolderOpen },
  { id: 'authors', label: 'Authors', icon: Users },
  { id: 'media', label: 'Media Library', icon: ImageIcon },
  { id: 'leads', label: 'Leads', icon: Mail },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentSection,
  headerTitle,
  onNavigateSection,
  onExitAdmin,
  currentUserEmail,
  hasFirebaseAuth,
  hasSupabaseAuth,
  authReady,
  isAdmin,
  passwordRecoveryPending,
  onClearPasswordRecovery,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mode, setMode] = useState<AuthPanelMode>('login');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const lastCodeSentAtRef = useRef<number>(0);

  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');

  const [authError, setAuthError] = useState('');
  const [googlePopupBlocked, setGooglePopupBlocked] = useState(false);
  const [unauthorizedHost, setUnauthorizedHost] = useState('');
  const [authInfo, setAuthInfo] = useState('');
  const [submittingAuth, setSubmittingAuth] = useState(false);
  const [cloudSyncNotice, setCloudSyncNotice] = useState('');
  const [cloudSyncError, setCloudSyncError] = useState('');
  const [supabaseCmsReady, setSupabaseCmsReady] = useState<boolean | null>(() =>
    getSupabaseCmsReady()
  );
  const [copiedItem, setCopiedItem] = useState<'domain' | 'sql' | null>(null);
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [checkingSupabase, setCheckingSupabase] = useState(false);

  const currentHostname =
    typeof window !== 'undefined' ? window.location.hostname : 'chandigarhadmission.online';
  const isCustomHostedDomain =
    currentHostname !== 'localhost' &&
    currentHostname !== '127.0.0.1' &&
    !currentHostname.endsWith('.run.app') &&
    !currentHostname.endsWith('.firebaseapp.com') &&
    !currentHostname.endsWith('.web.app');

  useEffect(() => {
    return subscribeSupabaseCmsReady(setSupabaseCmsReady);
  }, []);

  useEffect(() => {
    if (hasSupabaseAuth) {
      void syncLocalCmsToSupabase();
    }
  }, [hasSupabaseAuth]);

  useEffect(() => {
    void getRedirectResult(auth)
      .then(async (result) => {
        if (result?.user) {
          const synced = await syncLocalCmsToFirestore();
          if (synced.syncedBlogs > 0) {
            setCloudSyncNotice(
              `Connected to Cloud Firestore & synced ${synced.syncedBlogs} saved blog post(s) permanently.`
            );
          }
        }
      })
      .catch(() => {
        // Ignore redirect result cancellation/no-op
      });
  }, []);

  const copyHelperText = async (text: string, kind: 'domain' | 'sql') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedItem(kind);
    window.setTimeout(() => setCopiedItem((prev) => (prev === kind ? null : prev)), 2500);
  };

  const handleCloudServerSync = async () => {
    setCheckingSupabase(true);
    setCloudSyncError('');
    setUnauthorizedHost('');
    try {
      const serverSync = await syncAllCmsToServerCloud();
      let firestoreSynced = 0;
      if (hasFirebaseAuth) {
        const fsRes = await syncLocalCmsToFirestore();
        firestoreSynced = fsRes.syncedBlogs;
      }
      if (serverSync.ok || hasFirebaseAuth) {
        const backendLabel =
          serverSync.cloudBackend === 'supabase-postgres'
            ? 'Supabase Postgres'
            : serverSync.cloudBackend === 'supabase-storage'
              ? 'Supabase Cloud Storage'
              : 'Cloud Firestore';
        const count = Math.max(serverSync.totalBlogs, firestoreSynced);
        setCloudSyncNotice(
          `Cloud Synced! ${count} blog post(s), images, and SEO settings are saved permanently via ${backendLabel}.`
        );
        setSyncModalOpen(false);
        return;
      }

      const fallbackReady = await recheckSupabaseCmsReady();
      if (fallbackReady) {
        setCloudSyncNotice(
          'Cloud Synced! All blog posts, images, and settings now save permanently.'
        );
        setSyncModalOpen(false);
      } else {
        setCloudSyncError(
          serverSync.error ||
            'Cloud storage is not active yet. Enable Supabase SQL tables below OR configure SUPABASE_SERVICE_ROLE_KEY on the server.'
        );
      }
    } finally {
      setCheckingSupabase(false);
    }
  };

  const switchMode = (nextMode: AuthPanelMode) => {
    setMode(nextMode);
    setAuthError('');
    setGooglePopupBlocked(false);
    setUnauthorizedHost('');
    setAuthInfo('');
    setOtpSent(false);
    setOtpCode('');
    setNewPasswordInput('');
    setConfirmPasswordInput('');
  };

  const getRecoveryRedirectUrl = () => {
    if (typeof window === 'undefined') return undefined;
    return `${window.location.origin}/admin/login`;
  };

  const sendCodeToAdministratorEmail = async (forceResend = false) => {
    const now = Date.now();
    if (!forceResend && lastCodeSentAtRef.current > 0 && now - lastCodeSentAtRef.current < 45_000) {
      setAuthInfo('Verification code has already been sent to the administrator email.');
      return;
    }

    setAuthError('');
    setSendingCode(true);
    try {
      const res = await fetch('/api/admin/send-owner-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const body = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        cooldown?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        if (res.status === 429 && body.cooldown) {
          lastCodeSentAtRef.current = now;
          setAuthInfo(
            body.error || 'Verification code was recently sent. Please check the administrator email.'
          );
          return;
        }
        setAuthError(body.error || 'Unable to send verification code right now.');
        return;
      }
      lastCodeSentAtRef.current = now;
      setAuthInfo(body.message || 'Verification code sent to the authorized administrator email.');
    } catch {
      setAuthError('Unable to send verification code right now. Please try again.');
    } finally {
      setSendingCode(false);
    }
  };

  const handleSelectSignInOption = () => {
    switchMode('signin');
    void sendCodeToAdministratorEmail(false);
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setCloudSyncError('');
    setCloudSyncNotice('');
    setGooglePopupBlocked(false);
    setUnauthorizedHost('');
    setAuthInfo('');
    setSubmittingAuth(true);
    try {
      await signInWithPopup(auth, googleProvider);
      const synced = await syncLocalCmsToFirestore();
      setSyncModalOpen(false);
      setCloudSyncNotice(
        synced.syncedBlogs > 0
          ? `Connected to Cloud Firestore & synced ${synced.syncedBlogs} saved blog post(s) permanently.`
          : 'Connected to Google Cloud Firestore backup.'
      );
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      if (code === 'auth/unauthorized-domain' || msg.includes('auth/unauthorized-domain')) {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        setUnauthorizedHost(host);
        const loginDomainErr = `Domain "${host}" is not authorized in Firebase Authentication yet. Add "${host}" under Authorized domains OR sign in with Email & Password below.`;
        setAuthError(loginDomainErr);
        setCloudSyncError(
          supabaseCmsReady === true
            ? `Your blogs are already synced permanently via Supabase Cloud! Optional Google Sign-In on "${host}" just needs "${host}" added once in Firebase Authorized Domains.`
            : loginDomainErr
        );
      } else if (code === 'auth/popup-closed-by-user' || msg.includes('popup-closed-by-user')) {
        setAuthError('Google Sign-In popup was closed before completing sign-in.');
        setCloudSyncError('Google Sign-In popup was closed before completing.');
      } else {
        setGooglePopupBlocked(true);
        const blockedMsg =
          'Browser or preview frame blocked the Google popup. Try Redirect / Open Admin Login in a New Tab.';
        setAuthError(blockedMsg);
        setCloudSyncError(blockedMsg);
      }
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleGoogleRedirectSignIn = async () => {
    setAuthError('');
    setCloudSyncError('');
    try {
      await signInWithRedirect(auth, googleProvider);
    } catch (err) {
      setCloudSyncError(err instanceof Error ? err.message : 'Unable to start Google redirect sign-in.');
    }
  };

  // Sign In: requires exact verification code sent to administrator email before creating user ID & password
  const handleSignInCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setGooglePopupBlocked(false);
    setAuthInfo('');

    const cleanEmail = emailInput.trim().toLowerCase();
    const cleanCode = otpCode.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setAuthError('Please enter a valid User Email ID.');
      return;
    }
    if (passwordInput.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    if (cleanCode.length < 6) {
      setAuthError('Please enter the verification code sent to the administrator email.');
      return;
    }

    setSubmittingAuth(true);
    try {
      const res = await fetch('/api/admin/register-with-owner-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          password: passwordInput,
          code: cleanCode,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        email?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setAuthError(data.error || 'Invalid or expired verification code.');
        return;
      }

      const createdEmail = data.email || cleanEmail;
      switchMode('login');
      setEmailInput(createdEmail);
      setPasswordInput('');
      setAuthInfo('Account verified and created. Please login with your ID and Password.');
    } catch {
      setAuthError('Unable to verify code right now. Please try again.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  // Existing Login flow (preserved intact)
  const handleSupabaseEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setGooglePopupBlocked(false);
    setAuthInfo('');

    const cleanEmail = emailInput.trim().toLowerCase();
    if (!cleanEmail) {
      setAuthError('Please enter your Email ID.');
      return;
    }
    if (!passwordInput) {
      setAuthError('Please enter your password.');
      return;
    }

    setSubmittingAuth(true);
    try {
      let result = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: passwordInput,
      });

      if (result.error && /invalid login credentials/i.test(result.error.message)) {
        const altEmail = getAlternateGmailVariant(cleanEmail);
        if (altEmail) {
          const retry = await supabase.auth.signInWithPassword({
            email: altEmail,
            password: passwordInput,
          });
          if (!retry.error) {
            result = retry;
          }
        }
      }

      if (result.error) {
        setAuthError(result.error.message || 'Invalid email ID or password.');
        return;
      }

      if (result.data.user && !isApprovedSupabaseAdmin(result.data.user)) {
        await supabase.auth.signOut();
        setAuthError('Access denied. Only authorized administrator accounts are allowed.');
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to login right now.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleSendPasswordResetCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthInfo('');
    const cleanEmail = emailInput.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setAuthError('Please enter your registered Email ID.');
      return;
    }

    setSubmittingAuth(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: getRecoveryRedirectUrl(),
      });
      if (error) {
        setAuthError(error.message || 'Unable to send password reset email.');
        return;
      }
      setOtpSent(true);
      setAuthInfo('Password reset link and verification code sent to your email.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to send password reset code.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleCompleteRecoveryWithCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthInfo('');

    const cleanEmail = emailInput.trim().toLowerCase();
    const token = otpCode.trim();
    if (token.length < 6) {
      setAuthError('Please enter the verification code from your email.');
      return;
    }
    if (newPasswordInput.length < 6) {
      setAuthError('New password must be at least 6 characters.');
      return;
    }
    if (newPasswordInput !== confirmPasswordInput) {
      setAuthError('New password and confirmation do not match.');
      return;
    }

    setSubmittingAuth(true);
    try {
      const { data: verifyData, error: verifyErr } = await supabase.auth.verifyOtp({
        email: cleanEmail,
        token,
        type: 'recovery',
      });
      if (verifyErr) {
        setAuthError(verifyErr.message || 'Invalid or expired recovery code.');
        return;
      }
      if (verifyData.user && !isApprovedSupabaseAdmin(verifyData.user)) {
        await supabase.auth.signOut();
        setAuthError('Access denied.');
        return;
      }

      const { error: updateErr } = await supabase.auth.updateUser({
        password: newPasswordInput,
      });
      if (updateErr) {
        setAuthError(updateErr.message || 'Failed to update password.');
        return;
      }

      onClearPasswordRecovery();
      setAuthInfo('Password updated! Opening Admin Portal...');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Password reset failed.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleSavePasswordFromRecoveryLink = async () => {
    setAuthError('');
    setAuthInfo('');
    if (newPasswordInput.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    if (newPasswordInput !== confirmPasswordInput) {
      setAuthError('Password and Confirm Password do not match.');
      return;
    }

    setSubmittingAuth(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPasswordInput });
      if (error) {
        setAuthError(error.message || 'Unable to save password.');
        return;
      }
      setNewPasswordInput('');
      setConfirmPasswordInput('');
      onClearPasswordRecovery();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to save password.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleLogout = async () => {
    onClearPasswordRecovery();
    await Promise.allSettled([signOut(auth), supabase.auth.signOut()]);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm text-center max-w-sm w-full">
          <div className="w-10 h-10 border-4 border-[#d01d21] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm font-semibold text-gray-800">
            Verifying {UNIVERSITY_INFO.name} CMS Session...
          </p>
        </div>
      </div>
    );
  }

  if (passwordRecoveryPending && hasSupabaseAuth) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex flex-col justify-center items-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden">
          <div className="bg-[#2b2b2b] px-5 py-4 text-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src="/assets/aistudio/image_a21efa81.png"
                alt={UNIVERSITY_INFO.name}
                className="h-9 w-auto bg-white rounded px-2 py-1 object-contain shrink-0"
              />
              <div className="min-w-0">
                <p className="text-base font-bold leading-tight text-white truncate">
                  Set Admin Password
                </p>
                <p className="text-xs text-gray-300 truncate">{UNIVERSITY_INFO.name} Portal</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClearPasswordRecovery}
              className="text-xs font-medium text-gray-300 hover:text-white cursor-pointer shrink-0"
            >
              Open CMS
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSavePasswordFromRecoveryLink();
            }}
            className="p-6 space-y-4"
          >
            {authError && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-[#d01d21]">
                {authError}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                New Password
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                value={newPasswordInput}
                onChange={(e) => setNewPasswordInput(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:border-[#d01d21]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Confirm Password
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPasswordInput}
                onChange={(e) => setConfirmPasswordInput(e.target.value)}
                placeholder="Re-enter password"
                className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:border-[#d01d21]"
              />
            </div>
            <button
              type="submit"
              disabled={submittingAuth}
              className="w-full h-10 rounded-md bg-[#d01d21] hover:bg-[#b2171b] text-white text-sm font-semibold cursor-pointer transition-colors disabled:opacity-60"
            >
              {submittingAuth ? 'Saving...' : 'Save Password & Enter CMS'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex flex-col justify-center items-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden">
          <div className="bg-[#2b2b2b] px-5 py-4 text-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src="/assets/aistudio/image_a21efa81.png"
                alt={UNIVERSITY_INFO.name}
                className="h-9 w-auto bg-white rounded px-2 py-1 object-contain shrink-0"
              />
              <div className="min-w-0">
                <p className="text-base font-bold leading-tight text-white truncate">
                  Admin Login
                </p>
                <p className="text-xs text-gray-300 truncate">{UNIVERSITY_INFO.name} Portal</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onExitAdmin}
              className="text-xs font-medium text-gray-300 hover:text-white cursor-pointer shrink-0"
            >
              Website
            </button>
          </div>

          <div className="p-6 space-y-4">
            {currentUserEmail && !isAdmin ? (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-3">
                <p className="text-sm font-semibold text-amber-900">Administrator Access Only</p>
                <p className="text-xs text-amber-800 leading-relaxed">
                  Signed in as <span className="font-semibold">{currentUserEmail}</span>, which is
                  not an authorized administrator account.
                </p>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-primary w-full py-2.5 rounded-md text-xs font-bold"
                >
                  Sign Out &amp; Switch Account
                </button>
              </div>
            ) : (
              <>
                {authError && (
                  <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-[#d01d21] space-y-2.5">
                    <p>{authError}</p>
                    {unauthorizedHost && (
                      <div className="flex flex-wrap gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() => void copyHelperText(unauthorizedHost, 'domain')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-white border border-red-200 text-[#991b1b] font-semibold hover:bg-red-100 cursor-pointer"
                        >
                          {copiedItem === 'domain' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {copiedItem === 'domain'
                              ? 'Domain Copied!'
                              : `Copy "${unauthorizedHost}"`}
                          </span>
                        </button>
                        <a
                          href={FIREBASE_AUTH_SETTINGS_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-white border border-red-200 text-[#991b1b] font-semibold hover:bg-red-100"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Firebase Authorized Domains</span>
                        </a>
                      </div>
                    )}
                    {unauthorizedHost && (
                      <p className="text-[11px] text-gray-700 font-medium">
                        Tip: You can sign in directly with Email &amp; Password below right now.
                      </p>
                    )}
                    {googlePopupBlocked && (
                      <a
                        href="/admin/login"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white border border-red-200 text-[#b2171b] font-semibold hover:bg-red-50"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open Admin Login in New Tab</span>
                      </a>
                    )}
                  </div>
                )}
                {authInfo && (
                  <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800">
                    {authInfo}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={submittingAuth}
                  className="w-full h-11 rounded-lg bg-[#d01d21] hover:bg-[#b2171b] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-60"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{submittingAuth ? 'Please wait...' : 'Sign in with Google'}</span>
                </button>

                <div className="relative flex items-center py-0.5">
                  <div className="flex-grow border-t border-gray-200" />
                  <span className="px-3 text-[11px] font-medium text-gray-400 uppercase">
                    OR EMAIL &amp; PASSWORD
                  </span>
                  <div className="flex-grow border-t border-gray-200" />
                </div>

                {mode === 'login' && (
                  <form onSubmit={handleSupabaseEmailLogin} className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Email ID
                      </label>
                      <input
                        type="email"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="Enter your email ID"
                        autoComplete="email"
                        className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:border-[#d01d21]"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-semibold text-gray-700">
                          Password
                        </label>
                        <button
                          type="button"
                          onClick={() => switchMode('forgot')}
                          className="text-[11px] font-semibold text-[#d01d21] hover:underline cursor-pointer"
                        >
                          Forgot Password?
                        </button>
                      </div>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={passwordInput}
                          onChange={(e) => setPasswordInput(e.target.value)}
                          placeholder="••••••••"
                          autoComplete="current-password"
                          className="w-full h-10 rounded-md border border-gray-300 pl-3 pr-10 text-sm focus:outline-none focus:border-[#d01d21]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      <button
                        type="submit"
                        disabled={submittingAuth}
                        className="h-10 rounded-md bg-gray-900 hover:bg-black text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-60"
                      >
                        <LogIn className="w-4 h-4" />
                        <span>{submittingAuth ? 'Logging in...' : 'Login'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleSelectSignInOption}
                        className="h-10 rounded-md border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <UserPlus className="w-4 h-4" />
                        <span>Sign In</span>
                      </button>
                    </div>
                  </form>
                )}

                {mode === 'signin' && (
                  <form onSubmit={handleSignInCreateUser} className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        User ID (Email)
                      </label>
                      <input
                        type="email"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="Enter user email ID"
                        autoComplete="email"
                        className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:border-[#d01d21]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={passwordInput}
                          onChange={(e) => setPasswordInput(e.target.value)}
                          placeholder="Create password (min 6 chars)"
                          autoComplete="new-password"
                          className="w-full h-10 rounded-md border border-gray-300 pl-3 pr-10 text-sm focus:outline-none focus:border-[#d01d21]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-semibold text-gray-700">
                          Verification Code
                        </label>
                        <button
                          type="button"
                          disabled={sendingCode}
                          onClick={() => void sendCodeToAdministratorEmail(true)}
                          className="text-[11px] font-semibold text-[#d01d21] hover:underline cursor-pointer disabled:opacity-50"
                        >
                          {sendingCode ? 'Sending...' : 'Resend Code'}
                        </button>
                      </div>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="Enter verification code"
                        className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm tracking-widest focus:outline-none focus:border-[#d01d21]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => switchMode('login')}
                        className="h-10 rounded-md border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <LogIn className="w-4 h-4" />
                        <span>Login</span>
                      </button>
                      <button
                        type="submit"
                        disabled={submittingAuth || sendingCode}
                        className="h-10 rounded-md bg-[#d01d21] hover:bg-[#b2171b] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-60"
                      >
                        <UserPlus className="w-4 h-4" />
                        <span>{submittingAuth ? 'Creating...' : 'Sign In'}</span>
                      </button>
                    </div>
                  </form>
                )}

                {mode === 'forgot' && (
                  <form
                    onSubmit={
                      otpSent ? handleCompleteRecoveryWithCode : handleSendPasswordResetCode
                    }
                    className="space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                        <KeyRound className="w-4 h-4 text-[#d01d21]" />
                        <span>Reset Password</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => switchMode('login')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 hover:text-gray-900 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back</span>
                      </button>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Registered Email ID
                      </label>
                      <input
                        type="email"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="Enter your email ID"
                        disabled={otpSent}
                        className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:border-[#d01d21] disabled:bg-gray-50"
                      />
                    </div>
                    {otpSent && (
                      <>
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Verification Code
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value)}
                            placeholder="Enter verification code"
                            className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm tracking-widest focus:outline-none focus:border-[#d01d21]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            New Password
                          </label>
                          <input
                            type="password"
                            value={newPasswordInput}
                            onChange={(e) => setNewPasswordInput(e.target.value)}
                            placeholder="Minimum 6 characters"
                            className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:border-[#d01d21]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Confirm New Password
                          </label>
                          <input
                            type="password"
                            value={confirmPasswordInput}
                            onChange={(e) => setConfirmPasswordInput(e.target.value)}
                            placeholder="Re-enter new password"
                            className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:border-[#d01d21]"
                          />
                        </div>
                      </>
                    )}
                    <button
                      type="submit"
                      disabled={submittingAuth}
                      className="w-full h-10 rounded-md bg-[#d01d21] hover:bg-[#b2171b] text-white text-sm font-semibold cursor-pointer transition-colors disabled:opacity-60"
                    >
                      {submittingAuth
                        ? 'Processing...'
                        : otpSent
                          ? 'Verify Code & Reset Password'
                          : 'Send Reset Code'}
                    </button>
                  </form>
                )}

              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#1e1e22] text-gray-200">
      <div className="p-4 border-b border-white/10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/assets/aistudio/image_a21efa81.png"
            alt={UNIVERSITY_INFO.name}
            className="h-9 w-auto bg-white rounded px-1.5 py-1 object-contain shrink-0"
          />
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">{UNIVERSITY_INFO.name}</p>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider">Blog &amp; Lead CMS</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1 text-gray-400 hover:text-white"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = currentSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onNavigateSection(item.id, item.id === 'blog-editor' ? null : undefined);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[#d01d21] text-white shadow-sm'
                  : 'text-gray-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-1.5">
        <div className="px-3 py-2 rounded-lg bg-white/5 mb-2">
          <p className="text-[11px] text-gray-400">Owner signed in</p>
          <p className="text-xs font-semibold text-white truncate">{currentUserEmail}</p>
        </div>

        <button
          type="button"
          onClick={onExitAdmin}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-xs font-medium text-gray-300 hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <ExternalLink className="w-4 h-4 shrink-0" />
          <span>View Website</span>
        </button>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-xs font-medium text-red-300 hover:bg-red-500/20 hover:text-red-200 cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f4f6f9] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 fixed inset-y-0 left-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/50 flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="w-64 h-full" onClick={(e) => e.stopPropagation()}>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-white border-b border-gray-200 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-md text-gray-700 hover:bg-gray-100 cursor-pointer"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg sm:text-[20px] font-bold text-[#111827] tracking-tight truncate">
              {headerTitle || NAV_ITEMS.find((n) => n.id === currentSection)?.label || 'Admin CMS'}
            </h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {(hasFirebaseAuth || supabaseCmsReady === true) && (
              <button
                type="button"
                onClick={() => {
                  setCloudSyncError('');
                  setSyncModalOpen(true);
                }}
                title="Permanent Cloud Sync Active"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Cloud Synced</span>
              </button>
            )}

            {hasSupabaseAuth && !hasFirebaseAuth && supabaseCmsReady === false && (
              <button
                type="button"
                onClick={() => {
                  setCloudSyncError('');
                  setSyncModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                <Database className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <span>Cloud Sync Setup</span>
              </button>
            )}

            <button
              type="button"
              onClick={onExitAdmin}
              className="px-3.5 py-2 rounded-lg border border-gray-200 bg-white text-xs sm:text-[13px] font-semibold text-gray-800 hover:bg-gray-50 cursor-pointer inline-flex items-center gap-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors whitespace-nowrap shrink-0"
            >
              <Eye className="w-4 h-4 text-gray-800 shrink-0" />
              <span className="hidden sm:inline">View Site</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('blog-editor', null)}
              className="px-3.5 sm:px-4 py-2 rounded-lg bg-[#dc2626] hover:bg-[#b91c1c] text-white text-xs sm:text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[2.5] shrink-0" />
              <span>New Blog</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:px-7 lg:py-6 max-w-[1440px] w-full mx-auto space-y-5">
          {cloudSyncNotice && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm text-emerald-900 font-medium flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{cloudSyncNotice}</span>
              </div>
              <button
                type="button"
                onClick={() => setCloudSyncNotice('')}
                className="text-emerald-700 hover:text-emerald-950 font-bold cursor-pointer"
              >
                ×
              </button>
            </div>
          )}

          {children}
        </main>
      </div>

      {/* Clean Cloud Sync Setup / Status Modal */}
      {syncModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setSyncModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-gray-200 shadow-2xl max-w-xl w-full p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-gray-100 pb-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Database className="w-4 h-4 text-[#d01d21]" />
                  <span>Permanent Cloud Storage &amp; Sync</span>
                </h2>
                <p className="text-xs text-gray-600 mt-0.5">
                  Keep all blog posts, images, categories, and SEO settings saved permanently across server restarts.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSyncModalOpen(false)}
                className="p-1 rounded-md text-gray-500 hover:text-gray-900 hover:bg-gray-100 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {cloudSyncError && (
              <div
                className={`rounded-lg p-3 text-xs font-medium space-y-2 border ${
                  supabaseCmsReady === true && unauthorizedHost
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-red-50 border-red-200 text-[#b91c1c]'
                }`}
              >
                <p>{cloudSyncError}</p>
                {unauthorizedHost && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => void copyHelperText(unauthorizedHost, 'domain')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-white border border-gray-300 text-gray-800 font-semibold hover:bg-gray-50 cursor-pointer"
                    >
                      {copiedItem === 'domain' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {copiedItem === 'domain' ? 'Copied!' : `Copy "${unauthorizedHost}"`}
                      </span>
                    </button>
                    <a
                      href={FIREBASE_AUTH_SETTINGS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-white border border-gray-300 text-gray-800 font-semibold hover:bg-gray-50"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Add in Firebase Authorized Domains</span>
                    </a>
                    <a
                      href={PREAUTHORIZED_ADMIN_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-white border border-gray-300 text-gray-800 font-semibold hover:bg-gray-50"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open Pre-Authorized Admin URL</span>
                    </a>
                  </div>
                )}
              </div>
            )}

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-3 text-xs text-gray-800">
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold text-gray-900 text-sm">
                  Cloud Server Sync (Works on {currentHostname})
                </p>
                {supabaseCmsReady === true && (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold text-[11px]">
                    {getCloudBackendMode() === 'supabase-postgres'
                      ? 'Active · Postgres'
                      : 'Active · Cloud Storage'}
                  </span>
                )}
              </div>
              <p className="text-gray-700 leading-relaxed">
                Automatically saves all blog posts, uploaded images, categories, authors, and SEO settings permanently to Supabase Cloud using your Email &amp; Password login.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="button"
                  disabled={checkingSupabase}
                  onClick={() => void handleCloudServerSync()}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shadow-sm"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${checkingSupabase ? 'animate-spin' : ''}`} />
                  <span>{checkingSupabase ? 'Syncing with Cloud...' : 'Sync Now with Cloud'}</span>
                </button>
              </div>

              {getPostgresTablesReady() !== true && (
                <details className="pt-2 border-t border-emerald-200/70">
                  <summary className="cursor-pointer font-semibold text-gray-700 hover:text-gray-900 select-none">
                    Optional: Enable Supabase SQL Tables (for direct database queries)
                  </summary>
                  <div className="mt-2.5 space-y-2 text-gray-700">
                    <ol className="list-decimal list-inside space-y-1">
                      <li>Click <strong>Copy CMS SQL</strong> below.</li>
                      <li>Open <strong>Supabase SQL Editor</strong>, paste, and click <strong>Run</strong>.</li>
                      <li>Return here and click <strong>Sync Now with Cloud</strong>.</li>
                    </ol>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => void copyHelperText(SUPABASE_CMS_SQL, 'sql')}
                        className="px-3 py-1.5 rounded-md bg-gray-900 hover:bg-black text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedItem === 'sql' ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedItem === 'sql' ? 'CMS SQL Copied!' : 'Copy CMS SQL'}</span>
                      </button>
                      <a
                        href={SUPABASE_SQL_EDITOR_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-md border border-gray-300 bg-white hover:bg-gray-50 text-gray-900 font-semibold inline-flex items-center gap-1.5"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open Supabase SQL Editor</span>
                      </a>
                    </div>
                  </div>
                </details>
              )}
            </div>

            <div className="rounded-xl border border-gray-200 p-4 space-y-2.5 text-xs text-gray-800">
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold text-gray-900">
                  Optional: Google Cloud Firestore Backup
                </p>
                {hasFirebaseAuth && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold text-[11px]">
                    Connected
                  </span>
                )}
              </div>
              <p className="text-gray-600">
                Additionally mirror articles to Cloud Firestore using Google Sign-In.
                {isCustomHostedDomain && !hasFirebaseAuth && (
                  <span className="block mt-1 text-[11px] text-gray-500">
                    Requires adding &ldquo;{currentHostname}&rdquo; in Firebase Authorized Domains (optional when Cloud Server Sync above is Active).
                  </span>
                )}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="button"
                  disabled={submittingAuth}
                  onClick={handleGoogleSignIn}
                  className="px-3.5 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-gray-900 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Cloud className="w-4 h-4 text-[#d01d21]" />
                  <span>
                    {submittingAuth
                      ? 'Connecting...'
                      : hasFirebaseAuth
                        ? 'Re-sync Google Cloud'
                        : 'Link Google Account (Optional)'}
                  </span>
                </button>
                {googlePopupBlocked && (
                  <button
                    type="button"
                    onClick={handleGoogleRedirectSignIn}
                    className="px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-800 text-xs font-semibold hover:bg-gray-50 cursor-pointer"
                  >
                    Try Redirect Sign-In
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
