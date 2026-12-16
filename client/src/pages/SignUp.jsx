import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Modal from '../components/Modal.jsx';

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
      const res = await fetch('/api/customer/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      setStep('verify');
    } catch (err) {
      setError(err.message);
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
      const res = await fetch('/api/customer/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to resend code');
      setResendNotice(`A new 6-digit code has been sent to ${email}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#0a0a0a] grid grid-cols-1 lg:grid-cols-2 selection:bg-[#0a0a0a] selection:text-white">
      {/* Left: Pure White Form Column */}
      <div className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16 xl:px-24 min-h-screen">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-display text-[15px] font-semibold uppercase tracking-[-0.02em] text-[#0a0a0a] hover:opacity-75 transition-opacity"
          >
            <svg className="w-[22px] h-[13px]" viewBox="0 0 28 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M2 14h24" />
              <path d="M6 14a8 8 0 0 1 16 0" />
              <path d="M14 2v3M5 6l2 2M23 6l-2 2" />
            </svg>
            <span>KITVERSE</span>
          </Link>
        </div>

        <div className="w-full max-w-[380px] mx-auto my-auto py-10">
          <div className="mb-7">
            <p className="text-[10.5px] uppercase tracking-[0.08em] text-[#6e6e6e] font-medium mb-1">
              {step === 'register' ? 'Member Registration' : 'Email Verification'}
            </p>
            <h1 className="font-display text-[28px] sm:text-[32px] font-medium tracking-[-0.03em] text-[#0a0a0a] leading-tight">
              {step === 'register' ? 'Create account' : 'Verify your email'}
            </h1>
            <p className="mt-1.5 text-[13.5px] text-[#6e6e6e]">
              {step === 'register' ? (
                'Register for express checkout and order tracking.'
              ) : (
                <>
                  Enter the 6-digit code sent to <strong className="text-[#0a0a0a]">{email}</strong>.
                </>
              )}
            </p>
          </div>

          {error && (
            <div role="alert" className="mb-4 px-3.5 py-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[13px]">
              {error}
            </div>
          )}

          {resendNotice && (
            <div role="status" className="mb-4 px-3.5 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[13px]">
              {resendNotice}
            </div>
          )}

          {step === 'register' ? (
            <form onSubmit={handleRegister} className="flex flex-col gap-3.5">
              <label className="flex flex-col gap-1">
                <span className="text-[10.5px] uppercase tracking-[0.07em] text-[#6e6e6e] font-medium">Full Name</span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Alex Mercer"
                  className="w-full h-10 max-md:min-h-[44px] px-3.5 rounded-lg bg-white border border-black/[0.12] text-[13px] max-md:text-[16px] text-[#0a0a0a] placeholder-[#8a8a8a] focus:border-[#0a0a0a] focus:outline-none transition-colors"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[10.5px] uppercase tracking-[0.07em] text-[#6e6e6e] font-medium">Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-10 max-md:min-h-[44px] px-3.5 rounded-lg bg-white border border-black/[0.12] text-[13px] max-md:text-[16px] text-[#0a0a0a] placeholder-[#8a8a8a] focus:border-[#0a0a0a] focus:outline-none transition-colors"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[10.5px] uppercase tracking-[0.07em] text-[#6e6e6e] font-medium">Password</span>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full h-10 max-md:min-h-[44px] pl-3.5 pr-16 rounded-lg bg-white border border-black/[0.12] text-[13px] max-md:text-[16px] text-[#0a0a0a] placeholder-[#8a8a8a] focus:border-[#0a0a0a] focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] uppercase tracking-[0.06em] font-medium text-[#6e6e6e] hover:text-[#0a0a0a] cursor-pointer px-2 py-1"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </label>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 mt-1 rounded-full bg-[#0e0e0e] hover:bg-[#e83a00] text-white text-[13px] font-medium transition-colors disabled:opacity-40 cursor-pointer"
              >
                {isLoading ? 'Creating account…' : 'Create account →'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerify} className="flex flex-col gap-5">
              <div className="grid grid-cols-6 gap-2">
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
                    className="h-12 rounded-lg border border-black/[0.15] bg-white text-center text-[19px] font-semibold tabular-nums text-[#0a0a0a] focus:border-[#0a0a0a] focus:outline-none transition-colors"
                  />
                ))}
              </div>

              <button
                type="submit"
                disabled={isLoading || otp.length < 6}
                className="w-full h-11 rounded-full bg-[#0e0e0e] hover:bg-[#e83a00] text-white text-[13px] font-medium transition-colors disabled:opacity-40 cursor-pointer"
              >
                {isLoading ? 'Verifying…' : 'Verify and continue →'}
              </button>

              <div className="flex items-center justify-between text-[13px] text-[#6e6e6e]">
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={isLoading}
                  className="font-medium text-[#0a0a0a] underline underline-offset-4 hover:text-[#e83a00] cursor-pointer"
                >
                  Resend code
                </button>
                <button
                  type="button"
                  onClick={() => setStep('register')}
                  className="hover:text-[#0a0a0a] cursor-pointer"
                >
                  Change email
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 pt-5 border-t border-black/10 flex items-center justify-between text-[13px] text-[#6e6e6e]">
            <span>Already have an account?</span>
            <Link
              to={`/login${authQuery}`}
              className="font-medium text-[#0a0a0a] underline underline-offset-4 hover:text-[#e83a00]"
            >
              Sign in →
            </Link>
          </div>
        </div>

        <div className="text-[12px] text-[#8a8a8a] flex items-center justify-between">
          <span>© 2026 KITVERSE</span>
          <Link to="/shop" className="hover:text-[#0a0a0a] transition-colors">
            Browse archive
          </Link>
        </div>
      </div>

      {/* Right: Clean Full-Height Photo */}
      <div className="hidden lg:block relative bg-[#0e0e0e] overflow-hidden min-h-screen">
        <img
          src="/images/hero/kitverse-stitch-lookbook.jpg"
          alt="Kitverse editorial lookbook"
          className="absolute inset-0 w-full h-full object-cover object-top"
        />
      </div>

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
