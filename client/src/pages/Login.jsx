import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import Modal from '../components/Modal.jsx';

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

  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotOtpVals, setForgotOtpVals] = useState(['', '', '', '', '', '']);
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState('');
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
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
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendResetCode = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setForgotError('');
    try {
      const res = await fetch('/api/customer/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send reset code');
      setForgotStep(2);
    } catch (err) {
      setForgotError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotOtpChange = (index, value) => {
    if (value.length > 1) {
      const pasted = value.replace(/\D/g, '').slice(0, 6).split('');
      const newVals = [...forgotOtpVals];
      pasted.forEach((char, i) => {
        if (index + i < 6) newVals[index + i] = char;
      });
      setForgotOtpVals(newVals);
      setForgotOtp(newVals.join(''));
      const nextId = Math.min(5, index + pasted.length);
      document.getElementById(`forgot-otp-${nextId}`)?.focus();
      return;
    }

    const newVals = [...forgotOtpVals];
    newVals[index] = value.replace(/\D/g, '');
    setForgotOtpVals(newVals);
    setForgotOtp(newVals.join(''));

    if (newVals[index] && index < 5) {
      document.getElementById(`forgot-otp-${index + 1}`)?.focus();
    }
  };

  const handleForgotOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !forgotOtpVals[index] && index > 0) {
      document.getElementById(`forgot-otp-${index - 1}`)?.focus();
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setForgotError('');
    if (forgotOtp.length !== 6) {
      setForgotError('Enter the 6-digit verification code.');
      return;
    }
    if (forgotNewPassword.length < 8) {
      setForgotError('Password must be at least 8 characters.');
      return;
    }
    if (forgotNewPassword !== forgotConfirmPassword) {
      setForgotError('Passwords do not match.');
      return;
    }
    setIsLoading(true);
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
        setForgotOtpVals(['', '', '', '', '', '']);
        setForgotNewPassword('');
        setForgotConfirmPassword('');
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
    <div className="mrw-page min-h-screen bg-white text-[#0a0a0a] flex flex-col selection:bg-[#0e0e0e] selection:text-white">
      <Navbar />

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100dvh-66px)]">
        {/* Left Visual Canvas — Studio Jersey Backdrop */}
        <section className="relative lg:col-span-6 min-h-[210px] sm:min-h-[260px] lg:min-h-full bg-[#0e0e0e] overflow-hidden flex flex-col justify-end p-6 sm:p-10 lg:p-14">
          <img
            src="/images/hero/barca-26-27-plinth.jpg"
            alt="Archival matchday jersey on dark plinth"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center scale-[1.02]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0e0e0e]/90 via-[#0e0e0e]/35 to-[#0e0e0e]/25"
          />

          <div className="relative z-10 max-w-[440px] text-white">
            <p className="text-[12.5px] text-white/70 mb-2">
              Member access
            </p>
            <h2 className="font-display text-[26px] sm:text-[34px] lg:text-[40px] font-medium tracking-[-0.03em] leading-[1.04]">
              Matchday kits, isolated and inspected.
            </h2>
            <p className="hidden sm:block mt-3 text-[13.5px] text-white/70 leading-relaxed">
              Sign in to manage orders, track dispatches, and check saved delivery addresses.
            </p>
          </div>
        </section>

        {/* Right Form Surface */}
        <section className="lg:col-span-6 bg-white flex items-center justify-center px-5 py-8 sm:px-10 lg:px-16">
          <div className="w-full max-w-[400px]">
            <div className="mb-6">
              <h1 className="font-display text-[28px] sm:text-[34px] font-medium tracking-[-0.03em] text-[#0a0a0a] leading-[1.08]">
                Sign in to Kitverse
              </h1>
              <p className="mt-1.5 text-[13.5px] text-[#6e6e6e]">
                {returnToCheckout
                  ? 'Sign in to continue to express checkout.'
                  : 'Enter your email and password to continue.'}
              </p>
            </div>

            {error && (
              <div role="alert" className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-[13px]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[12.5px] font-medium text-[#0a0a0a]">Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 px-3.5 rounded-xl bg-[#f7f7f6] border border-black/10 text-[14px] max-md:text-[16px] text-[#0a0a0a] placeholder-[#8a8a8a] focus:bg-white focus:outline-none focus:border-[#0a0a0a] transition-colors"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-medium text-[#0a0a0a]">Password</span>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotEmail(email);
                      setShowForgotModal(true);
                    }}
                    className="text-[12.5px] font-medium text-[#6e6e6e] hover:text-[#0a0a0a] underline underline-offset-4 cursor-pointer"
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
                    placeholder="Enter your password"
                    className="w-full h-11 pl-3.5 pr-16 rounded-xl bg-[#f7f7f6] border border-black/10 text-[14px] max-md:text-[16px] text-[#0a0a0a] placeholder-[#8a8a8a] focus:bg-white focus:outline-none focus:border-[#0a0a0a] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[12px] font-medium text-[#6e6e6e] hover:text-[#0a0a0a] cursor-pointer px-2 py-1"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer select-none pt-0.5">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 accent-[#0e0e0e] cursor-pointer"
                />
                <span className="text-[13px] text-[#6e6e6e]">Keep me signed in on this device</span>
              </label>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 mt-1 rounded-full bg-[#0e0e0e] hover:bg-[#e83a00] text-white text-[13.5px] font-medium transition-colors disabled:opacity-40 cursor-pointer"
              >
                {isLoading ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            <div className="mt-7 pt-5 border-t border-black/10 flex items-center justify-between gap-2 text-[13px] text-[#6e6e6e]">
              <span>New to Kitverse?</span>
              <Link
                to={`/signup${authQuery}`}
                className="font-medium text-[#0a0a0a] underline underline-offset-4 hover:text-[#e83a00]"
              >
                Create an account
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {showForgotModal && (
        <Modal label="Reset Password" className="w-[min(440px,92vw)] p-6 sm:p-8" onClose={() => setShowForgotModal(false)}>
          <span className="text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold">Account Recovery</span>
          <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-ink mt-1 mb-2 pr-8">
            Reset your password
          </h2>
          <p className="text-[13px] text-ink-muted mb-5">
            {forgotStep === 1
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
              <div>
                <span className="block text-[11px] uppercase tracking-[0.08em] text-[#6e6e6e] font-medium mb-2">
                  6-Digit Code
                </span>
                <div className="grid grid-cols-6 gap-2">
                  {forgotOtpVals.map((val, idx) => (
                    <input
                      key={idx}
                      id={`forgot-otp-${idx}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={val}
                      onChange={(e) => handleForgotOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleForgotOtpKeyDown(idx, e)}
                      aria-label={`Reset code digit ${idx + 1}`}
                      className="h-12 rounded-xl border border-ink/20 bg-[#f5f5f5] text-center text-[18px] font-semibold tabular-nums text-ink focus:bg-white focus:border-ink focus:outline-none transition-colors"
                    />
                  ))}
                </div>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] uppercase tracking-[0.08em] text-[#6e6e6e] font-medium">
                  New Password
                </span>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={forgotNewPassword}
                  onChange={(e) => setForgotNewPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="h-11 px-4 rounded-xl border border-ink/15 bg-[#f5f5f5] text-[14px] max-md:text-[16px] focus:bg-white focus:outline-none focus:border-ink transition-colors"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] uppercase tracking-[0.08em] text-[#6e6e6e] font-medium">
                  Confirm Password
                </span>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={forgotConfirmPassword}
                  onChange={(e) => setForgotConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="h-11 px-4 rounded-xl border border-ink/15 bg-[#f5f5f5] text-[14px] max-md:text-[16px] focus:bg-white focus:outline-none focus:border-ink transition-colors"
                />
              </label>

              <button
                type="submit"
                disabled={isLoading || forgotOtp.length < 6}
                className="h-11 rounded-[54px] bg-ink text-bone text-[12px] font-semibold uppercase tracking-[0.08em] hover:bg-[#e83a00] disabled:opacity-40 cursor-pointer transition-colors"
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
