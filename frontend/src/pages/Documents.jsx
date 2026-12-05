import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api, errMsg } from '../services/api';
import AppShell from '../components/AppShell.jsx';
import { DocCard, UploadBox, useDocuments } from '../components/study.jsx';
import { IconSparkle } from '../components/icons.jsx';

export default function Documents() {
  const location = useLocation();
  const { documents, loading, error, setError, reload } = useDocuments();
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState(location.state?.q || '');

  useEffect(() => {
    if (location.state?.q) setQuery(location.state.q);
  }, [location.state]);

  async function remove(doc, e) {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm(`Delete "${doc.title}" permanently?`)) return;
    try {
      await api.deleteDocument(doc.id);
      await reload();
    } catch (err) {
      setError(errMsg(err));
    }
  }

  const filtered = query.trim()
    ? documents.filter((d) => d.title.toLowerCase().includes(query.trim().toLowerCase()))
    : documents;

  return (
    <AppShell active="documents" onSearchChange={setQuery} initialSearch={location.state?.q || ''}>
      <div className="sd-page-head">
        <h1>My Documents</h1>
        <p>All your uploaded documents in one place. Open any document to chat, summarise and generate study material.</p>
      </div>

      {error && <div className="alert error">{error}</div>}
      {notice && <div className="alert success">{notice}</div>}

      <div className="sd-card sd-study">
        <h2 className="sd-card-title"><IconSparkle size={19} /> AI Study Space</h2>
        <p className="sd-card-sub">Upload a document or choose from your library</p>
        <UploadBox
          onUploaded={async (doc) => {
            setError('');
            setNotice(`"${doc.title}" is ready. Open it to chat, summarise and generate study material.`);
            await reload();
          }}
          onError={(msg) => { setNotice(''); setError(msg); }}
        />
      </div>

      <section className="sd-docs-section">
        <div className="sd-card-head">
          <h2 className="sd-card-title">All Documents</h2>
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
              <DocCard key={doc.id} doc={doc} onDelete={remove} />
            ))}
          </div>
        )}
      </section>
    </AppShell>
  );
}
