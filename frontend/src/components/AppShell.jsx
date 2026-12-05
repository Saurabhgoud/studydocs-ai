import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api, clearSession, getUser } from '../services/api';
import {
  IconBot, IconCap, IconCards, IconClose, IconDashboard, IconDoc,
  IconLogout, IconMenu, IconNote, IconQuiz, IconSearch, IconSettings,
} from './icons.jsx';

const NAV = [
  { key: 'dashboard', label: 'Dashboard', icon: IconDashboard, path: '/dashboard' },
  { key: 'documents', label: 'My Documents', icon: IconDoc, path: '/documents' },
  { key: 'ai', label: 'AI Assistant', icon: IconBot, path: '/assistant' },
  { key: 'notes', label: 'My Notes', icon: IconNote, path: '/notes' },
  { key: 'quizzes', label: 'Quizzes & MCQs', icon: IconQuiz, path: '/quizzes' },
  { key: 'flashcards', label: 'Flashcards', icon: IconCards, path: '/flashcards' },
  { key: 'settings', label: 'Settings', icon: IconSettings, path: '/settings' },
];

export default function AppShell({ active, onSearchChange, initialSearch, searchPlaceholder, children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(getUser());
  const [drawer, setDrawer] = useState(false);
  const [query, setQuery] = useState(initialSearch || '');
  const [resendState, setResendState] = useState('idle');
  const [cooldown, setCooldown] = useState(0);
  const cooldownRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    api.me()
      .then((data) => {
        if (cancelled || !data?.user) return;
        localStorage.setItem('sd_user', JSON.stringify(data.user));
        setUser(data.user);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  useEffect(() => () => { if (cooldownRef.current) clearInterval(cooldownRef.current); }, []);

  function logout() {
    clearSession();
    navigate('/');
  }

  function handleNav(item) {
    setDrawer(false);
    if (location.pathname !== item.path) navigate(item.path);
  }

  function submitSearch(e) {
    e.preventDefault();
    if (onSearchChange) return;
    navigate('/documents', { state: { q: query } });
  }

  async function resendVerification() {
    if (resendState === 'sending' || cooldown > 0) return;
    setResendState('sending');
    try {
      await api.sendVerification();
      setResendState('sent');
      setCooldown(60);
      cooldownRef.current = setInterval(() => {
        setCooldown((c) => {
          if (c <= 1) {
            clearInterval(cooldownRef.current);
            return 0;
          }
          return c - 1;
        });
      }, 1000);
    } catch {
      setResendState('error');
    }
  }

  const initial = (user?.username || 'S').trim().charAt(0).toUpperCase();
  const showBanner = Boolean(user) && user.emailVerified === false;

  return (
    <div className="sd-shell">
      <div className={`sd-backdrop ${drawer ? 'show' : ''}`} onClick={() => setDrawer(false)} />
      <aside className={`sd-sidebar ${drawer ? 'open' : ''}`}>
        <div className="sd-brand">
          <span className="sd-brand-icon"><IconCap size={30} /></span>
          <span className="sd-brand-name">StudyDocs AI</span>
          <button className="sd-drawer-close" onClick={() => setDrawer(false)} aria-label="Close menu">
            <IconClose size={20} />
          </button>
        </div>
        <nav className="sd-nav">
          {NAV.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                className={`sd-nav-item ${active === item.key ? 'active' : ''}`}
                onClick={() => handleNav(item)}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="sd-side-foot">
          <button className="sd-nav-item sd-logout" onClick={logout}>
            <IconLogout size={20} />
            <span>Logout</span>
          </button>
        </div>
        <svg className="sd-wave" viewBox="0 0 264 120" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 70 C 60 30, 130 110, 200 70 C 230 55, 250 60, 264 66 L264 120 L0 120 Z" fill="#7c3aed" opacity="0.16" />
          <path d="M0 92 C 70 55, 150 120, 264 88 L264 120 L0 120 Z" fill="#7c3aed" opacity="0.22" />
        </svg>
      </aside>

      <div className="sd-main">
        {showBanner && (
          <div className="sd-verify-banner" role="alert">
            <span className="sd-verify-text">
              Your email address is not verified. Please verify it from the link sent to your inbox.
              {resendState === 'sent' && <strong> Verification email sent — please check your inbox.</strong>}
              {resendState === 'error' && <strong> Could not send the email. Please try again.</strong>}
            </span>
            <button
              className="sd-verify-btn"
              onClick={resendVerification}
              disabled={resendState === 'sending' || cooldown > 0}
            >
              {resendState === 'sending' ? 'Sending…' : cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend verification email'}
            </button>
          </div>
        )}
        <header className="sd-topbar">
          <button className="sd-hamburger" onClick={() => setDrawer(true)} aria-label="Open menu">
            <IconMenu size={22} />
          </button>
          <form className="sd-search" onSubmit={submitSearch}>
            <IconSearch size={18} />
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); onSearchChange?.(e.target.value); }}
              placeholder={searchPlaceholder || 'Search your documents...'}
              type="search"
            />
          </form>
          <div className="sd-userchip">
            <span className="sd-avatar">{initial}</span>
            <span className="sd-userchip-name">{user?.username}</span>
          </div>
        </header>
        <main className="sd-content">{children}</main>
      </div>
    </div>
  );
}
