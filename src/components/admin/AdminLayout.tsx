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

type AuthPanelMode = 'login' | 'signin-link' | 'forgot';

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
  const [mode, setMode] = useState<AuthPanelMode>('login');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Setup link / OTP / Recovery state
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');

  const [authError, setAuthError] = useState('');
  const [authInfo, setAuthInfo] = useState('');
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const switchMode = (nextMode: AuthPanelMode) => {
    setMode(nextMode);
    setAuthError('');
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
      setAuthError('Please enter your authorized owner email address.');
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
      } else if (msg.includes('auth/popup-blocked')) {
        setAuthError(
          'Your browser blocked the Google Sign-In popup. Allow popups for this site or use the Owner Email Login / Sign In option below.'
        );
      } else if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Google sign-in popup could not complete. Please allow popups or use Owner Email Login below.');
      }
    } finally {
      setSubmittingAuth(false);
    }
  };

  // Option 1: Login with the Owner ID & Password created via the email link
  const handleSupabaseEmailLogin = async (e: React.FormEvent) => {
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
            `Invalid password, or your Owner ID (${OWNER_DISPLAY_EMAIL}) hasn't been created yet. Click "Sign In — Send ID & Password Link" below to receive a setup link on your email.`
          );
        } else if (/email not confirmed/i.test(msg)) {
          setAuthError(
            'Your email is not confirmed yet. Click the link sent to your email or use "Sign In (Create ID)" to receive a fresh setup link.'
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
      setAuthError(err instanceof Error ? err.message : 'Unable to login right now.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  // Option 2: "Sign In" -> Immediately send ID & Password creation link directly to vidyasagarchaurasiya38@gmail.com
  const handleSendOwnerIdSetupLink = async () => {
    setMode('signin-link');
    setAuthError('');
    setAuthInfo('');
    setSubmittingAuth(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: OWNER_DISPLAY_EMAIL,
        options: {
          shouldCreateUser: true,
          emailRedirectTo: getSetupRedirectUrl(),
        },
      });
      if (error) {
        setAuthError(error.message || 'Could not send ID & Password setup link right now.');
        return;
      }
      setEmailInput(OWNER_DISPLAY_EMAIL);
      setOtpSent(true);
      setAuthInfo(
        `ID & Password setup link + verification code sent directly to ${OWNER_DISPLAY_EMAIL}. Open the link in your Gmail to create your password (or enter the verification code from the email below).`
      );
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Failed to send setup link.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  // Inline completion if user enters the code from the setup email + chooses password directly on page
  const handleCompleteSetupWithCode = async (e: React.FormEvent) => {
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
      const { data: verifyData, error: verifyErr } = await supabase.auth.verifyOtp({
        email: OWNER_DISPLAY_EMAIL,
        token,
        type: 'email',
      });
      if (verifyErr) {
        setAuthError(verifyErr.message || 'Invalid or expired verification code.');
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
        setAuthError(updateErr.message || 'Verified, but failed to save password.');
        return;
      }

      onClearPasswordRecovery();
      setAuthInfo('Owner ID & Password created! Opening your CMS Blog Panel...');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Could not complete setup.');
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
      const { error } = await supabase.auth.resetPasswordForEmail(ownerEmail, {
        redirectTo: getRecoveryRedirectUrl(),
      });
      if (error) {
        setAuthError(error.message || 'Unable to send password reset email.');
        return;
      }
      setOtpSent(true);
      setAuthInfo(
        `Password reset code & link sent strictly to ${ownerEmail}. Enter the verification code and new password below (or click the link in your email).`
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
    const ownerEmail = assertOwnerEmail(emailInput || OWNER_DISPLAY_EMAIL);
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
      setAuthInfo('Password updated successfully. Opening CMS Blog Panel...');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Password reset failed.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleSetPasswordFromEmailLink = async (e: React.FormEvent) => {
    e.preventDefault();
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
      setNewPasswordInput('');
      setConfirmPasswordInput('');
      onClearPasswordRecovery();
      setAuthInfo('Owner ID & Password saved successfully!');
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

  // Shown automatically when owner clicks the ID/Password setup link OR Forgot Password link from their email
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
                  Set Owner ID &amp; Password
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

          <form onSubmit={handleSetPasswordFromEmailLink} className="p-6 space-y-4">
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
              Email link verified! Set your password below so you can log into your CMS Blog Panel
              anytime using this Owner ID and password.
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
                Create / New Password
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
              {submittingAuth ? 'Saving...' : 'Save ID & Password & Open CMS Panel'}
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
                    Owner-only CMS Portal (<strong className="font-semibold">{OWNER_DISPLAY_EMAIL}</strong>). Public signup is disabled.
                  </span>
                </div>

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
                    Owner Email Access
                  </span>
                  <div className="flex-grow border-t border-gray-200" />
                </div>

                {/* Clear 2-Option Switcher: Login vs Sign In (Send ID & Password Link) */}
                {mode !== 'forgot' && (
                  <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-gray-100 border border-gray-200">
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
                      <span>Login</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => switchMode('signin-link')}
                      className={`h-9 rounded-md text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                        mode === 'signin-link'
                          ? 'bg-[#d01d21] text-white shadow-sm'
                          : 'text-gray-700 hover:text-gray-900'
                      }`}
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Sign In (Create ID)</span>
                    </button>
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

                    <div className="space-y-2 pt-1">
                      <button
                        type="submit"
                        disabled={submittingAuth}
                        className="w-full h-10 rounded-md bg-gray-900 hover:bg-black text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-60"
                      >
                        <LogIn className="w-4 h-4" />
                        <span>{submittingAuth ? 'Logging in...' : 'Login to CMS Panel'}</span>
                      </button>

                      <button
                        type="button"
                        disabled={submittingAuth}
                        onClick={handleSendOwnerIdSetupLink}
                        className="w-full py-2.5 px-3 rounded-md border border-[#d01d21]/30 bg-red-50/60 hover:bg-red-50 text-[#b2171b] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-60"
                      >
                        <Send className="w-3.5 h-3.5 shrink-0" />
                        <span>Sign In — Send ID &amp; Password Link to Owner Mail</span>
                      </button>
                    </div>
                  </form>
                )}

                {mode === 'signin-link' && (
                  <div className="space-y-3">
                    <div className="rounded-lg bg-gray-50 border border-gray-200 p-3 text-xs text-gray-700 space-y-1.5">
                      <p className="font-semibold text-gray-900">
                        Direct Owner ID &amp; Password Link
                      </p>
                      <p className="leading-relaxed">
                        Clicking below sends the ID &amp; Password setup link directly to{' '}
                        <span className="font-semibold text-gray-900">{OWNER_DISPLAY_EMAIL}</span>.
                        Open that link (or enter the code below) to set your password, then use{' '}
                        <strong>Login</strong> to open your CMS Blog Panel.
                      </p>
                    </div>

                    {!otpSent ? (
                      <button
                        type="button"
                        disabled={submittingAuth}
                        onClick={handleSendOwnerIdSetupLink}
                        className="w-full h-10 rounded-md bg-[#d01d21] hover:bg-[#b2171b] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-60"
                      >
                        <Send className="w-4 h-4 shrink-0" />
                        <span>
                          {submittingAuth
                            ? 'Sending Link...'
                            : `Send Link to ${OWNER_DISPLAY_EMAIL}`}
                        </span>
                      </button>
                    ) : (
                      <form onSubmit={handleCompleteSetupWithCode} className="space-y-3">
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Verification Code (from email, optional if using link)
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value)}
                            placeholder="Enter 6-digit code from Gmail"
                            className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm tracking-widest focus:outline-none focus:border-[#d01d21]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Create Password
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
                          {submittingAuth
                            ? 'Verifying...'
                            : 'Verify Code & Set Password'}
                        </button>
                        <button
                          type="button"
                          disabled={submittingAuth}
                          onClick={handleSendOwnerIdSetupLink}
                          className="w-full text-center text-xs font-semibold text-gray-600 hover:text-[#d01d21] cursor-pointer"
                        >
                          Resend Setup Link to {OWNER_DISPLAY_EMAIL}
                        </button>
                      </form>
                    )}
                  </div>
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
                      <span className="font-semibold">{OWNER_DISPLAY_EMAIL}</span>. First-time user?
                      Use <strong>Sign In (Create ID)</strong> instead.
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
