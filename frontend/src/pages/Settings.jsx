import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, getUser, clearSession, errMsg } from '../services/api';
import AppShell from '../components/AppShell.jsx';
import { IconLogout } from '../components/icons.jsx';

export default function Settings() {
  const navigate = useNavigate();
  const user = getUser();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [pwBusy, setPwBusy] = useState(false);

  function logout() {
    clearSession();
    navigate('/');
  }

  async function changePassword(e) {
    e.preventDefault();
    setPwError('');
    setPwSuccess('');
    if (form.newPassword.length < 6) {
      setPwError('New password must be at least 6 characters.');
      return;
    }
    if (form.newPassword !== form.confirm) {
      setPwError('New password and confirm password do not match.');
      return;
    }
    setPwBusy(true);
    try {
      const data = await api.changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setPwSuccess(data.message || 'Password changed successfully.');
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      if (String(err.message).includes('Login') || String(err.message).includes('token')) {
        clearSession();
        navigate('/login');
        return;
      }
      setPwError(errMsg(err));
    } finally {
      setPwBusy(false);
    }
  }

  const initial = (user?.username || 'S').trim().charAt(0).toUpperCase();

  return (
    <AppShell active="settings">
      <div className="sd-settings-head">
        <h1>Settings</h1>
        <p>Your account details.</p>
      </div>

      <div className="sd-card sd-profile-card">
        <span className="sd-avatar sd-avatar-lg">{initial}</span>
        <div className="sd-profile-meta">
          <h2>{user?.username}</h2>
          <p>{user?.email}</p>
        </div>
      </div>

      <div className="sd-card sd-profile-rows">
        <div className="sd-profile-row">
          <span>Name</span>
          <strong>{user?.username}</strong>
        </div>
        <div className="sd-profile-row">
          <span>Email</span>
          <strong>{user?.email}</strong>
        </div>
        <div className="sd-profile-row">
          <span>Email verified</span>
          <strong>{user?.emailVerified ? 'Yes' : 'Not verified'}</strong>
        </div>
      </div>

      <div className="sd-card sd-password-card">
        <h3>Change Password</h3>
        <p className="sd-card-sub">Use a strong password that you do not use on other websites.</p>
        {pwSuccess && <div className="alert success">{pwSuccess}</div>}
        {pwError && <div className="alert error">{pwError}</div>}
        <form className="sd-form" onSubmit={changePassword}>
          <label>Current Password
            <input
              type="password"
              required
              value={form.currentPassword}
              onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
              placeholder="Your current password"
              autoComplete="current-password"
            />
          </label>
          <label>New Password
            <input
              type="password"
              required
              value={form.newPassword}
              onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
              placeholder="At least 6 characters"
              autoComplete="new-password"
            />
          </label>
          <label>Confirm New Password
            <input
              type="password"
              required
              value={form.confirm}
              onChange={(e) => setForm({ ...form, confirm: e.target.value })}
              placeholder="Repeat the new password"
              autoComplete="new-password"
            />
          </label>
          <button className="btn btn-primary" disabled={pwBusy}>
            {pwBusy ? 'Changing…' : 'Change Password'}
          </button>
        </form>
      </div>

      <div className="sd-card sd-session-card">
        <div>
          <h3>Session</h3>
          <p>Sign out of StudyDocs AI on this device.</p>
        </div>
        <button className="btn sd-logout-btn" onClick={logout}>
          <IconLogout size={18} /> Logout
        </button>
      </div>
    </AppShell>
  );
}
