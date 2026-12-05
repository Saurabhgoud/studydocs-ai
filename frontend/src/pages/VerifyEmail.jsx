import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, errMsg, getToken } from '../services/api';

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState(token ? 'verifying' : 'error');
  const [message, setMessage] = useState(token ? '' : 'This verification link is invalid. Please request a new one.');
  const calledRef = useRef(false);

  useEffect(() => {
    if (!token || calledRef.current) return;
    calledRef.current = true;
    api.verifyEmail(token)
      .then((data) => {
        setStatus('success');
        setMessage(data.message || 'Email verified successfully.');
        if (getToken()) {
          try {
            const raw = localStorage.getItem('sd_user');
            if (raw) {
              const user = JSON.parse(raw);
              user.emailVerified = true;
              localStorage.setItem('sd_user', JSON.stringify(user));
            }
          } catch { /* ignore */ }
        }
      })
      .catch((err) => {
        setStatus('error');
        setMessage(errMsg(err));
      });
  }, [token]);

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <Link className="logo auth-logo" to="/">📖 StudyDocs <span>AI</span></Link>
        <h1>{status === 'success' ? 'Email verified' : 'Verify your email'}</h1>
        <p className="auth-sub">
          {status === 'verifying' && 'Verifying your email address…'}
          {status === 'success' && 'Your email address is verified. The warning banner will no longer appear in the app.'}
          {status === 'error' && 'We could not verify your email address.'}
        </p>

        {status === 'success' && <div className="alert success">{message}</div>}
        {status === 'error' && <div className="alert error">{message}</div>}

        {status !== 'verifying' && (
          getToken()
            ? <Link className="btn btn-primary btn-block" to="/dashboard">Go to Dashboard</Link>
            : <Link className="btn btn-primary btn-block" to="/login">Go to Login</Link>
        )}
        {status === 'error' && (
          <p className="auth-switch">You can request a fresh verification link from the banner inside the app after logging in.</p>
        )}
      </div>
    </div>
  );
}
