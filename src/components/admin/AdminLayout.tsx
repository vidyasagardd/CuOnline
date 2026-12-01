import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  ExternalLink,
  Eye,
  EyeOff,
  FolderOpen,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogIn,
  LogOut,
  Mail,
  Menu,
  PenSquare,
  Plus,
  Send,
  Settings,
  ShieldCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider, isPrimaryAdminEmail } from '../../firebase';
import { supabase } from '../../lib/supabase';
import { UNIVERSITY_INFO } from '../../data/cuolData';
import type { AdminRouteSection } from '../../types/cms';

type AuthPanelMode = 'login' | 'signin' | 'forgot';

const OWNER_DISPLAY_EMAIL = 'vidyasagar.chaurasiya38@gmail.com';
const OWNER_ALT_EMAIL = 'vidyasagarchaurasiya38@gmail.com';

const FIRESTORE_CMS_SECTIONS: AdminRouteSection[] = [
  'blogs',
  'blog-editor',
  'categories',
  'authors',
  'media',
  'settings',
];

function getAlternateOwnerVariant(email: string): string | null {
  const clean = email.trim().toLowerCase();
  if (clean === OWNER_DISPLAY_EMAIL) return OWNER_ALT_EMAIL;
  if (clean === OWNER_ALT_EMAIL) return OWNER_DISPLAY_EMAIL;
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
  const [mode, setMode] = useState<AuthPanelMode>('signin');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Sign-In permission link / OTP / Recovery state
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerifyType, setOtpVerifyType] = useState<'signup' | 'email'>('signup');
  const [otpCode, setOtpCode] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');

  const [authError, setAuthError] = useState('');
  const [googlePopupBlocked, setGooglePopupBlocked] = useState(false);
  const [authInfo, setAuthInfo] = useState('');
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const switchMode = (nextMode: AuthPanelMode) => {
    setMode(nextMode);
    setAuthError('');
    setGooglePopupBlocked(false);
    setAuthInfo('');
    setOtpSent(false);
    setOtpCode('');
    setNewPasswordInput('');
    setConfirmPasswordInput('');
  };

  const getSetupRedirectUrl = () => {
    if (typeof window === 'undefined') return undefined;
    return `${window.location.origin}/admin/login?setup=owner`;
  };

  const getRecoveryRedirectUrl = () => {
    if (typeof window === 'undefined') return undefined;
    return `${window.location.origin}/admin/login`;
  };

  const assertOwnerEmail = (rawEmail: string): string | null => {
    const clean = rawEmail.trim().toLowerCase();
    if (!clean) {
      setAuthError('Please enter your owner email address.');
      return null;
    }
    if (!isPrimaryAdminEmail(clean)) {
      setAuthError(
        `Access denied: Only the authorized owner account (${OWNER_DISPLAY_EMAIL}) is permitted.`
      );
      return null;
    }
    return clean;
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setGooglePopupBlocked(false);
    setAuthInfo('');
    setSubmittingAuth(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      if (code === 'auth/unauthorized-domain' || msg.includes('auth/unauthorized-domain')) {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        setAuthError(
          `Domain "${host}" is not authorized in Firebase Authentication. Add "${host}" under Firebase Console -> Authentication -> Settings -> Authorized domains.`
        );
      } else if (code === 'auth/popup-closed-by-user' || msg.includes('popup-closed-by-user')) {
        setAuthError('Google Sign-In popup was closed before completing sign-in.');
      } else {
        setGooglePopupBlocked(true);
        setAuthError(
          `Browser or preview frame blocked the Google popup (${code || 'popup-blocked'}). Open Admin Login in a full browser tab below, or use Owner Email Sign In & Login.`
        );
      }
    } finally {
      setSubmittingAuth(false);
    }
  };

  // Step 1: Sign In with Email ID & Password -> sends permission & ID/Password link to vidyasagar.chaurasiya38@gmail.com
  const handleEmailSignInStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setGooglePopupBlocked(false);
    setAuthInfo('');

    const ownerEmail = assertOwnerEmail(emailInput);
    if (!ownerEmail) return;
    if (passwordInput.length < 6) {
      setAuthError('Please enter a password of at least 6 characters.');
      return;
    }

    setSubmittingAuth(true);
    try {
      // First attempt signUp directly to OWNER_DISPLAY_EMAIL so permission/confirmation link goes to vidyasagar.chaurasiya38@gmail.com
      const { data, error } = await supabase.auth.signUp({
        email: OWNER_DISPLAY_EMAIL,
        password: passwordInput,
        options: {
          emailRedirectTo: getSetupRedirectUrl(),
        },
      });

      const alreadyExists =
        Boolean(error && /already registered/i.test(error.message)) ||
        Boolean(data.user && (!data.user.identities || data.user.identities.length === 0));

      if (alreadyExists) {
        // User already exists in Supabase Auth -> send direct permission & password-setup magic link to OWNER_DISPLAY_EMAIL
        const otpRes = await supabase.auth.signInWithOtp({
          email: OWNER_DISPLAY_EMAIL,
          options: {
            shouldCreateUser: true,
            emailRedirectTo: getSetupRedirectUrl(),
          },
        });
        if (otpRes.error) {
          if (/security purposes|rate limit|after \d+ seconds/i.test(otpRes.error.message)) {
            setOtpVerifyType('email');
            setOtpSent(true);
            setAuthInfo(
              `A permission & setup link was already sent to ${OWNER_DISPLAY_EMAIL}. Check your Gmail inbox (or wait ~60 seconds to resend) and enter the verification code below.`
            );
            return;
          }
          setAuthError(otpRes.error.message || 'Unable to send permission email right now.');
          return;
        }
        setOtpVerifyType('email');
        setOtpSent(true);
        setNewPasswordInput(passwordInput);
        setConfirmPasswordInput(passwordInput);
        setAuthInfo(
          `Permission & ID/Password link sent to ${OWNER_DISPLAY_EMAIL}. Click the link in your email to approve and create your ID & Password (or enter the verification code from your email below).`
        );
        return;
      }

      if (error) {
        if (/security purposes|rate limit|after \d+ seconds/i.test(error.message)) {
          setOtpVerifyType('signup');
          setOtpSent(true);
          setAuthInfo(
            `A permission email was recently sent to ${OWNER_DISPLAY_EMAIL}. Check your Gmail inbox or wait ~60 seconds before requesting again.`
          );
          return;
        }
        setAuthError(error.message || 'Sign-in request failed.');
        return;
      }

      if (data.session) {
        setAuthInfo('Owner ID & Password created and verified! Opening CMS Blog Panel...');
        return;
      }

      setOtpVerifyType('signup');
      setOtpSent(true);
      setNewPasswordInput(passwordInput);
      setConfirmPasswordInput(passwordInput);
      setAuthInfo(
        `Permission & ID/Password link sent to ${OWNER_DISPLAY_EMAIL}. Click the link in your Gmail inbox to approve and create your ID & Password (or enter the verification code below).`
      );
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to send permission email.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  // Optional inline code verification from Step 1 email
  const handleVerifySignInCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthInfo('');

    const token = otpCode.trim();
    if (token.length < 6) {
      setAuthError('Please enter the verification code from your email.');
      return;
    }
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
      let verifyResult = await supabase.auth.verifyOtp({
        email: OWNER_DISPLAY_EMAIL,
        token,
        type: otpVerifyType,
      });

      if (verifyResult.error && otpVerifyType === 'signup') {
        verifyResult = await supabase.auth.verifyOtp({
          email: OWNER_DISPLAY_EMAIL,
          token,
          type: 'email',
        });
      }

      if (verifyResult.error) {
        setAuthError(verifyResult.error.message || 'Invalid or expired verification code.');
        return;
      }

      if (verifyResult.data.user && !isPrimaryAdminEmail(verifyResult.data.user.email)) {
        await supabase.auth.signOut();
        setAuthError('Access denied.');
        return;
      }

      const { error: updateErr } = await supabase.auth.updateUser({
        password: newPasswordInput,
      });
      if (updateErr) {
        setAuthError(updateErr.message || 'Verified, but failed to save password.');
        return;
      }

      // Sign out once so owner explicitly tests & logs into CMS with their newly created ID & Password
      await supabase.auth.signOut();
      onClearPasswordRecovery();
      switchMode('login');
      setEmailInput(OWNER_DISPLAY_EMAIL);
      setPasswordInput('');
      setAuthInfo(
        `ID & Password created for ${OWNER_DISPLAY_EMAIL}! Now click "Login to CMS Blog Panel" below using your ID & Password.`
      );
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  // Step 2: Login to CMS Blog Panel using the Email ID & Password created from the permission link
  const handleSupabaseEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setGooglePopupBlocked(false);
    setAuthInfo('');
    const ownerEmail = assertOwnerEmail(emailInput);
    if (!ownerEmail) return;
    if (!passwordInput) {
      setAuthError('Please enter your password.');
      return;
    }

    setSubmittingAuth(true);
    try {
      let result = await supabase.auth.signInWithPassword({
        email: ownerEmail,
        password: passwordInput,
      });

      // Handle Gmail dot-variant transparently (vidyasagar.chaurasiya38 vs vidyasagarchaurasiya38)
      if (result.error && /invalid login credentials/i.test(result.error.message)) {
        const altEmail = getAlternateOwnerVariant(ownerEmail);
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
        const msg = result.error.message || 'Login failed.';
        if (/invalid login credentials/i.test(msg)) {
          setAuthError(
            `Invalid password, or you haven't completed Step 1 Sign In yet. Switch to "Sign In (Step 1)" to send the permission & ID creation link to ${OWNER_DISPLAY_EMAIL}.`
          );
        } else if (/email not confirmed/i.test(msg)) {
          setAuthError(
            `Your email is not confirmed yet. Click the permission link sent to ${OWNER_DISPLAY_EMAIL} or use "Sign In (Step 1)" to resend.`
          );
        } else {
          setAuthError(msg);
        }
        return;
      }

      if (result.data.user && !isPrimaryAdminEmail(result.data.user.email)) {
        await supabase.auth.signOut();
        setAuthError('Unauthorized account signed out.');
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
    const ownerEmail = assertOwnerEmail(emailInput || OWNER_DISPLAY_EMAIL);
    if (!ownerEmail) return;

    setSubmittingAuth(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(OWNER_DISPLAY_EMAIL, {
        redirectTo: getRecoveryRedirectUrl(),
      });
      if (error) {
        setAuthError(error.message || 'Unable to send password reset email.');
        return;
      }
      setOtpSent(true);
      setAuthInfo(
        `Password reset code & link sent strictly to ${OWNER_DISPLAY_EMAIL}. Enter the verification code and new password below (or click the link in your email).`
      );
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
        email: OWNER_DISPLAY_EMAIL,
        token,
        type: 'recovery',
      });
      if (verifyErr) {
        setAuthError(verifyErr.message || 'Invalid or expired recovery code.');
        return;
      }
      if (verifyData.user && !isPrimaryAdminEmail(verifyData.user.email)) {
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
      setAuthInfo('Password updated! Opening CMS Blog Panel...');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Password reset failed.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleSaveIdAndPasswordFromLink = async (goToLoginAfter: boolean) => {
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
      const { error } = await supabase.auth.updateUser({
        password: newPasswordInput,
      });
      if (error) {
        setAuthError(error.message || 'Unable to save password.');
        return;
      }

      const savedEmail = currentUserEmail || OWNER_DISPLAY_EMAIL;
      setNewPasswordInput('');
      setConfirmPasswordInput('');

      if (goToLoginAfter) {
        await supabase.auth.signOut();
        onClearPasswordRecovery();
        switchMode('login');
        setEmailInput(savedEmail);
        setPasswordInput('');
        setAuthInfo(
          `Owner ID (${savedEmail}) & Password created successfully! Enter your password below to Login to your CMS Blog Panel.`
        );
      } else {
        onClearPasswordRecovery();
        setAuthInfo('Owner ID & Password saved! Entering CMS Blog Panel...');
      }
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

  // Shown when owner clicks the Permission / ID & Password Setup link from vidyasagar.chaurasiya38@gmail.com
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
                  Create Owner ID &amp; Password
                </p>
                <p className="text-xs text-gray-300 truncate">{currentUserEmail}</p>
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
              void handleSaveIdAndPasswordFromLink(true);
            }}
            className="p-6 space-y-4"
          >
            {authError && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-[#d01d21]">
                {authError}
              </div>
            )}
            {authInfo && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800">
                {authInfo}
              </div>
            )}
            <p className="text-xs text-gray-600 leading-relaxed">
              Permission approved via email! Create your Admin ID &amp; Password below, then log into
              your CMS Blog Panel.
            </p>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Owner Login ID (Email)
              </label>
              <input
                type="email"
                readOnly
                value={currentUserEmail || OWNER_DISPLAY_EMAIL}
                className="w-full h-10 rounded-md border border-gray-200 bg-gray-50 px-3 text-sm text-gray-700 font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Create Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full h-10 rounded-md border border-gray-300 pl-3 pr-10 text-sm focus:outline-none focus:border-[#d01d21]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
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
              {submittingAuth ? 'Saving...' : 'Create ID & Password -> Go to Login'}
            </button>
            <button
              type="button"
              disabled={submittingAuth}
              onClick={() => void handleSaveIdAndPasswordFromLink(false)}
              className="w-full h-9 rounded-md border border-gray-300 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 cursor-pointer transition-colors disabled:opacity-60"
            >
              Save &amp; Enter CMS Directly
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

          <div className="p-6 space-y-5">
            {currentUserEmail && !isAdmin ? (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-3">
                <p className="text-sm font-semibold text-amber-900">Owner Access Only</p>
                <p className="text-xs text-amber-800 leading-relaxed">
                  Signed in as <span className="font-semibold">{currentUserEmail}</span>, which is
                  not an authorized owner account. Only{' '}
                  <span className="font-semibold">{OWNER_DISPLAY_EMAIL}</span> can access this
                  Admin Portal.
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
                <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex items-center gap-2 text-[11px] text-slate-700">
                  <Lock className="w-3.5 h-3.5 text-[#d01d21] shrink-0" />
                  <span>
                    Owner-only CMS (<strong className="font-semibold">{OWNER_DISPLAY_EMAIL}</strong>).
                    Step 1 Sign In sends approval link to owner email; Step 2 Login opens CMS.
                  </span>
                </div>

                {authError && (
                  <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-[#d01d21] space-y-2">
                    <p>{authError}</p>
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
                  <span>
                    {submittingAuth ? 'Please wait...' : 'Sign in with Google (Full CMS)'}
                  </span>
                </button>

                <div className="relative flex items-center py-0.5">
                  <div className="flex-grow border-t border-gray-200" />
                  <span className="px-3 text-[11px] font-medium text-gray-400 uppercase">
                    Email Sign In &amp; Login
                  </span>
                  <div className="flex-grow border-t border-gray-200" />
                </div>

                {/* Clear 2-Tab Switcher: Step 1 Sign In vs Step 2 Login */}
                {mode !== 'forgot' && (
                  <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-gray-100 border border-gray-200">
                    <button
                      type="button"
                      onClick={() => switchMode('signin')}
                      className={`h-9 rounded-md text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                        mode === 'signin'
                          ? 'bg-[#d01d21] text-white shadow-sm'
                          : 'text-gray-700 hover:text-gray-900'
                      }`}
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Sign In (Step 1)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className={`h-9 rounded-md text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                        mode === 'login'
                          ? 'bg-gray-900 text-white shadow-sm'
                          : 'text-gray-700 hover:text-gray-900'
                      }`}
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>Login (Step 2)</span>
                    </button>
                  </div>
                )}

                {mode === 'signin' && (
                  <div className="space-y-3">
                    {!otpSent ? (
                      <form onSubmit={handleEmailSignInStep1} className="space-y-3">
                        <p className="text-[11px] text-gray-600 leading-relaxed">
                          Enter your Email ID &amp; Password to sign in. A permission &amp; ID/Password
                          creation link will be sent directly to{' '}
                          <strong className="text-gray-900">{OWNER_DISPLAY_EMAIL}</strong>.
                        </p>
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Email ID
                          </label>
                          <input
                            type="email"
                            value={emailInput}
                            onChange={(e) => setEmailInput(e.target.value)}
                            placeholder={OWNER_DISPLAY_EMAIL}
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
                        <button
                          type="submit"
                          disabled={submittingAuth}
                          className="w-full h-10 rounded-md bg-[#d01d21] hover:bg-[#b2171b] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-60"
                        >
                          <Send className="w-4 h-4 shrink-0" />
                          <span>
                            {submittingAuth
                              ? 'Sending Permission Link...'
                              : 'Sign In & Send Link to Owner Email'}
                          </span>
                        </button>
                      </form>
                    ) : (
                      <form onSubmit={handleVerifySignInCode} className="space-y-3">
                        <p className="text-xs text-gray-600 leading-relaxed">
                          Click the link sent to <strong>{OWNER_DISPLAY_EMAIL}</strong> to approve &amp;
                          create your ID/Password, OR enter the verification code from that email below:
                        </p>
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Email Verification Code
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value)}
                            placeholder="Enter code from Gmail"
                            className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm tracking-widest focus:outline-none focus:border-[#d01d21]"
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
                          {submittingAuth ? 'Verifying...' : 'Approve & Create ID -> Go to Login'}
                        </button>
                        <div className="flex items-center justify-between text-xs pt-1">
                          <button
                            type="button"
                            onClick={() => setOtpSent(false)}
                            className="font-semibold text-gray-600 hover:text-gray-900 cursor-pointer"
                          >
                            Back / Resend
                          </button>
                          <button
                            type="button"
                            onClick={() => switchMode('login')}
                            className="font-semibold text-[#d01d21] hover:underline cursor-pointer"
                          >
                            Already verified? Login -&gt;
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}

                {mode === 'login' && (
                  <form onSubmit={handleSupabaseEmailLogin} className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Owner Email (ID)
                      </label>
                      <input
                        type="email"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder={OWNER_DISPLAY_EMAIL}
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

                    <button
                      type="submit"
                      disabled={submittingAuth}
                      className="w-full h-10 rounded-md bg-gray-900 hover:bg-black text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-60"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>{submittingAuth ? 'Logging in...' : 'Login to CMS Blog Panel'}</span>
                    </button>

                    <p className="text-[11px] text-center text-gray-500">
                      First time? Complete{' '}
                      <button
                        type="button"
                        onClick={() => switchMode('signin')}
                        className="font-semibold text-[#d01d21] hover:underline cursor-pointer"
                      >
                        Step 1: Sign In
                      </button>{' '}
                      first to create your ID &amp; Password via email link.
                    </p>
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
                        <span>Forgot Password (Owner Only)</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => switchMode('login')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 hover:text-gray-900 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back to Login</span>
                      </button>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      Reset code &amp; link is sent exclusively to{' '}
                      <span className="font-semibold">{OWNER_DISPLAY_EMAIL}</span>.
                    </p>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Owner Email
                      </label>
                      <input
                        type="email"
                        value={emailInput || OWNER_DISPLAY_EMAIL}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder={OWNER_DISPLAY_EMAIL}
                        disabled={otpSent}
                        className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:border-[#d01d21] disabled:bg-gray-50"
                      />
                    </div>
                    {otpSent && (
                      <>
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Reset Verification Code (from Email)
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
                          : 'Send Reset Code to Owner Email'}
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

  const needsGoogleForSection =
    hasSupabaseAuth && !hasFirebaseAuth && FIRESTORE_CMS_SECTIONS.includes(currentSection);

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

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onExitAdmin}
              className="px-3.5 py-2 rounded-lg border border-gray-200 bg-white text-xs sm:text-[13px] font-semibold text-gray-800 hover:bg-gray-50 cursor-pointer inline-flex items-center gap-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors"
            >
              <Eye className="w-4 h-4 text-gray-800 shrink-0" />
              <span>View Site</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('blog-editor', null)}
              className="px-4 py-2 rounded-lg bg-[#dc2626] hover:bg-[#b91c1c] text-white text-xs sm:text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4 stroke-[2.5] shrink-0" />
              <span>New Blog</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:px-7 lg:py-6 max-w-[1440px] w-full mx-auto space-y-5">
          {needsGoogleForSection && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 text-xs sm:text-sm text-amber-950">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  Blog publishing &amp; CMS writes use Firestore security rules. Connect your owner
                  Google session once to create, edit, or delete blog posts (Supabase Leads are
                  already active).
                </span>
              </div>
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={submittingAuth}
                className="px-3.5 py-2 rounded-lg bg-[#d01d21] hover:bg-[#b2171b] text-white text-xs font-bold cursor-pointer shrink-0 disabled:opacity-60"
              >
                {submittingAuth ? 'Connecting...' : 'Connect Google Session'}
              </button>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
};
