import React, { useEffect, useState } from 'react';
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
.kv-auth__recovery-dialog{width:min(440px,calc(100vw - 32px));max-width:calc(100vw - 32px);max-height:calc(100dvh - 32px);padding:clamp(20px,5vw,32px);border-radius:16px}
.kv-auth__otp{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin-bottom:18px}
.kv-auth__otp input{min-width:0;height:58px;border:1px solid rgba(10,10,10,.16);border-radius:8px;background:#fff;color:#0a0a0a;text-align:center;font-size:20px;font-weight:700;font-variant-numeric:tabular-nums}
.kv-auth :is(a,button,input):focus-visible{outline:2px solid #e83a00;outline-offset:3px}
@media(max-width:900px){.kv-auth{grid-template-columns:1fr;background:radial-gradient(ellipse at 88% 12%,rgba(0,180,216,.22),transparent 36%),radial-gradient(ellipse at 6% 44%,rgba(232,58,0,.42),transparent 52%),linear-gradient(160deg,#15100e 0%,#0d0705 56%,#080706 100%)}.kv-auth__form-panel{display:flex;flex-direction:column;gap:24px;min-height:100dvh;padding:max(20px,env(safe-area-inset-top)) clamp(20px,7vw,48px) max(16px,env(safe-area-inset-bottom));background:transparent;color:#fff}.kv-auth__brand{color:#fff}.kv-auth__brand-mark{border-color:rgba(255,255,255,.78)}.kv-auth__form-wrap{width:min(100%,440px);padding:clamp(22px,6vw,34px);border:1px solid rgba(255,255,255,.12);border-radius:14px;background:#fff;box-shadow:0 24px 70px rgba(0,0,0,.28)}.kv-auth__footer{color:rgba(255,255,255,.62)}.kv-auth__footer a:hover{color:#fff}.kv-auth__visual{display:none}.kv-auth__input{font-size:16px}.kv-auth__switch{gap:10px}.kv-auth__recovery-dialog{max-height:calc(100dvh - 24px)}}
@media(max-width:480px){.kv-auth__form-panel{padding-right:16px;padding-left:16px}.kv-auth__title{font-size:42px}.kv-auth__copy{margin-bottom:22px}.kv-auth__otp{gap:5px}.kv-auth__otp input{height:52px}.kv-auth__switch{flex-wrap:wrap}.kv-auth__recovery-dialog{width:calc(100vw - 24px);max-width:calc(100vw - 24px);max-height:calc(100dvh - 24px);padding:22px 18px;border-radius:14px}}
@media(max-width:360px){.kv-auth__form-panel{gap:16px}.kv-auth__form-wrap{padding:18px}.kv-auth__title{font-size:36px}.kv-auth__copy{margin:10px 0 16px}.kv-auth__field{gap:5px;margin-bottom:10px}.kv-auth__input{height:46px}.kv-auth__check{margin:2px 0 12px}.kv-auth__submit{height:48px}.kv-auth__switch{margin-top:16px;padding-top:14px}.kv-auth__recovery-dialog{padding:18px 16px}}
@media(prefers-reduced-motion:reduce){.kv-auth__input,.kv-auth__submit{transition:none}}
`;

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
    <main className="kv-auth selection:bg-[#0a0a0a] selection:text-white">
      <style>{AUTH_PAGE_CSS}</style>
      <section className="kv-auth__form-panel" aria-labelledby="login-title">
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
            <p className="kv-auth__eyebrow">Member access</p>
            <h1 id="login-title" className="kv-auth__title">
              Welcome back.
            </h1>
            <p className="kv-auth__copy">
              {returnToCheckout
                ? 'Sign in to continue to express checkout.'
                : 'Your kits, orders and saved details, all in one place.'}
            </p>
          </div>

          {error && (
            <div role="alert" className="kv-auth__notice kv-auth__notice--error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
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
              <div className="kv-auth__field-head">
                <span className="kv-auth__label">Password</span>
                <button
                  type="button"
                  onClick={() => {
                    setForgotEmail(email);
                    setShowForgotModal(true);
                  }}
                  className="kv-auth__text-button"
                >
                  Forgot password?
                </button>
              </div>
              <div className="kv-auth__password-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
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

            <label className="kv-auth__check">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Keep me signed in on this device</span>
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="kv-auth__submit"
            >
              {isLoading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="kv-auth__switch">
            <span>New to Kitverse?</span>
            <Link to={`/signup${authQuery}`} className="kv-auth__link">Create account →</Link>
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

      {showForgotModal && (
        <Modal label="Reset Password" className="kv-auth__recovery-dialog w-[min(440px,92vw)] p-6 sm:p-8" onClose={() => setShowForgotModal(false)}>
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
    </main>
  );
}
