import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Modal from '../components/Modal.jsx';

const AUTH_PAGE_CSS = `
.kv-auth{min-height:100svh;background:#0d0705;color:#0a0a0a;display:grid;grid-template-columns:minmax(0,44%) minmax(0,56%);isolation:isolate}
.kv-auth *{box-sizing:border-box}
.kv-auth__form-panel{min-width:0;min-height:100svh;display:grid;grid-template-rows:auto 1fr auto;padding:28px clamp(24px,4vw,64px) 24px;background:#fff}
.kv-auth__brand{display:inline-flex;width:max-content;align-items:center;gap:9px;color:#0a0a0a;font-family:var(--font-display);font-size:14px;font-weight:700;letter-spacing:-.02em;text-decoration:none}
.kv-auth__brand-mark{width:28px;height:28px;display:grid;place-items:center;border:1px solid #0a0a0a;border-radius:50%}
.kv-auth__form-wrap{width:min(100%,420px);margin:auto;padding:48px 0;color:#0a0a0a}
.kv-auth__eyebrow{display:flex;align-items:center;gap:9px;margin:0 0 12px;color:#707070;font-size:12px;font-weight:600}
.kv-auth__eyebrow:before{content:"";width:28px;height:2px;background:#e83a00}
.kv-auth__title{margin:0;max-width:11ch;font-family:var(--font-display);font-size:clamp(38px,4vw,58px);line-height:.96;font-weight:650;letter-spacing:-.055em;text-wrap:balance}
.kv-auth__copy{margin:14px 0 28px;max-width:38ch;color:#6e6e6e;font-size:14px;line-height:1.55}
.kv-auth__notice{margin:0 0 16px;padding:12px 14px;border:1px solid rgba(10,10,10,.12);border-radius:8px;background:#f5f5f5;color:#4c4c4c;font-size:13px;line-height:1.45}
.kv-auth__notice--error{border-color:rgba(185,28,28,.18);background:#fff2f2;color:#991b1b}
.kv-auth__field{display:flex;flex-direction:column;gap:7px;margin-bottom:14px}
.kv-auth__field-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
.kv-auth__label{color:#3d3d3d;font-size:12px;font-weight:650}
.kv-auth__input{width:100%;height:52px;border:1px solid rgba(10,10,10,.16);border-radius:8px;background:#fff;padding:0 16px;color:#0a0a0a;font-size:14px;transition:border-color 160ms ease,box-shadow 160ms ease}
.kv-auth__input::placeholder{color:#969696}
.kv-auth__input:focus{border-color:#0a0a0a;box-shadow:0 0 0 3px rgba(10,10,10,.06);outline:none}
.kv-auth__password-wrap{position:relative}
.kv-auth__password-wrap .kv-auth__input{padding-right:68px}
.kv-auth__show{position:absolute;right:8px;top:50%;min-width:52px;height:36px;transform:translateY(-50%);border:0;background:transparent;color:#707070;font-size:12px;font-weight:650;cursor:pointer}
.kv-auth__check{display:flex;align-items:center;gap:9px;margin:4px 0 18px;color:#707070;font-size:13px;cursor:pointer}
.kv-auth__check input{width:17px;height:17px;accent-color:#0a0a0a}
.kv-auth__submit{width:100%;height:54px;border:0;border-radius:999px;background:#0e0e0e;color:#fff;font-size:14px;font-weight:650;cursor:pointer;transition:background 180ms ease,transform 180ms ease}
.kv-auth__submit:hover:not(:disabled){background:#e83a00;transform:translateY(-1px)}
.kv-auth__submit:disabled{opacity:.42;cursor:wait}
.kv-auth__switch{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:22px;padding-top:18px;border-top:1px solid rgba(10,10,10,.1);color:#707070;font-size:13px}
.kv-auth__link,.kv-auth__text-button{border:0;background:none;color:#0a0a0a;font-size:13px;font-weight:650;text-decoration:none;cursor:pointer}
.kv-auth__text-button:hover,.kv-auth__link:hover{color:#e83a00}
.kv-auth__footer{display:flex;align-items:center;justify-content:space-between;color:#8a8a8a;font-size:12px}
.kv-auth__footer a{color:inherit;text-decoration:none}
.kv-auth__footer a:hover{color:#0a0a0a}
.kv-auth__visual{position:relative;min-height:100svh;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;padding:34px clamp(28px,5vw,72px);isolation:isolate;background:radial-gradient(ellipse at 74% 30%,rgba(0,180,216,.26),transparent 46%),radial-gradient(ellipse at 26% 62%,rgba(232,58,0,.46),transparent 58%),linear-gradient(160deg,#15100e 0%,#0d0705 58%,#080706 100%);color:#fff}
.kv-auth__visual:before{content:"";position:absolute;z-index:-1;width:min(60vw,760px);aspect-ratio:1;right:-18%;top:9%;border:1px solid rgba(255,255,255,.14);border-radius:50%;box-shadow:0 0 0 42px rgba(255,255,255,.025),0 0 0 90px rgba(255,255,255,.018),inset 0 0 120px rgba(0,180,216,.1)}
.kv-auth__visual:after{content:"";position:absolute;z-index:-1;inset:0;background:linear-gradient(180deg,rgba(12,8,6,.22),transparent 38%,rgba(14,5,3,.62));pointer-events:none}
.kv-auth__visual-top{display:flex;justify-content:space-between;gap:16px;color:rgba(255,255,255,.7);font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase}
.kv-auth__visual-copy{position:relative;z-index:1;margin:auto 0;max-width:540px;padding:48px 0}
.kv-auth__visual-kicker{display:flex;align-items:center;gap:10px;margin:0 0 18px;color:rgba(255,255,255,.72);font-size:13px}
.kv-auth__visual-kicker:before{content:"";width:28px;height:2px;background:#e83a00}
.kv-auth__visual-title{display:block;margin:0;font-family:var(--font-display);font-size:clamp(54px,7vw,104px);font-weight:600;line-height:.86;letter-spacing:-.065em;text-wrap:balance}
.kv-auth__visual-note{max-width:34ch;margin:22px 0 0;color:rgba(255,255,255,.66);font-size:14px;line-height:1.6}
.kv-auth__wordmark{position:absolute;z-index:0;right:24px;bottom:18px;left:clamp(24px,5vw,72px);overflow:hidden;color:rgba(255,255,255,.075);font-family:var(--font-display);font-size:clamp(58px,11.5vw,176px);font-weight:800;line-height:.8;letter-spacing:-.07em;white-space:nowrap;pointer-events:none}
.kv-auth__otp{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin-bottom:18px}
.kv-auth__otp input{min-width:0;height:58px;border:1px solid rgba(10,10,10,.16);border-radius:8px;background:#fff;color:#0a0a0a;text-align:center;font-size:20px;font-weight:700;font-variant-numeric:tabular-nums}
.kv-auth :is(a,button,input):focus-visible{outline:2px solid #e83a00;outline-offset:3px}
@media(max-width:900px){.kv-auth{grid-template-columns:1fr;background:radial-gradient(ellipse at 88% 12%,rgba(0,180,216,.22),transparent 36%),radial-gradient(ellipse at 6% 44%,rgba(232,58,0,.42),transparent 52%),linear-gradient(160deg,#15100e 0%,#0d0705 56%,#080706 100%)}.kv-auth__form-panel{display:flex;flex-direction:column;gap:24px;min-height:100dvh;padding:max(20px,env(safe-area-inset-top)) clamp(20px,7vw,48px) max(16px,env(safe-area-inset-bottom));background:transparent;color:#fff}.kv-auth__brand{color:#fff}.kv-auth__brand-mark{border-color:rgba(255,255,255,.78)}.kv-auth__form-wrap{width:min(100%,440px);padding:clamp(22px,6vw,34px);border:1px solid rgba(255,255,255,.12);border-radius:14px;background:#fff;box-shadow:0 24px 70px rgba(0,0,0,.28)}.kv-auth__footer{color:rgba(255,255,255,.62)}.kv-auth__footer a:hover{color:#fff}.kv-auth__visual{display:none}.kv-auth__input{font-size:16px}.kv-auth__switch{gap:10px}}
@media(max-width:480px){.kv-auth__form-panel{padding-right:16px;padding-left:16px}.kv-auth__title{font-size:42px}.kv-auth__copy{margin-bottom:22px}.kv-auth__otp{gap:5px}.kv-auth__otp input{height:52px}.kv-auth__switch{flex-wrap:wrap}}
@media(max-width:360px){.kv-auth__form-panel{gap:16px}.kv-auth__form-wrap{padding:18px}.kv-auth__title{font-size:36px}.kv-auth__copy{margin:10px 0 16px}.kv-auth__field{gap:5px;margin-bottom:10px}.kv-auth__input{height:46px}.kv-auth__check{margin:2px 0 12px}.kv-auth__submit{height:48px}.kv-auth__switch{margin-top:16px;padding-top:14px}}
@media(prefers-reduced-motion:reduce){.kv-auth__input,.kv-auth__submit{transition:none}}
`;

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
    <main className="kv-auth selection:bg-[#0a0a0a] selection:text-white">
      <style>{AUTH_PAGE_CSS}</style>
      <section className="kv-auth__form-panel" aria-labelledby="signup-title">
        <Link to="/" className="kv-auth__brand" aria-label="Kitverse home">
          <span className="kv-auth__brand-mark" aria-hidden="true">
            <svg width="16" height="12" viewBox="0 0 28 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M2 14h24M6 14a8 8 0 0 1 16 0M14 2v3M5 6l2 2M23 6l-2 2" />
            </svg>
          </span>
          <span>KITVERSE</span>
        </Link>

        <div className="kv-auth__form-wrap">
          <div>
            <p className="kv-auth__eyebrow">
              {step === 'register' ? 'Member Registration' : 'Email Verification'}
            </p>
            <h1 id="signup-title" className="kv-auth__title">
              {step === 'register' ? 'Join Kitverse.' : 'Check your email.'}
            </h1>
            <p className="kv-auth__copy">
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
            <div role="alert" className="kv-auth__notice kv-auth__notice--error">
              {error}
            </div>
          )}

          {resendNotice && (
            <div role="status" className="kv-auth__notice">
              {resendNotice}
            </div>
          )}

          {step === 'register' ? (
            <form onSubmit={handleRegister}>
              <label className="kv-auth__field">
                <span className="kv-auth__label">Full name</span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Alex Mercer"
                  className="kv-auth__input"
                />
              </label>

              <label className="kv-auth__field">
                <span className="kv-auth__label">Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="kv-auth__input"
                />
              </label>

              <label className="kv-auth__field">
                <span className="kv-auth__label">Password</span>
                <div className="kv-auth__password-wrap">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="kv-auth__input"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="kv-auth__show"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </label>

              <button
                type="submit"
                disabled={isLoading}
                className="kv-auth__submit"
              >
                {isLoading ? 'Creating account…' : 'Create account'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerify}>
              <div className="kv-auth__otp">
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
                  />
                ))}
              </div>

              <button
                type="submit"
                disabled={isLoading || otp.length < 6}
                className="kv-auth__submit"
              >
                {isLoading ? 'Verifying…' : 'Verify and continue'}
              </button>

              <div className="kv-auth__switch">
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={isLoading}
                  className="kv-auth__text-button"
                >
                  Resend code
                </button>
                <button
                  type="button"
                  onClick={() => setStep('register')}
                  className="kv-auth__text-button"
                >
                  Change email
                </button>
              </div>
            </form>
          )}

          <div className="kv-auth__switch">
            <span>Already have an account?</span>
            <Link to={`/login${authQuery}`} className="kv-auth__link">Sign in →</Link>
          </div>
        </div>

        <div className="kv-auth__footer">
          <span>© 2026 KITVERSE</span>
          <Link to="/shop">Browse archive</Link>
        </div>
      </section>

      <aside className="kv-auth__visual" aria-label="Kitverse matchday studio">
        <div className="kv-auth__visual-top">
          <span>Kitverse / Studio</span>
          <span>26—27</span>
        </div>
        <div className="kv-auth__visual-copy">
          <p className="kv-auth__visual-kicker">Made for matchday</p>
          <strong className="kv-auth__visual-title">Wear your<br />colours.</strong>
          <p className="kv-auth__visual-note">
            Your club. Your kit. Ready for the next match.
          </p>
        </div>
        <div className="kv-auth__wordmark" aria-hidden="true">KITVERSE</div>
      </aside>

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
    </main>
  );
}
