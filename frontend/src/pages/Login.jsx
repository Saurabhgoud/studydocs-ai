import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, saveSession, errMsg } from '../services/api';

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const data = await api.login(form);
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
        <h1>Welcome back</h1>
        <p className="auth-sub">Login to continue learning from your documents.</p>
        {error && <div className="alert error">{error}</div>}
        <form onSubmit={submit}>
          <label>Email
            <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
          </label>
          <label>Password
            <input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Your password" />
          </label>
          <p className="auth-forgot"><Link to="/forgot-password">Forgot password?</Link></p>
          <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Logging in…' : 'Login'}</button>
        </form>
        <p className="auth-switch">New to StudyDocs AI? <Link to="/register">Create an account</Link></p>
      </div>
    </div>
  );
}
