import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api, getUser, clearSession, errMsg } from '../services/api';
import AppShell from '../components/AppShell.jsx';
import { LoadingBar } from '../components/study.jsx';
import {
  IconArrowRight, IconCap, IconCards, IconChat, IconDoc, IconRocket, IconSparkle, IconTrash, IconTrophy, IconUpload,
} from '../components/icons.jsx';

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function timeAgo(value) {
  const seconds = Math.floor((Date.now() - new Date(value).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return days === 1 ? '1 day ago' : `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return months === 1 ? '1 month ago' : `${months} months ago`;
  const years = Math.floor(months / 12);
  return years === 1 ? '1 year ago' : `${years} years ago`;
}

const STAT_CARDS = [
  { key: 'documents', label: 'Documents', icon: IconDoc, soft: 'violet' },
  { key: 'questionsAsked', label: 'AI Questions', icon: IconChat, soft: 'green' },
  { key: 'mcqSets', label: 'Quizzes', icon: IconTrophy, soft: 'orange' },
  { key: 'flashcardDecks', label: 'Flashcards', icon: IconCards, soft: 'blue' },
];

const QUICK_ACTIONS = [
  { tab: 'chat', label: 'Ask AI Questions', icon: IconChat, soft: 'violet' },
  { tab: 'summary', label: 'Generate Summary', icon: IconDoc, soft: 'blue' },
  { tab: 'mcqs', label: 'Create Quiz', icon: IconTrophy, soft: 'orange' },
  { tab: 'flashcards', label: 'Make Flashcards', icon: IconCards, soft: 'pink' },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getUser();
  const fileRef = useRef(null);
  const [documents, setDocuments] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState(location.state?.q || '');

  async function load() {
    try {
      const [docs, st] = await Promise.all([api.listDocuments(), api.getStats()]);
      setDocuments(docs.documents);
      setStats(st.stats);
    } catch (err) {
      if (String(err.message).includes('Login') || String(err.message).includes('token')) {
        clearSession();
        navigate('/login');
        return;
      }
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (location.state?.q) setQuery(location.state.q);
  }, [location.state]);

  useEffect(() => {
    if (loading) return;
    const target = location.hash === '#documents' ? 'sd-documents' : location.hash === '#upload' ? 'sd-upload' : null;
    if (target) {
      const t = setTimeout(() => document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' }), 80);
      return () => clearTimeout(t);
    }
  }, [location.hash, loading]);

  async function handleFile(file) {
    if (!file) return;
    setError('');
    setNotice('');
    setUploading(true);
    try {
      const data = await api.uploadDocument(file);
      setNotice(`"${data.document.title}" is ready. Open it to chat, summarise and generate study material.`);
      await load();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  async function remove(doc, e) {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm(`Delete "${doc.title}" permanently?`)) return;
    try {
      await api.deleteDocument(doc.id);
      await load();
    } catch (err) {
      setError(errMsg(err));
    }
  }

  const latest = documents[0] || null;
  const filtered = query.trim()
    ? documents.filter((d) => d.title.toLowerCase().includes(query.trim().toLowerCase()))
    : documents;
  const recent = filtered.slice(0, 3);

  function scrollToUpload() {
    document.getElementById('sd-upload')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function goWorkspace(tab) {
    if (latest) {
      navigate(tab ? `/documents/${latest.id}?tab=${tab}` : `/documents/${latest.id}`);
    } else {
      scrollToUpload();
    }
  }

  const enriched = documents.filter((d) => d.hasSummary || d.hasNotes || d.hasMcqs || d.hasFlashcards).length;
  const enrichedPct = documents.length ? Math.round((enriched / documents.length) * 100) : 0;
  const ringR = 52;
  const ringC = 2 * Math.PI * ringR;

  const progressRows = stats ? [
    { label: 'Documents', value: stats.documents, color: '#7c3aed' },
    { label: 'Summaries', value: stats.summaries, color: '#0ea5e9' },
    { label: 'Notes', value: stats.notesGenerated, color: '#14b8a6' },
    { label: 'Quizzes', value: stats.mcqSets, color: '#f59e0b' },
    { label: 'Flashcards', value: stats.flashcardDecks, color: '#2563eb' },
  ] : [];
  const progressMax = Math.max(1, ...progressRows.map((r) => r.value));

  return (
    <AppShell
      active="dashboard"
      onSearchChange={setQuery}
      initialSearch={location.state?.q || ''}
    >
      <section className="sd-banner">
        <div className="sd-banner-text">
          <h1>Welcome back, {user?.username}! 👋</h1>
          <p>Keep learning, explore more and achieve your goals.</p>
          <button className="btn sd-banner-btn" onClick={() => goWorkspace()}>
            Continue Learning <IconArrowRight size={17} />
          </button>
        </div>
        <div className="sd-banner-art" aria-hidden="true">
          <div className="sd-banner-books">
            <span className="sd-book b1" />
            <span className="sd-book b2" />
            <span className="sd-book b3" />
            <span className="sd-cap"><IconCap size={44} /></span>
          </div>
        </div>
      </section>

      {error && <div className="alert error">{error}</div>}
      {notice && <div className="alert success">{notice}</div>}

      <section className="sd-stats">
        {STAT_CARDS.map((s) => {
          const Icon = s.icon;
          return (
            <div className="sd-stat-card" key={s.key}>
              <span className={`sd-stat-icon ${s.soft}`}><Icon size={22} /></span>
              <div className="sd-stat-value">{stats ? stats[s.key] : '–'}</div>
              <div className="sd-stat-label">{s.label}</div>
            </div>
          );
        })}
      </section>

      <section className="sd-row">
        <div className="sd-card sd-study" id="sd-upload">
          <h2 className="sd-card-title"><IconSparkle size={19} /> AI Study Space</h2>
          <p className="sd-card-sub">Upload a document or choose from your library</p>
          <div
            className={`sd-drop ${dragging ? 'dragging' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files?.[0]); }}
          >
            <span className="sd-drop-icon"><IconUpload size={40} /></span>
            <p className="sd-drop-main">{uploading ? 'Reading your document…' : 'Drag & Drop your file here'}</p>
            <p className="sd-drop-or">or</p>
            <button className="btn sd-choose-btn" disabled={uploading} onClick={() => fileRef.current?.click()}>
              {uploading ? 'Processing…' : 'Choose File'}
            </button>
            <p className="sd-drop-note">Supports: PDF, DOCX, TXT (Max 10MB)</p>
            {uploading && <LoadingBar slim label="Uploading and reading your document… this can take a few seconds" />}
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.docx,.txt"
              hidden
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </div>
        </div>

        <div className="sd-card sd-quick">
          <h2 className="sd-card-title">Quick Actions</h2>
          <div className="sd-quick-list">
            {QUICK_ACTIONS.map((a) => {
              const Icon = a.icon;
              return (
                <button key={a.tab} className={`sd-quick-item ${a.soft}`} onClick={() => goWorkspace(a.tab)}>
                  <span className="sd-quick-icon"><Icon size={20} /></span>
                  <span className="sd-quick-label">{a.label}</span>
                  <IconArrowRight size={17} />
                </button>
              );
            })}
          </div>
          {!latest && !loading && <p className="sd-card-sub sd-quick-hint">Upload your first document to use these tools.</p>}
        </div>
      </section>

      <section className="sd-row">
        <div className="sd-card">
          <div className="sd-card-head">
            <h2 className="sd-card-title">Recent Documents</h2>
            <button className="sd-viewall" onClick={() => navigate('/documents')}>
              View All <IconArrowRight size={14} />
            </button>
          </div>
          {loading ? (
            <p className="muted">Loading your documents…</p>
          ) : recent.length === 0 ? (
            <p className="muted">{query ? 'No documents match your search.' : 'No documents yet. Upload one to get started.'}</p>
          ) : (
            <div className="sd-recent-list">
              {recent.map((doc) => (
                <Link className="sd-recent-item" key={doc.id} to={`/documents/${doc.id}`}>
                  <span className={`sd-file-icon ${doc.format.toLowerCase()}`}>{doc.format}</span>
                  <span className="sd-recent-meta">
                    <span className="sd-recent-title">{doc.title}</span>
                    <span className="sd-recent-time">Uploaded {timeAgo(doc.createdAt)}</span>
                  </span>
                  <IconArrowRight size={16} />
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="sd-card">
          <div className="sd-card-head">
            <h2 className="sd-card-title">Your Learning Progress</h2>
          </div>
          <div className="sd-progress-wrap">
            <div className="sd-ring-box">
              <svg className="sd-ring" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r={ringR} className="sd-ring-bg" />
                <circle
                  cx="60" cy="60" r={ringR} className="sd-ring-fg"
                  strokeDasharray={ringC}
                  strokeDashoffset={ringC - (ringC * enrichedPct) / 100}
                />
              </svg>
              <div className="sd-ring-center">
                <strong>{enrichedPct}%</strong>
                <span>Overall Progress</span>
              </div>
            </div>
            <div className="sd-progress-rows">
              {progressRows.map((r) => (
                <div className="sd-progress-row" key={r.label}>
                  <span className="sd-dot" style={{ background: r.color }} />
                  <span className="sd-progress-label">{r.label}</span>
                  <span className="sd-progress-bar"><span style={{ width: `${Math.max(r.value ? 8 : 0, (r.value / progressMax) * 100)}%`, background: r.color }} /></span>
                  <strong>{r.value}</strong>
                </div>
              ))}
            </div>
          </div>
          <p className="sd-progress-note">
            {documents.length
              ? `${enriched} of ${documents.length} documents have AI study material (summary, notes, quiz or flashcards).`
              : 'Upload a document and generate study material to start your progress.'}
          </p>
        </div>
      </section>

      <section id="sd-documents" className="sd-docs-section">
        <div className="sd-card-head">
          <h2 className="sd-card-title">My Documents</h2>
          {query && <span className="muted">Showing results for “{query}”</span>}
        </div>
        {loading ? (
          <p className="muted">Loading your documents…</p>
        ) : filtered.length === 0 ? (
          <div className="sd-card sd-empty">
            <p>{query ? `No documents match “${query}”.` : 'No documents yet. Upload your first PDF, Word file or text file to start learning with AI.'}</p>
          </div>
        ) : (
          <div className="sd-doc-grid">
            {filtered.map((doc) => (
              <div className="sd-doc-card" key={doc.id}>
                <div className="doc-top">
                  <span className={`format-badge ${doc.format.toLowerCase()}`}>{doc.format}</span>
                  <button className="sd-icon-btn" title="Delete document" onClick={(e) => remove(doc, e)}>
                    <IconTrash size={17} />
                  </button>
                </div>
                <h3 className="doc-title">{doc.title}</h3>
                <div className="doc-meta">
                  <span>{formatSize(doc.size)}</span>
                  {doc.pageCount ? <span>{doc.pageCount} pages</span> : null}
                  <span>{doc.wordCount.toLocaleString()} words</span>
                  <span>{formatDate(doc.createdAt)}</span>
                </div>
                <div className="doc-badges">
                  {doc.hasSummary && <span>Summary</span>}
                  {doc.hasNotes && <span>Notes</span>}
                  {doc.hasMcqs && <span>MCQs</span>}
                  {doc.hasFlashcards && <span>Flashcards</span>}
                  {doc.questionsAsked > 0 && <span>{doc.questionsAsked} questions</span>}
                </div>
                <Link className="btn sd-open-btn" to={`/documents/${doc.id}`}>Open Workspace</Link>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="sd-journey">
        <span className="sd-journey-icon"><IconRocket size={30} /></span>
        <div className="sd-journey-text">
          <h3>Continue Your Learning Journey</h3>
          <p>Explore more features and enhance your study experience.</p>
        </div>
        <button className="btn sd-banner-btn" onClick={() => goWorkspace()}>
          {latest ? 'Open Latest Document' : 'Upload a Document'} <IconArrowRight size={17} />
        </button>
      </section>
    </AppShell>
  );
}
