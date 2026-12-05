import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api, clearSession, errMsg } from '../services/api';
import AppShell from '../components/AppShell.jsx';
import { FlashcardDeck, GENERATING_LABELS, LoadingBar, McqList, RichText } from '../components/study.jsx';
import { IconCards, IconChat, IconDoc, IconNote, IconQuiz } from '../components/icons.jsx';

const TABS = [
  { id: 'chat', label: 'AI Chat', icon: IconChat },
  { id: 'summary', label: 'Summary', icon: IconDoc },
  { id: 'notes', label: 'Notes', icon: IconNote },
  { id: 'mcqs', label: 'MCQs', icon: IconQuiz },
  { id: 'flashcards', label: 'Flashcards', icon: IconCards },
];

const TAB_TO_NAV = { chat: 'ai', summary: 'ai', notes: 'notes', mcqs: 'quizzes', flashcards: 'flashcards' };

export default function Workspace() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const paramTab = searchParams.get('tab');
  const [doc, setDoc] = useState(null);
  const [tab, setTab] = useState(TABS.some((t) => t.id === paramTab) ? paramTab : 'chat');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [generating, setGenerating] = useState('');
  const chatEndRef = useRef(null);

  async function load() {
    try {
      const data = await api.getDocument(id);
      setDoc(data.document);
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

  useEffect(() => { load(); }, [id]);

  useEffect(() => {
    if (paramTab && TABS.some((t) => t.id === paramTab)) setTab(paramTab);
  }, [paramTab]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [doc?.chat?.length, asking]);

  async function ask(e) {
    e.preventDefault();
    if (!question.trim() || asking) return;
    const q = question.trim();
    setQuestion('');
    setError('');
    setDoc((d) => ({ ...d, chat: [...(d.chat || []), { role: 'user', content: q, sources: [] }] }));
    setAsking(true);
    try {
      const data = await api.chat(id, q);
      setDoc((d) => ({
        ...d,
        questionsAsked: data.questionsAsked,
        chat: [...(d.chat || []), { role: 'ai', content: data.answer, sources: data.sources }],
      }));
    } catch (err) {
      setError(errMsg(err));
      setDoc((d) => ({ ...d, chat: (d.chat || []).slice(0, -1) }));
      setQuestion(q);
    } finally {
      setAsking(false);
    }
  }

  async function generate(kind) {
    setError('');
    setGenerating(kind);
    try {
      await api.generate(id, kind);
      await load();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setGenerating('');
    }
  }

  if (loading) {
    return (
      <AppShell active="ai">
        <p className="muted">Loading document…</p>
      </AppShell>
    );
  }

  if (!doc) {
    return (
      <AppShell active="ai">
        {error && <div className="alert error">{error}</div>}
        <p className="muted">Document not available. <Link to="/dashboard">Back to dashboard</Link></p>
      </AppShell>
    );
  }

  const generatedPanel = (kind, emptyText) => {
    const data = doc[kind];
    return (
      <div>
        <div className="gen-head">
          <p className="muted">{data ? `Generated on ${new Date(data.createdAt).toLocaleString('en-IN')}. Saved with this document.` : emptyText}</p>
          <button className="btn btn-primary" disabled={generating === kind} onClick={() => generate(kind)}>
            {generating === kind ? 'Generating…' : data ? 'Regenerate' : 'Generate Now'}
          </button>
        </div>
        {generating === kind && <LoadingBar label={GENERATING_LABELS[kind]} />}
        {data && kind === 'summary' && <div className="card gen-card"><RichText text={data.text} /></div>}
        {data && kind === 'notes' && <div className="card gen-card"><RichText text={data.text} /></div>}
        {data && kind === 'mcqs' && <McqList items={data.items || []} />}
        {data && kind === 'flashcards' && <FlashcardDeck items={data.items || []} />}
      </div>
    );
  };

  return (
    <AppShell active={TAB_TO_NAV[tab]}>
      <div className="sd-workspace">
        <Link className="back-link" to="/dashboard">← Back to dashboard</Link>
        <div className="doc-head">
          <span className={`format-badge ${doc.format.toLowerCase()}`}>{doc.format}</span>
          <h1>{doc.title}</h1>
          <div className="doc-meta">
            {doc.pageCount ? <span>{doc.pageCount} pages</span> : null}
            <span>{doc.wordCount.toLocaleString()} words</span>
            <span>{doc.questionsAsked} questions asked</span>
          </div>
        </div>

        {error && <div className="alert error">{error}</div>}

        <div className="tabs">
          {TABS.map((t) => {
            const TabIcon = t.icon;
            return (
              <button key={t.id} className={`tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
                <TabIcon size={16} /> {t.label}
              </button>
            );
          })}
        </div>

        {tab === 'chat' && (
          <div className="chat-panel card">
            <div className="chat-messages">
              {(doc.chat || []).length === 0 && (
                <div className="chat-empty">
                  <p>Ask anything about <strong>{doc.title}</strong>.</p>
                  <p className="muted">Try: "Summarise the main idea", "What are the key definitions?", or ask about any topic from the document. Answers come with page references.</p>
                </div>
              )}
              {(doc.chat || []).map((m, i) => (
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
        )}

        {tab === 'summary' && generatedPanel('summary', 'No summary yet. Generate a section-wise summary of this document.')}
        {tab === 'notes' && generatedPanel('notes', 'No notes yet. Generate organised study notes from this document.')}
        {tab === 'mcqs' && generatedPanel('mcqs', 'No MCQs yet. Generate 10 practice questions with an answer key.')}
        {tab === 'flashcards' && generatedPanel('flashcards', 'No flashcards yet. Generate a revision deck from this document.')}
      </div>
    </AppShell>
  );
}
