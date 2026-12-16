import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
} from 'firebase/auth';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import Modal from '../components/Modal.jsx';
import {
  getFirebaseAuth,
  googleProvider,
  isFirebaseConfigured,
  mapFirebaseAuthError,
} from '../lib/firebase.js';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const returnToCheckout = new URLSearchParams(location.search).get('redirect') === '/checkout';
  const authQuery = returnToCheckout ? '?redirect=/checkout' : '';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [unverifiedUser, setUnverifiedUser] = useState(null);
  const [verifyNotice, setVerifyNotice] = useState('');

  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotStep, setForgotStep] = useState(1);
  const [forgotError, setForgotError] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/customer/me')
      .then((response) => (response.ok ? response.json() : { authenticated: false }))
      .then((data) => {
        if (!active) return;
        if (data.authenticated) {
          navigate(returnToCheckout ? '/checkout' : '/', {
            replace: true,
            state: { signedIn: true, username: data.username },
          });
        } else {
          setCheckingSession(false);
        }
      })
      .catch(() => {
        if (active) setCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, [navigate, returnToCheckout]);

  const exchangeFirebaseSession = async (fbUser) => {
    const idToken = await fbUser.getIdToken(true);
    const res = await fetch('/api/customer/firebase-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken, rememberMe }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Could not establish session.');
    }
    navigate(returnToCheckout ? '/checkout' : '/', {
      replace: true,
      state: { signedIn: true, username: data.username },
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setVerifyNotice('');
    setUnverifiedUser(null);
    try {
      const auth = getFirebaseAuth();
      if (auth) {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        if (!cred.user.emailVerified) {
          setUnverifiedUser(cred.user);
          throw new Error('Please verify your email address from the link we sent you before signing in.');
        }
        await exchangeFirebaseSession(cred.user);
        return;
      }

      const res = await fetch('/api/customer/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, rememberMe }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed. Please verify credentials.');
      }
      navigate(returnToCheckout ? '/checkout' : '/', {
        replace: true,
        state: { signedIn: true, username: data.username },
      });
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    setIsLoading(true);
    setError(null);
    setVerifyNotice('');
    setUnverifiedUser(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await exchangeFirebaseSession(cred.user);
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!unverifiedUser) return;
    setIsLoading(true);
    setError(null);
    setVerifyNotice('');
    try {
      await sendEmailVerification(unverifiedUser);
      await signOut(getFirebaseAuth());
      setUnverifiedUser(null);
      setVerifyNotice('Verification email sent. Check your inbox and spam folder, then sign in.');
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendResetCode = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setForgotError('');
    setForgotSuccess('');
    try {
      const auth = getFirebaseAuth();
      if (auth) {
        await sendPasswordResetEmail(auth, forgotEmail.trim());
        setForgotSuccess('Password reset link sent to your email. Check your inbox and spam folder.');
        setTimeout(() => {
          setShowForgotModal(false);
          setForgotEmail('');
          setForgotSuccess('');
        }, 2200);
        return;
      }

      const res = await fetch('/api/customer/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send reset code');
      setForgotStep(2);
    } catch (err) {
      setForgotError(mapFirebaseAuthError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setForgotError('');
    try {
      const res = await fetch('/api/customer/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: forgotEmail,
          otp: forgotOtp,
          newPassword: forgotNewPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reset password');
      setForgotSuccess('Password updated successfully. You can now sign in.');
      setTimeout(() => {
        setShowForgotModal(false);
        setForgotStep(1);
        setForgotEmail('');
        setForgotOtp('');
        setForgotNewPassword('');
        setForgotSuccess('');
      }, 1800);
    } catch (err) {
      setForgotError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-paper text-ink flex items-center justify-center">
        <div className="flex items-center gap-3 text-[13px] text-ink-muted font-medium">
          <div className="w-5 h-5 rounded-full border-2 border-ink border-t-transparent animate-spin" />
          <span>Checking member session…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="mrw-page min-h-screen bg-[#0e0e0e] text-[#0a0a0a] flex flex-col selection:bg-[#0e0e0e] selection:text-white">
      <Navbar />

      <main className="h-[calc(100dvh-66px)] max-md:h-auto max-md:min-h-[calc(100dvh-66px)] max-md:py-6 min-h-[540px] relative flex items-center justify-center py-4 px-4 sm:px-6 overflow-hidden bg-[#0e0e0e]">
        <img
          src="https://images.pexels.com/photos/10183991/pexels-photo-10183991.jpeg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-60 contrast-105 scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0e0e0e]/75 via-[#0e0e0e]/55 to-[#0e0e0e]/85" />
        <div className="relative z-10 w-full max-w-[880px] mx-auto grid grid-cols-1 lg:grid-cols-12 rounded-[20px] border border-black/10 md:border-white/15 bg-white shadow-sm md:shadow-[0_32px_80px_-16px_rgba(0,0,0,0.65)] overflow-hidden">
          {/* Editorial Black Panel */}
          <div className="hidden lg:flex lg:col-span-5 bg-[#0e0e0e] text-white flex-col justify-between p-7 border-r border-white/10">

            <div className="relative z-10">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] uppercase tracking-[0.08em] text-white/80 font-medium">
                Member Access
              </span>
              <h2 className="font-display text-[30px] font-medium tracking-[-0.03em] leading-[1.02] text-white mt-4">
                Welcome back to the archive.
              </h2>
              <p className="text-[13px] text-white/65 leading-relaxed mt-2.5">
                Sign in to manage orders, track matchday dispatches, and access limited seasonal drops.
              </p>
            </div>

            <div className="relative z-10 py-4 border-y border-white/15 flex flex-col gap-2.5 text-[12.5px] text-white/80">
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Dispatch</span>
                <span className="font-medium text-bone">Express Global</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Grades</span>
                <span className="font-medium text-bone">Player · Master · Fan</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Checkout</span>
                <span className="font-medium text-bone">Saved Addresses</span>
              </div>
            </div>

            <div className="relative z-10 flex items-center justify-between text-xs uppercase tracking-[0.12em] text-ink-muted">
              <span>Tokyo — Milan — Amsterdam</span>
              <span>Est. 2026</span>
            </div>
          </div>

          {/* Sign In Form */}
          <div className="lg:col-span-7 p-6 sm:p-7 flex flex-col justify-center">
            <div className="mb-4">
              <span className="text-[11px] uppercase tracking-[0.08em] text-[#6e6e6e] font-medium">
                Account Sign In
              </span>
              <h1 className="font-display text-[26px] sm:text-[30px] font-medium tracking-[-0.03em] text-[#0a0a0a] mt-0.5 leading-tight">
                Sign in to Kitverse
              </h1>
              {returnToCheckout && (
                <p className="mt-1 text-[12.5px] text-[#6e6e6e]">
                  Sign in to continue to express checkout.
                </p>
              )}
            </div>

            {error && (
              <div role="alert" className="mb-3 px-4 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-[12.5px]">
                <p>{error}</p>
                {unverifiedUser && (
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={handleResendVerification}
                    className="mt-1.5 font-semibold underline underline-offset-4 cursor-pointer disabled:opacity-40"
                  >
                    Resend verification email
                  </button>
                )}
              </div>
            )}

            {verifyNotice && (
              <div role="status" className="mb-3 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-[12.5px]">
                {verifyNotice}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] uppercase tracking-[0.08em] text-[#6e6e6e] font-medium">Email</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-10 max-md:min-h-[44px] px-3.5 rounded-[10px] bg-[#f5f5f5] border border-transparent text-[13.5px] max-md:text-[16px] text-[#0a0a0a] placeholder-[#6e6e6e] focus:bg-white focus:outline-none focus:border-[#0a0a0a] transition-colors"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-[0.08em] text-[#6e6e6e] font-medium">Password</span>
                    <button
                      type="button"
                      onClick={() => {
                        setForgotEmail(email);
                        setShowForgotModal(true);
                      }}
                      className="text-[12px] font-medium text-[#6e6e6e] hover:text-[#0a0a0a] underline underline-offset-4 cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full h-10 max-md:min-h-[44px] pl-3.5 pr-16 rounded-[10px] bg-[#f5f5f5] border border-transparent text-[13.5px] max-md:text-[16px] text-[#0a0a0a] placeholder-[#6e6e6e] focus:bg-white focus:outline-none focus:border-[#0a0a0a] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs uppercase tracking-wider font-semibold text-ink-muted hover:text-ink cursor-pointer px-2 py-1"
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 accent-ink cursor-pointer"
                  />
                  <span className="text-[13px] text-ink-muted">Keep me signed in on this device</span>
                </label>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-10 max-md:min-h-[44px] mt-1 rounded-full bg-[#0e0e0e] hover:bg-[#e83a00] text-white text-[13px] font-medium transition-colors disabled:opacity-40 cursor-pointer"
                >
                  {isLoading ? 'Signing in…' : 'Sign In →'}
                </button>
              </form>

            {isFirebaseConfigured && (
              <div className="mt-3">
                <div className="relative flex items-center justify-center my-3">
                  <span className="h-px w-full bg-black/10" />
                  <span className="px-3 text-[11px] uppercase tracking-[0.08em] text-[#6e6e6e] bg-white">or</span>
                  <span className="h-px w-full bg-black/10" />
                </div>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={handleGoogleSignIn}
                  className="w-full h-10 max-md:min-h-[44px] rounded-full border border-black/15 bg-white hover:bg-[#f5f5f5] text-[#0a0a0a] text-[13px] font-medium inline-flex items-center justify-center gap-2.5 transition-colors disabled:opacity-40 cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                    <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                  </svg>
                  <span>Continue with Google</span>
                </button>
              </div>
            )}

            <div className="mt-4 pt-4 border-t border-black/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[12.5px] text-[#6e6e6e]">
              <span>New to Kitverse?</span>
              <Link
                to={`/signup${authQuery}`}
                className="font-medium text-[#0a0a0a] underline underline-offset-4 hover:text-[#e83a00]"
              >
                Create an account →
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {showForgotModal && (
        <Modal label="Reset Password" className="w-[min(440px,92vw)] p-6 sm:p-8" onClose={() => setShowForgotModal(false)}>
          <span className="text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold">Account Recovery</span>
          <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-ink mt-1 mb-2 pr-8">
            Reset your password
          </h2>
          <p className="text-[13px] text-ink-muted mb-5">
            {isFirebaseConfigured
              ? 'Enter your account email and we will send a password reset link.'
              : forgotStep === 1
                ? 'Enter your account email and we will send a 6-digit verification code.'
                : `Enter the 6-digit code sent to ${forgotEmail} and choose a new password.`}
          </p>

          {forgotError && (
            <div role="alert" className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-[13px]">
              {forgotError}
            </div>
          )}
          {forgotSuccess && (
            <div role="status" className="mb-4 px-3.5 py-2.5 rounded-xl bg-green-50 border border-green-200 text-green-800 text-[13px]">
              {forgotSuccess}
            </div>
          )}

          {forgotStep === 1 ? (
            <form onSubmit={handleSendResetCode} className="flex flex-col gap-4">
              <input
                type="email"
                required
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-11 px-4 rounded-xl border border-ink/15 text-[14px] focus:outline-none focus:border-ink"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="h-11 rounded-[54px] bg-ink text-bone text-[12px] font-semibold uppercase tracking-[0.08em] hover:bg-ink disabled:opacity-40 cursor-pointer"
              >
                {isLoading ? 'Sending…' : 'Send Reset Code'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
              <input
                type="text"
                required
                value={forgotOtp}
                onChange={(e) => setForgotOtp(e.target.value)}
                placeholder="6-digit code"
                className="h-11 px-4 rounded-xl border border-ink/15 text-[14px] tabular-nums focus:outline-none focus:border-ink"
              />
              <input
                type="password"
                required
                value={forgotNewPassword}
                onChange={(e) => setForgotNewPassword(e.target.value)}
                placeholder="New password"
                className="h-11 px-4 rounded-xl border border-ink/15 text-[14px] focus:outline-none focus:border-ink"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="h-11 rounded-[54px] bg-ink text-bone text-[12px] font-semibold uppercase tracking-[0.08em] hover:bg-ink disabled:opacity-40 cursor-pointer"
              >
                {isLoading ? 'Updating…' : 'Update Password'}
              </button>
            </form>
          )}
        </Modal>
      )}
    </div>
  );
}
