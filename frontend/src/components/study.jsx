import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, clearSession, errMsg } from '../services/api';
import { IconTrash, IconUpload } from './icons.jsx';

export const GENERATING_LABELS = {
  summary: 'Generating summary… this can take a few seconds',
  notes: 'Generating notes… this can take a few seconds',
  mcqs: 'Generating quiz… this can take a few seconds',
  flashcards: 'Generating flashcards… this can take a few seconds',
};

export function LoadingBar({ label, slim = false }) {
  return (
    <div className={`sd-loading ${slim ? 'slim' : ''}`} role="status" aria-live="polite">
      <div className="sd-loading-track">
        <div className="sd-loading-fill" />
      </div>
      {label && <p className="sd-loading-label">{label}</p>}
    </div>
  );
}

export function isAuthError(err) {
  const msg = String(err?.message || '');
  return msg.includes('Login') || msg.includes('token');
}

export function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDate(value) {
  return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function timeAgo(value) {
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

export function useDocuments() {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    try {
      const data = await api.listDocuments();
      setDocuments(data.documents);
      setError('');
    } catch (err) {
      if (isAuthError(err)) {
        clearSession();
        navigate('/login');
        return;
      }
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => { reload(); }, [reload]);

  return { documents, loading, error, setError, reload };
}

export function RichText({ text }) {
  if (!text) return null;
  return (
    <div className="rich-text">
      {text.split('\n').map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="rt-gap" />;
        const clean = trimmed.replace(/\*\*(.+?)\*\*/g, '$1').replace(/^#{1,6}\s*/, '');
        if (/^#{1,6}\s/.test(trimmed)) return <h4 key={i}>{clean}</h4>;
        if (/^[-•*]\s/.test(trimmed)) return <div key={i} className="rt-li">• {clean.replace(/^[-•*]\s*/, '')}</div>;
        return <p key={i}>{clean}</p>;
      })}
    </div>
  );
}

export function FlashcardDeck({ items }) {
  const [flipped, setFlipped] = useState({});
  return (
    <div className="flash-grid">
      {items.map((card, i) => (
        <button
          key={i}
          className={`flash-card ${flipped[i] ? 'flipped' : ''}`}
          onClick={() => setFlipped((f) => ({ ...f, [i]: !f[i] }))}
        >
          <div className="flash-inner">
            <div className="flash-face flash-front">
              <span className="flash-tag">Question {i + 1}</span>
              <p>{card.front}</p>
              <small>Tap to reveal answer</small>
            </div>
            <div className="flash-face flash-back">
              <span className="flash-tag">Answer</span>
              <p>{card.back}</p>
              <small>Tap to flip back</small>
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}

export function McqList({ items }) {
  const [revealed, setRevealed] = useState({});
  const [picked, setPicked] = useState({});
  return (
    <div className="mcq-list">
      {items.map((q, i) => (
        <div className="card mcq-card" key={i}>
          <h4>{i + 1}. {q.question}</h4>
          <div className="mcq-options">
            {q.options.map((opt, j) => {
              const isPicked = picked[i] === j;
              const isAnswer = revealed[i] && q.answer === j;
              const isWrong = revealed[i] && isPicked && q.answer !== j;
              return (
                <button
                  key={j}
                  className={`mcq-option ${isAnswer ? 'correct' : ''} ${isWrong ? 'wrong' : ''} ${isPicked ? 'picked' : ''}`}
                  onClick={() => setPicked((p) => ({ ...p, [i]: j }))}
                >
                  {String.fromCharCode(65 + j)}. {opt}
                </button>
              );
            })}
          </div>
          {!revealed[i] ? (
            <button className="btn btn-outline btn-sm" onClick={() => setRevealed((r) => ({ ...r, [i]: true }))}>Show Answer</button>
          ) : (
            <div className="mcq-answer">
              <strong>Correct answer: {String.fromCharCode(65 + q.answer)}. {q.options[q.answer]}</strong>
              {q.explanation && <p>{q.explanation}</p>}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function DocPicker({ documents, selectedId, onSelect, flag, readyLabel, missingLabel }) {
  return (
    <div className="sd-picker">
      {documents.map((doc) => {
        const ready = flag ? Boolean(doc[flag]) : false;
        return (
          <button
            key={doc.id}
            className={`sd-pick-row ${selectedId === doc.id ? 'selected' : ''}`}
            onClick={() => onSelect(doc.id)}
          >
            <span className={`sd-file-icon ${doc.format.toLowerCase()}`}>{doc.format}</span>
            <span className="sd-pick-meta">
              <span className="sd-pick-title">{doc.title}</span>
              <span className="sd-pick-sub">{formatDate(doc.createdAt)} · {doc.wordCount.toLocaleString()} words</span>
            </span>
            {flag && (
              <span className={`sd-chip ${ready ? 'ready' : 'missing'}`}>{ready ? readyLabel : missingLabel}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function ChatPanel({ doc }) {
  const [messages, setMessages] = useState(doc.chat || []);
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, asking]);

  async function ask(e) {
    e.preventDefault();
    if (!question.trim() || asking) return;
    const q = question.trim();
    setQuestion('');
    setError('');
    setMessages((m) => [...m, { role: 'user', content: q, sources: [] }]);
    setAsking(true);
    try {
      const data = await api.chat(doc.id, q);
      setMessages((m) => [...m, { role: 'ai', content: data.answer, sources: data.sources }]);
    } catch (err) {
      setError(errMsg(err));
      setMessages((m) => m.slice(0, -1));
      setQuestion(q);
    } finally {
      setAsking(false);
    }
  }

  return (
    <div>
      {error && <div className="alert error">{error}</div>}
      <div className="chat-panel card">
        <div className="chat-messages">
          {messages.length === 0 && (
            <div className="chat-empty">
              <p>Ask anything about <strong>{doc.title}</strong>.</p>
              <p className="muted">Try: "Summarise the main idea", "What are the key definitions?", or ask about any topic from the document. Answers come with page references.</p>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`bubble ${m.role === 'user' ? 'user' : 'ai'}`}>
              <RichText text={m.content} />
              {m.role === 'ai' && m.sources?.length > 0 && (
                <small>Sources: {m.sources.join(' · ')}</small>
              )}
            </div>
          ))}
          {asking && <div className="bubble ai thinking">Thinking from your document…</div>}
          <div ref={chatEndRef} />
        </div>
        {asking && <LoadingBar slim label="Generating your answer…" />}
        <form className="chat-form" onSubmit={ask}>
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question about this document…"
            disabled={asking}
          />
          <button className="btn btn-primary" disabled={asking || !question.trim()}>Ask</button>
        </form>
      </div>
    </div>
  );
}

export function UploadBox({ onUploaded, onError }) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);

  async function handleFile(file) {
    if (!file) return;
    setUploading(true);
    try {
      const data = await api.uploadDocument(file);
      onUploaded?.(data.document);
    } catch (err) {
      onError?.(errMsg(err));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  return (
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
  );
}

export function DocCard({ doc, onDelete }) {
  return (
    <div className="sd-doc-card">
      <div className="doc-top">
        <span className={`format-badge ${doc.format.toLowerCase()}`}>{doc.format}</span>
        {onDelete && (
          <button className="sd-icon-btn" title="Delete document" onClick={(e) => onDelete(doc, e)}>
            <IconTrash size={17} />
          </button>
        )}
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
  );
}

const GENERATED_META = {
  notes: { flag: 'hasNotes', readyLabel: 'Notes ready', missingLabel: 'No notes yet' },
  mcqs: { flag: 'hasMcqs', readyLabel: 'Quiz ready', missingLabel: 'No quiz yet' },
  flashcards: { flag: 'hasFlashcards', readyLabel: 'Deck ready', missingLabel: 'No deck yet' },
};

export function GeneratedSection({ kind, title, description, emptyText, generateLabel }) {
  const navigate = useNavigate();
  const { documents, loading, error, setError, reload } = useDocuments();
  const [selectedId, setSelectedId] = useState(null);
  const [fullDoc, setFullDoc] = useState(null);
  const [docLoading, setDocLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const meta = GENERATED_META[kind];

  useEffect(() => {
    if (!selectedId && documents.length) setSelectedId(documents[0].id);
  }, [documents, selectedId]);

  const loadFull = useCallback(async (id) => {
    setDocLoading(true);
    try {
      const data = await api.getDocument(id);
      setFullDoc(data.document);
    } catch (err) {
      if (isAuthError(err)) {
        clearSession();
        navigate('/login');
        return;
      }
      setError(errMsg(err));
    } finally {
      setDocLoading(false);
    }
  }, [navigate, setError]);

  useEffect(() => {
    if (selectedId) loadFull(selectedId);
  }, [selectedId, loadFull]);

  async function generate() {
    if (!selectedId || generating) return;
    setError('');
    setGenerating(true);
    try {
      await api.generate(selectedId, kind);
      await loadFull(selectedId);
      await reload();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setGenerating(false);
    }
  }

  const content = fullDoc && fullDoc.id === selectedId ? fullDoc[kind] : null;
  const selectedDoc = documents.find((d) => d.id === selectedId) || null;

  return (
    <div>
      <div className="sd-page-head">
        <h1>{title}</h1>
        <p>{description}</p>
      </div>

      {error && <div className="alert error">{error}</div>}

      {loading ? (
        <p className="muted">Loading your documents…</p>
      ) : documents.length === 0 ? (
        <div className="sd-card sd-empty">
          <p>You have no documents yet. Upload your first PDF, Word file or text file to get started.</p>
          <Link className="btn btn-primary" to="/documents">Upload a Document</Link>
        </div>
      ) : (
        <div className="sd-split">
          <div className="sd-card sd-picker-card">
            <h2 className="sd-card-title">Choose a document</h2>
            <DocPicker
              documents={documents}
              selectedId={selectedId}
              onSelect={setSelectedId}
              flag={meta.flag}
              readyLabel={meta.readyLabel}
              missingLabel={meta.missingLabel}
            />
          </div>
          <div>
            {docLoading ? (
              <p className="muted">Loading…</p>
            ) : (
              <div>
                <div className="gen-head">
                  <p className="muted">
                    {content
                      ? `Generated on ${new Date(content.createdAt).toLocaleString('en-IN')} from "${selectedDoc?.title}". Saved with this document.`
                      : emptyText}
                  </p>
                  <button className="btn btn-primary" disabled={generating || !selectedId} onClick={generate}>
                    {generating ? 'Generating…' : content ? 'Regenerate' : generateLabel}
                  </button>
                </div>
                {generating && <LoadingBar label={GENERATING_LABELS[kind]} />}
                {content && kind === 'notes' && <div className="card gen-card"><RichText text={content.text} /></div>}
                {content && kind === 'mcqs' && <McqList items={content.items || []} />}
                {content && kind === 'flashcards' && <FlashcardDeck items={content.items || []} />}
                {!content && !generating && (
                  <div className="sd-card sd-empty">
                    <p>{emptyText}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
