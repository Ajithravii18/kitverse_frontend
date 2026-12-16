import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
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
    <div className="mrw-page min-h-screen bg-white text-[#0a0a0a] flex flex-col selection:bg-[#0e0e0e] selection:text-white">
      <Navbar />

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100dvh-66px)]">
        {/* Left Visual Canvas — Studio Jersey Backdrop */}
        <section className="relative lg:col-span-6 min-h-[210px] sm:min-h-[260px] lg:min-h-full bg-[#0e0e0e] overflow-hidden flex flex-col justify-end p-6 sm:p-10 lg:p-14">
          <img
            src="/images/hero/real-madrid-26-27-hanger.jpg"
            alt="Archival matchday jersey on studio hanger"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center scale-[1.02]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0e0e0e]/90 via-[#0e0e0e]/35 to-[#0e0e0e]/25"
          />

          <div className="relative z-10 max-w-[440px] text-white">
            <p className="text-[12.5px] text-white/70 mb-2">
              Member registration
            </p>
            <h2 className="font-display text-[26px] sm:text-[34px] lg:text-[40px] font-medium tracking-[-0.03em] leading-[1.04]">
              Built for matchday collectors.
            </h2>
            <p className="hidden sm:block mt-3 text-[13.5px] text-white/70 leading-relaxed">
              Create an account for express Razorpay checkout, live courier tracking, and seasonal drops.
            </p>
          </div>
        </section>

        {/* Right Form Surface */}
        <section className="lg:col-span-6 bg-white flex items-center justify-center px-5 py-8 sm:px-10 lg:px-16">
          <div className="w-full max-w-[400px]">
            <div className="mb-6">
              <h1 className="font-display text-[28px] sm:text-[34px] font-medium tracking-[-0.03em] text-[#0a0a0a] leading-[1.08]">
                {step === 'register' ? 'Create an account' : 'Verify your email'}
              </h1>
              <p className="mt-1.5 text-[13.5px] text-[#6e6e6e]">
                {step === 'register' ? (
                  'Enter your details to get started.'
                ) : (
                  <>
                    Enter the 6-digit code sent to <strong className="text-[#0a0a0a]">{email}</strong>.
                  </>
                )}
              </p>
            </div>

            {error && (
              <div role="alert" className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-[13px]">
                {error}
              </div>
            )}

            {resendNotice && (
              <div role="status" className="mb-4 px-4 py-3 rounded-xl bg-[#f7f7f6] border border-black/10 text-[#0a0a0a] text-[13px]">
                {resendNotice}
              </div>
            )}

            {step === 'register' ? (
              <form onSubmit={handleRegister} className="flex flex-col gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12.5px] font-medium text-[#0a0a0a]">Full name</span>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Alex Mercer"
                    className="h-11 px-3.5 rounded-xl bg-[#f7f7f6] border border-black/10 text-[14px] max-md:text-[16px] text-[#0a0a0a] placeholder-[#8a8a8a] focus:bg-white focus:outline-none focus:border-[#0a0a0a] transition-colors"
                  />
                </label>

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
                  <span className="text-[12.5px] font-medium text-[#0a0a0a]">Password</span>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 8 characters"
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

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 mt-1 rounded-full bg-[#0e0e0e] hover:bg-[#e83a00] text-white text-[13.5px] font-medium transition-colors disabled:opacity-40 cursor-pointer"
                >
                  {isLoading ? 'Creating account…' : 'Create account'}
                </button>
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
                      className="h-12 rounded-xl border border-black/15 bg-[#f7f7f6] text-center text-[20px] font-semibold tabular-nums text-[#0a0a0a] focus:bg-white focus:border-[#0a0a0a] focus:outline-none transition-colors"
                    />
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={isLoading || otp.length < 6}
                  className="w-full h-11 rounded-full bg-[#0e0e0e] hover:bg-[#e83a00] text-white text-[13.5px] font-medium transition-colors disabled:opacity-40 cursor-pointer"
                >
                  {isLoading ? 'Verifying…' : 'Verify and continue'}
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

            <div className="mt-7 pt-5 border-t border-black/10 flex items-center justify-between gap-2 text-[13px] text-[#6e6e6e]">
              <span>Already have an account?</span>
              <Link
                to={`/login${authQuery}`}
                className="font-medium text-[#0a0a0a] underline underline-offset-4 hover:text-[#e83a00]"
              >
                Sign in
              </Link>
            </div>
          </div>
        </section>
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
