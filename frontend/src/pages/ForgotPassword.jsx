import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errMsg } from '../services/api';

export default function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function sendOtp(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);
    try {
      const data = await api.forgotPassword({ email });
      setInfo(data.message);
      setStep(2);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  async function reset(e) {
    e.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(otp.trim())) {
      setError('Please enter the 6-digit code sent to your email.');
      return;
    }
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirm) {
      setError('New password and confirm password do not match.');
      return;
    }
    setBusy(true);
    try {
      const data = await api.resetPassword({ email, otp: otp.trim(), newPassword });
      setInfo(data.message);
      setStep(3);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <Link className="logo auth-logo" to="/">📖 StudyDocs <span>AI</span></Link>
        <h1>Forgot password</h1>
        <p className="auth-sub">
          {step === 1 && 'Enter your account email and we will send you a 6-digit reset code.'}
          {step === 2 && `Enter the 6-digit code sent to ${email} and choose a new password.`}
          {step === 3 && 'Your password has been reset.'}
        </p>

        {info && <div className="alert success">{info}</div>}
        {error && <div className="alert error">{error}</div>}

        {step === 1 && (
          <form onSubmit={sendOtp}>
            <label>Email
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </label>
            <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Sending…' : 'Send OTP'}</button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={reset}>
            <label>6-digit code
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="Enter the code"
              />
            </label>
            <label>New password
              <input type="password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="At least 6 characters" />
            </label>
            <label>Confirm new password
              <input type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repeat the new password" />
            </label>
            <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Resetting…' : 'Reset Password'}</button>
            <p className="auth-switch">
              Did not get the code?{' '}
              <button type="button" className="auth-link-btn" onClick={() => { setStep(1); setOtp(''); }}>
                Send a new code
              </button>
            </p>
          </form>
        )}

        {step === 3 && (
          <Link className="btn btn-primary btn-block" to="/login">Go to Login</Link>
        )}

        <p className="auth-switch">Remember your password? <Link to="/login">Back to Login</Link></p>
      </div>
    </div>
  );
}
