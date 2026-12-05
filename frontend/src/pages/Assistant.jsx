import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, clearSession, errMsg } from '../services/api';
import AppShell from '../components/AppShell.jsx';
import { ChatPanel, DocPicker, isAuthError, useDocuments } from '../components/study.jsx';

export default function Assistant() {
  const navigate = useNavigate();
  const { documents, loading, error, setError } = useDocuments();
  const [selectedId, setSelectedId] = useState(null);
  const [fullDoc, setFullDoc] = useState(null);
  const [docLoading, setDocLoading] = useState(false);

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

  return (
    <AppShell active="ai">
      <div className="sd-page-head">
        <h1>AI Assistant</h1>
        <p>Pick a document and ask questions about it. Answers are based only on your document and come with page references.</p>
      </div>

      {error && <div className="alert error">{error}</div>}

      {loading ? (
        <p className="muted">Loading your documents…</p>
      ) : documents.length === 0 ? (
        <div className="sd-card sd-empty">
          <p>You have no documents yet. Upload a document first, then come back here to chat with it.</p>
          <Link className="btn btn-primary" to="/documents">Upload a Document</Link>
        </div>
      ) : (
        <div className="sd-split">
          <div className="sd-card sd-picker-card">
            <h2 className="sd-card-title">Choose a document</h2>
            <DocPicker documents={documents} selectedId={selectedId} onSelect={setSelectedId} />
          </div>
          <div>
            {docLoading || !fullDoc ? (
              <p className="muted">Loading document…</p>
            ) : (
              <ChatPanel key={fullDoc.id} doc={fullDoc} />
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
