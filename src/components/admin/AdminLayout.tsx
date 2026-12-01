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
  LogOut,
  Mail,
  Menu,
  PenSquare,
  Plus,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider, isPrimaryAdminEmail } from '../../firebase';
import { supabase } from '../../lib/supabase';
import { UNIVERSITY_INFO } from '../../data/cuolData';
import type { AdminRouteSection } from '../../types/cms';

type AuthPanelMode = 'signin' | 'activate' | 'otp' | 'forgot';

const OWNER_DISPLAY_EMAIL = 'vidyasagarchaurasiya38@gmail.com';
const FIRESTORE_CMS_SECTIONS: AdminRouteSection[] = [
  'blogs',
  'blog-editor',
  'categories',
  'authors',
  'media',
  'settings',
];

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

  // OTP / Activation / Recovery state
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');

  const [authError, setAuthError] = useState('');
  const [authInfo, setAuthInfo] = useState('');
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const resetMessagesAndOtp = (nextMode: AuthPanelMode) => {
    setMode(nextMode);
    setAuthError('');
    setAuthInfo('');
    setOtpSent(false);
    setOtpCode('');
    setNewPasswordInput('');
    setConfirmPasswordInput('');
  };

  const getLoginRedirectUrl = () => {
    if (typeof window === 'undefined') return undefined;
    return `${window.location.origin}/admin/login`;
  };

  const assertOwnerEmail = (rawEmail: string): string | null => {
    const clean = rawEmail.trim().toLowerCase();
    if (!clean) {
      setAuthError('Please enter your authorized owner email address.');
      return null;
    }
    if (!isPrimaryAdminEmail(clean)) {
      setAuthError(
        `Access denied: Only the authorized owner account (${OWNER_DISPLAY_EMAIL}) is permitted to access Admin CMS or reset credentials.`
      );
      return null;
    }
    return clean;
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthInfo('');
    setSubmittingAuth(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      if (msg.includes('auth/unauthorized-domain')) {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        setAuthError(
          `Domain "${host}" is not authorized in Firebase Authentication. Add "${host}" under Firebase Console -> Authentication -> Settings -> Authorized domains.`
        );
      } else if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Google sign-in failed. Please allow popups and try again.');
      }
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleSupabaseEmailPasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthInfo('');
    const ownerEmail = assertOwnerEmail(emailInput);
    if (!ownerEmail) return;
    if (!passwordInput) {
      setAuthError('Please enter your password.');
      return;
    }

    setSubmittingAuth(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: ownerEmail,
        password: passwordInput,
      });
      if (error) {
        const msg = error.message || 'Login failed.';
        if (/invalid login credentials/i.test(msg)) {
          setAuthError(
            'Invalid password, or this owner email has not been activated in Supabase Auth yet. Click "First-time Email Setup" below to register & verify your email code, or click "Forgot Password?" to reset via email code.'
          );
        } else if (/email not confirmed/i.test(msg)) {
          setAuthError(
            'Email is not confirmed yet. Check your inbox for the verification link/code, or use "Login with Email Code" below.'
          );
        } else {
          setAuthError(msg);
        }
        return;
      }

      if (data.user && !isPrimaryAdminEmail(data.user.email)) {
        await supabase.auth.signOut();
        setAuthError('Unauthorized account signed out.');
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in right now.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleOwnerAccountActivation = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthInfo('');
    const ownerEmail = assertOwnerEmail(emailInput);
    if (!ownerEmail) return;

    if (!otpSent) {
      if (passwordInput.length < 6) {
        setAuthError('Please choose a password of at least 6 characters.');
        return;
      }
      setSubmittingAuth(true);
      try {
        const { data, error } = await supabase.auth.signUp({
          email: ownerEmail,
          password: passwordInput,
          options: {
            emailRedirectTo: getLoginRedirectUrl(),
          },
        });
        if (error) {
          if (/already registered/i.test(error.message)) {
            setAuthError(
              'This owner email is already registered. Use "Sign In with Email" or "Forgot Password?" to set a new password.'
            );
          } else {
            setAuthError(error.message);
          }
          return;
        }
        if (data.session) {
          setAuthInfo('Owner account activated and signed in.');
          return;
        }
        setOtpSent(true);
        setAuthInfo(
          `Verification code / confirmation link sent to ${ownerEmail}. Enter the verification code from your email below (or click the link in your inbox).`
        );
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Activation failed.');
      } finally {
        setSubmittingAuth(false);
      }
      return;
    }

    const token = otpCode.trim();
    if (token.length < 6) {
      setAuthError('Please enter the verification code from your email.');
      return;
    }
    setSubmittingAuth(true);
    try {
      const { error } = await supabase.auth.verifyOtp({
        email: ownerEmail,
        token,
        type: 'signup',
      });
      if (error) {
        setAuthError(error.message || 'Invalid or expired verification code.');
        return;
      }
      setAuthInfo('Owner account verified and signed in.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleOwnerEmailOtpLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthInfo('');
    const ownerEmail = assertOwnerEmail(emailInput);
    if (!ownerEmail) return;

    if (!otpSent) {
      setSubmittingAuth(true);
      try {
        const { error } = await supabase.auth.signInWithOtp({
          email: ownerEmail,
          options: {
            shouldCreateUser: true,
            emailRedirectTo: getLoginRedirectUrl(),
          },
        });
        if (error) {
          setAuthError(error.message || 'Could not send email verification code.');
          return;
        }
        setOtpSent(true);
        setAuthInfo(
          `Verification code sent to ${ownerEmail}. Enter the code from your inbox below.`
        );
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Unable to send login code.');
      } finally {
        setSubmittingAuth(false);
      }
      return;
    }

    const token = otpCode.trim();
    if (token.length < 6) {
      setAuthError('Please enter the verification code sent to your email.');
      return;
    }
    setSubmittingAuth(true);
    try {
      const { error } = await supabase.auth.verifyOtp({
        email: ownerEmail,
        token,
        type: 'email',
      });
      if (error) {
        setAuthError(error.message || 'Invalid or expired email verification code.');
        return;
      }
      setAuthInfo('Verified and signed in.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'OTP verification failed.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleSendPasswordResetCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthInfo('');
    const ownerEmail = assertOwnerEmail(emailInput);
    if (!ownerEmail) return;

    setSubmittingAuth(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(ownerEmail, {
        redirectTo: getLoginRedirectUrl(),
      });
      if (error) {
        setAuthError(error.message || 'Unable to send password reset email.');
        return;
      }
      setOtpSent(true);
      setAuthInfo(
        `Password reset code & recovery link sent strictly to ${ownerEmail}. Enter the code from your email and choose a new password below (or click the link in your email).`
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
    const ownerEmail = assertOwnerEmail(emailInput);
    if (!ownerEmail) return;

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
        email: ownerEmail,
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
      setAuthInfo('Password updated successfully. Signing you into the Admin Portal...');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Password reset failed.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleSetPasswordFromRecoveryLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthInfo('');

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
      const { error } = await supabase.auth.updateUser({
        password: newPasswordInput,
      });
      if (error) {
        setAuthError(error.message || 'Unable to update password.');
        return;
      }
      setNewPasswordInput('');
      setConfirmPasswordInput('');
      onClearPasswordRecovery();
      setAuthInfo('New password saved successfully.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to save new password.');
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

  // Dedicated Set New Password view when owner clicked a Supabase recovery email link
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
                  Reset Owner Password
                </p>
                <p className="text-xs text-gray-300 truncate">{currentUserEmail}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClearPasswordRecovery}
              className="text-xs font-medium text-gray-300 hover:text-white cursor-pointer shrink-0"
            >
              Continue to CMS
            </button>
          </div>

          <form onSubmit={handleSetPasswordFromRecoveryLink} className="p-6 space-y-4">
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
              Recovery link verified for <span className="font-semibold">{currentUserEmail}</span>.
              Enter your new password below.
            </p>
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
            <button
              type="submit"
              disabled={submittingAuth}
              className="w-full h-10 rounded-md bg-[#d01d21] hover:bg-[#b2171b] text-white text-sm font-semibold cursor-pointer transition-colors disabled:opacity-60"
            >
              {submittingAuth ? 'Updating Password...' : 'Save New Password & Enter CMS'}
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
                    Restricted to owner account (
                    <strong className="font-semibold">{OWNER_DISPLAY_EMAIL}</strong>). Public users
                    cannot sign up or log in.
                  </span>
                </div>

                {authError && (
                  <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-[#d01d21] space-y-1.5">
                    <p>{authError}</p>
                  </div>
                )}
                {authInfo && (
                  <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800">
                    {authInfo}
                  </div>
                )}

                {mode === 'signin' && (
                  <>
                    <button
                      type="button"
                      onClick={handleGoogleSignIn}
                      disabled={submittingAuth}
                      className="w-full h-11 rounded-lg bg-[#d01d21] hover:bg-[#b2171b] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-60"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>
                        {submittingAuth ? 'Signing in...' : 'Sign in with Google (Full CMS)'}
                      </span>
                    </button>

                    <div className="relative flex items-center py-1">
                      <div className="flex-grow border-t border-gray-200" />
                      <span className="px-3 text-[11px] font-medium text-gray-400 uppercase">
                        Or Supabase Owner Login
                      </span>
                      <div className="flex-grow border-t border-gray-200" />
                    </div>

                    <form onSubmit={handleSupabaseEmailPasswordLogin} className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Owner Email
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
                            onClick={() => resetMessagesAndOtp('forgot')}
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
                        className="w-full h-10 rounded-md border border-gray-300 bg-gray-900 hover:bg-black text-white text-sm font-semibold cursor-pointer transition-colors disabled:opacity-60"
                      >
                        {submittingAuth ? 'Signing In...' : 'Sign In with Email'}
                      </button>
                    </form>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-gray-100 text-[11px]">
                      <button
                        type="button"
                        onClick={() => resetMessagesAndOtp('activate')}
                        className="font-semibold text-gray-700 hover:text-[#d01d21] cursor-pointer"
                      >
                        First-time Email Setup
                      </button>
                      <button
                        type="button"
                        onClick={() => resetMessagesAndOtp('otp')}
                        className="font-semibold text-[#d01d21] hover:underline cursor-pointer"
                      >
                        Login with Email Code
                      </button>
                    </div>
                  </>
                )}

                {mode === 'activate' && (
                  <form onSubmit={handleOwnerAccountActivation} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-gray-900">
                        First-Time Owner Account Setup
                      </p>
                      <button
                        type="button"
                        onClick={() => resetMessagesAndOtp('signin')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 hover:text-gray-900 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back</span>
                      </button>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      Register your Supabase Auth password strictly for{' '}
                      <span className="font-semibold">{OWNER_DISPLAY_EMAIL}</span> and confirm using
                      the code sent to your inbox.
                    </p>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Owner Email
                      </label>
                      <input
                        type="email"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder={OWNER_DISPLAY_EMAIL}
                        disabled={otpSent}
                        className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:border-[#d01d21] disabled:bg-gray-50"
                      />
                    </div>
                    {!otpSent ? (
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Set Admin Password
                        </label>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={passwordInput}
                          onChange={(e) => setPasswordInput(e.target.value)}
                          placeholder="Choose password (min 6 chars)"
                          className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:border-[#d01d21]"
                        />
                      </div>
                    ) : (
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Email Verification Code
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value)}
                          placeholder="Enter 6-digit code from email"
                          className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm tracking-widest focus:outline-none focus:border-[#d01d21]"
                        />
                      </div>
                    )}
                    <button
                      type="submit"
                      disabled={submittingAuth}
                      className="w-full h-10 rounded-md bg-[#d01d21] hover:bg-[#b2171b] text-white text-sm font-semibold cursor-pointer transition-colors disabled:opacity-60"
                    >
                      {submittingAuth
                        ? 'Processing...'
                        : otpSent
                          ? 'Verify Code & Activate Owner Login'
                          : 'Send Verification Code'}
                    </button>
                  </form>
                )}

                {mode === 'otp' && (
                  <form onSubmit={handleOwnerEmailOtpLogin} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-gray-900">
                        Login with Email Verification Code
                      </p>
                      <button
                        type="button"
                        onClick={() => resetMessagesAndOtp('signin')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 hover:text-gray-900 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back</span>
                      </button>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      We will send a one-time login code strictly to the authorized owner email.
                    </p>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Owner Email
                      </label>
                      <input
                        type="email"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder={OWNER_DISPLAY_EMAIL}
                        disabled={otpSent}
                        className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:border-[#d01d21] disabled:bg-gray-50"
                      />
                    </div>
                    {otpSent && (
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Verification Code
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value)}
                          placeholder="Enter code from email"
                          className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm tracking-widest focus:outline-none focus:border-[#d01d21]"
                        />
                      </div>
                    )}
                    <button
                      type="submit"
                      disabled={submittingAuth}
                      className="w-full h-10 rounded-md bg-[#d01d21] hover:bg-[#b2171b] text-white text-sm font-semibold cursor-pointer transition-colors disabled:opacity-60"
                    >
                      {submittingAuth
                        ? 'Please wait...'
                        : otpSent
                          ? 'Verify Code & Sign In'
                          : 'Send Login Code to Email'}
                    </button>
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
                        onClick={() => resetMessagesAndOtp('signin')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 hover:text-gray-900 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back</span>
                      </button>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      Reset code is sent exclusively to the authorized owner email (
                      <span className="font-semibold">{OWNER_DISPLAY_EMAIL}</span>).
                    </p>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Owner Email
                      </label>
                      <input
                        type="email"
                        value={emailInput}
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
