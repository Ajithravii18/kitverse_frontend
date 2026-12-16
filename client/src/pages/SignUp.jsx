import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  signInWithPopup,
  reload,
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

export default function SignUp() {
  const navigate = useNavigate();
  const location = useLocation();
  const returnToCheckout = new URLSearchParams(location.search).get('redirect') === '/checkout';
  const authQuery = returnToCheckout ? '?redirect=/checkout' : '';

  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('register');
  const [error, setError] = useState(null);
  const [resendNotice, setResendNotice] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [otpVals, setOtpVals] = useState(['', '', '', '', '', '']);

  const handleOtpChange = (index, value) => {
    if (value.length > 1) {
      const pasted = value.replace(/\D/g, '').slice(0, 6).split('');
      const newVals = [...otpVals];
      pasted.forEach((char, i) => {
        if (index + i < 6) newVals[index + i] = char;
      });
      setOtpVals(newVals);
      setOtp(newVals.join(''));
      const nextId = Math.min(5, index + pasted.length);
      document.getElementById(`otp-${nextId}`)?.focus();
      return;
    }

    const newVals = [...otpVals];
    newVals[index] = value.replace(/\D/g, '');
    setOtpVals(newVals);
    setOtp(newVals.join(''));

    if (newVals[index] && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpVals[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setResendNotice('');
    try {
      const auth = getFirebaseAuth();
      if (auth) {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (username.trim()) {
          await updateProfile(cred.user, { displayName: username.trim() });
        }
        await sendEmailVerification(cred.user);
        setStep('verify');
        return;
      }

      const res = await fetch('/api/customer/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      setStep('verify');
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckFirebaseVerification = async (e) => {
    e.preventDefault();
    const auth = getFirebaseAuth();
    if (!auth?.currentUser) {
      setError('Please sign in again after verifying your email.');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      await reload(auth.currentUser);
      if (!auth.currentUser.emailVerified) {
        throw new Error('Email is not verified yet. Please click the link in your inbox (check spam too), then try again.');
      }
      const idToken = await auth.currentUser.getIdToken(true);
      const res = await fetch('/api/customer/firebase-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken, username: username.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not complete registration.');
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

  const handleGoogleSignUp = async () => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    setIsLoading(true);
    setError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const idToken = await cred.user.getIdToken(true);
      const res = await fetch('/api/customer/firebase-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not establish session.');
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

  const handleVerify = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/customer/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Verification failed');
      setShowSuccessPopup(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setIsLoading(true);
    setError(null);
    setResendNotice('');
    try {
      const auth = getFirebaseAuth();
      if (auth?.currentUser) {
        await sendEmailVerification(auth.currentUser);
        setResendNotice(`Verification link re-sent to ${email}`);
        return;
      }

      const res = await fetch('/api/customer/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to resend code');
      setResendNotice(`A new 6-digit code has been sent to ${email}`);
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mrw-page min-h-screen bg-[#0e0e0e] text-[#0a0a0a] flex flex-col selection:bg-[#0e0e0e] selection:text-white">
      <Navbar />

      <main className="min-h-[calc(100dvh-66px)] relative flex items-center justify-center py-6 md:py-8 px-4 sm:px-6 overflow-hidden bg-[#0e0e0e]">
        <img
          src="https://images.pexels.com/photos/10183991/pexels-photo-10183991.jpeg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-60 contrast-105 scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0e0e0e]/75 via-[#0e0e0e]/55 to-[#0e0e0e]/85" />
        <div className="relative z-10 w-full max-w-[920px] mx-auto grid grid-cols-1 lg:grid-cols-12 rounded-[20px] border border-white/15 bg-white shadow-[0_32px_80px_-16px_rgba(0,0,0,0.65)] overflow-hidden">
          {/* Editorial Black Panel */}
          <div className="hidden lg:flex lg:col-span-5 bg-[#0e0e0e] text-white flex-col justify-between p-9 border-r border-white/10">

            <div className="relative z-10">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] uppercase tracking-[0.08em] text-white/80 font-medium">
                Member Registration
              </span>
              <h2 className="font-display text-[34px] font-medium tracking-[-0.03em] leading-[1.02] text-white mt-5">
                Join the archive community.
              </h2>
              <p className="text-[13.5px] text-border leading-relaxed mt-3">
                Create a member profile for express checkout, automated order tracking, and priority access to seasonal drops.
              </p>
            </div>

            <div className="relative z-10 py-6 border-y border-bone/15 flex flex-col gap-3 text-[13px] text-border">
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">01</span>
                <span className="font-medium text-bone">Express Razorpay Checkout</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">02</span>
                <span className="font-medium text-bone">Live Courier Tracking</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">03</span>
                <span className="font-medium text-bone">Archive Drop Alerts</span>
              </div>
            </div>

            <div className="relative z-10 flex items-center justify-between text-xs uppercase tracking-[0.12em] text-ink-muted">
              <span>Worldwide Dispatch</span>
              <span>Est. 2026</span>
            </div>
          </div>

          {/* Form Area */}
          <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
            <div className="mb-6">
              <span className="text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold">
                {step === 'register' ? 'Step 01 · Profile' : 'Step 02 · Verification'}
              </span>
              <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.04em] text-ink mt-1">
                {step === 'register' ? 'Create an account' : 'Verify your email'}
              </h1>
              {step === 'verify' && (
                <p className="text-[13px] text-ink-muted mt-1.5">
                  {isFirebaseConfigured ? (
                    <>
                      We sent a verification link to <strong className="text-ink">{email}</strong>. Click the link in your inbox (or spam folder), then continue below.
                    </>
                  ) : (
                    <>
                      Enter the 6-digit code sent to <strong className="text-ink">{email}</strong>.
                    </>
                  )}
                </p>
              )}
            </div>

            {error && (
              <div role="alert" className="mb-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-[13px]">
                {error}
              </div>
            )}

            {resendNotice && (
              <div role="status" className="mb-5 px-4 py-3 rounded-xl bg-stone border border-ink/10 text-ink text-[13px]">
                {resendNotice}
              </div>
            )}

            {step === 'register' ? (
              <form onSubmit={handleRegister} className="flex flex-col gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">Full Name</span>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Alex Mercer"
                    className="h-11 px-4 rounded-xl bg-paper border border-ink/15 text-[14px] max-md:text-[16px] text-ink placeholder-ink-muted focus:outline-none focus:border-ink transition-colors"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">Email</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-11 px-4 rounded-xl bg-paper border border-ink/15 text-[14px] max-md:text-[16px] text-ink placeholder-ink-muted focus:outline-none focus:border-ink transition-colors"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">Password</span>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full h-11 pl-4 pr-16 rounded-xl bg-paper border border-ink/15 text-[14px] max-md:text-[16px] text-ink placeholder-ink-muted focus:outline-none focus:border-ink transition-colors"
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

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 mt-1 rounded-[54px] bg-ink hover:bg-ink text-bone text-[13px] font-semibold uppercase tracking-[0.08em] transition-all disabled:opacity-40 cursor-pointer"
                >
                  {isLoading ? 'Creating account…' : 'Create Account →'}
                </button>

                {isFirebaseConfigured && (
                  <>
                    <div className="relative flex items-center justify-center my-1">
                      <span className="h-px w-full bg-black/10" />
                      <span className="px-3 text-[11px] uppercase tracking-[0.08em] text-ink-muted bg-white">or</span>
                      <span className="h-px w-full bg-black/10" />
                    </div>
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={handleGoogleSignUp}
                      className="w-full h-11 rounded-[54px] border border-black/15 bg-white hover:bg-[#f5f5f5] text-ink text-[13px] font-medium inline-flex items-center justify-center gap-2.5 transition-colors disabled:opacity-40 cursor-pointer"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                        <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                        <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                      </svg>
                      <span>Continue with Google</span>
                    </button>
                  </>
                )}
              </form>
            ) : isFirebaseConfigured ? (
              <form onSubmit={handleCheckFirebaseVerification} className="flex flex-col gap-5">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 rounded-[54px] bg-ink hover:bg-ink text-bone text-[13px] font-semibold uppercase tracking-[0.08em] transition-all disabled:opacity-40 cursor-pointer"
                >
                  {isLoading ? 'Checking…' : "I've verified my email → Continue"}
                </button>

                <div className="flex items-center justify-between text-[13px] text-ink-muted">
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={isLoading}
                    className="font-semibold text-ink underline underline-offset-4 hover:text-ink-muted cursor-pointer"
                  >
                    Resend verification link
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep('register')}
                    className="hover:text-ink cursor-pointer"
                  >
                    Change email
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleVerify} className="flex flex-col gap-5">
                <div className="grid grid-cols-6 gap-2.5">
                  {otpVals.map((val, idx) => (
                    <input
                      key={idx}
                      id={`otp-${idx}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={val}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      aria-label={`Digit ${idx + 1}`}
                      className="h-13 rounded-xl border border-ink/20 bg-stone text-center text-[20px] font-semibold tabular-nums text-ink focus:bg-paper focus:border-ink focus:outline-none transition-colors"
                    />
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={isLoading || otp.length < 6}
                  className="w-full h-11 rounded-[54px] bg-ink hover:bg-ink text-bone text-[13px] font-semibold uppercase tracking-[0.08em] transition-all disabled:opacity-40 cursor-pointer"
                >
                  {isLoading ? 'Verifying…' : 'Verify & Continue →'}
                </button>

                <div className="flex items-center justify-between text-[13px] text-ink-muted">
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={isLoading}
                    className="font-semibold text-ink underline underline-offset-4 hover:text-ink-muted cursor-pointer"
                  >
                    Resend code
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep('register')}
                    className="hover:text-ink cursor-pointer"
                  >
                    Change email
                  </button>
                </div>
              </form>
            )}

            <div className="mt-6 pt-5 border-t border-ink/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13px] text-ink-muted">
              <span>Already a member?</span>
              <Link
                to={`/login${authQuery}`}
                className="font-semibold text-ink underline underline-offset-4 hover:text-ink-muted"
              >
                Sign in →
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {showSuccessPopup && (
        <Modal
          label="Account verified"
          className="w-[min(420px,92vw)] p-8 text-center"
          onClose={() => navigate(returnToCheckout ? '/checkout' : '/')}
        >
          <div className="w-12 h-12 rounded-full bg-ink text-bone flex items-center justify-center mx-auto mb-4 text-lg">
            ✓
          </div>
          <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-ink">Account Verified</h2>
          <p className="text-[14px] text-ink-muted mt-2 mb-6">
            Your Kitverse member profile is active. You can now sign in and complete orders.
          </p>
          <button
            type="button"
            onClick={() => navigate(`/login${authQuery}`)}
            className="w-full h-11 rounded-[54px] bg-ink text-bone text-[12px] font-semibold uppercase tracking-[0.08em] cursor-pointer"
          >
            Continue to Sign In →
          </button>
        </Modal>
      )}
    </div>
  );
}
