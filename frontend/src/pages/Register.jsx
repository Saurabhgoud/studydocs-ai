import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, saveSession, errMsg } from '../services/api';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const data = await api.register({ username: form.username, email: form.email, password: form.password });
      saveSession(data.token, data.user);
      navigate('/dashboard');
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
        <h1>Create your account</h1>
        <p className="auth-sub">Start learning from your documents in minutes — free.</p>
        {error && <div className="alert error">{error}</div>}
        <form onSubmit={submit}>
          <label>Full name
            <input type="text" required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="Your name" />
          </label>
          <label>Email
            <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
          </label>
          <label>Password
            <input type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 6 characters" />
          </label>
          <label>Confirm password
            <input type="password" required value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} placeholder="Repeat your password" />
          </label>
          <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Creating account…' : 'Create Account'}</button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Login</Link></p>
      </div>
    </div>
  );
}
