import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getUser } from '../services/api';

const FEATURES = [
  { icon: '💬', title: 'AI Document Chat', text: 'Ask questions about your document and get clear answers grounded in its content, with page references.' },
  { icon: '📝', title: 'Smart Summaries', text: 'Turn long chapters into clean, section-wise summaries with the key takeaways highlighted.' },
  { icon: '📚', title: 'AI Study Notes', text: 'Generate organised notes with definitions and a quick-revision section, straight from your material.' },
  { icon: '🎯', title: 'MCQ Generator', text: 'Create practice questions with four options, an answer key and explanations for every answer.' },
  { icon: '🃏', title: 'Flashcards', text: 'Build flashcard decks from any document and revise faster with active recall.' },
  { icon: '📈', title: 'Progress Tracking', text: 'See your documents, questions asked and study material generated, all in one dashboard.' },
];

const STEPS = [
  { n: '1', title: 'Upload your document', text: 'Drop in a PDF, Word document or text file. StudyDocs AI reads and organises it in seconds.' },
  { n: '2', title: 'Learn with AI', text: 'Chat with the document, or generate a summary, notes, MCQs and flashcards in one click.' },
  { n: '3', title: 'Revise and remember', text: 'Revisit your saved material any time and track how your learning grows.' },
];

const TECH_GROUPS = [
  {
    layer: 'Frontend',
    items: [
      { badge: 'Re', name: 'React 19', text: 'Component-based UI powering the landing page, dashboard and document workspace.' },
      { badge: 'Ro', name: 'React Router', text: 'Client-side routing with protected routes for the dashboard and workspace.' },
      { badge: 'Vi', name: 'Vite', text: 'Build tool and dev server that produces the optimized production bundle.' },
      { badge: 'Cs', name: 'Modern CSS', text: 'Hand-written responsive styling with custom properties, grid, flexbox and scroll animations — no CSS framework.' },
    ],
  },
  {
    layer: 'Backend',
    items: [
      { badge: 'No', name: 'Node.js', text: 'JavaScript runtime running the API server.' },
      { badge: 'Ex', name: 'Express.js', text: 'REST API for authentication, document management and AI generation endpoints.' },
      { badge: 'Mo', name: 'MongoDB', text: 'Stores users, extracted document text, text chunks and generated study material.' },
      { badge: 'Mg', name: 'Mongoose', text: 'Schema modeling, validation and querying on top of MongoDB.' },
      { badge: 'At', name: 'MongoDB Atlas', text: 'Managed cloud database hosting the production data.' },
      { badge: 'JW', name: 'JSON Web Tokens', text: 'Stateless auth tokens issued at login and verified on every protected route.' },
      { badge: 'Bc', name: 'bcryptjs', text: 'Salted password hashing, so credentials are never stored in plain text.' },
      { badge: 'Mu', name: 'Multer', text: 'Multipart file uploads handled in memory, up to 10 MB per document.' },
      { badge: 'Ra', name: 'Express Rate Limit', text: 'Throttles the auth and AI endpoints to prevent abuse.' },
      { badge: 'Co', name: 'CORS', text: 'Controls which origins are allowed to call the API.' },
    ],
  },
  {
    layer: 'AI & Document Intelligence',
    items: [
      { badge: 'Ge', name: 'Google Gemini AI', text: 'Generates chat answers, summaries, notes, MCQs and flashcards through the @google/genai SDK, with automatic model fallback for reliability.' },
      { badge: 'Pd', name: 'unpdf', text: 'Extracts text from PDFs page by page, which is what makes page-level citations possible.' },
      { badge: 'Ma', name: 'mammoth', text: 'Extracts clean raw text from Word (DOCX) documents.' },
      { badge: 'Rg', name: 'RAG-Style Retrieval', text: 'Documents are split into overlapping chunks; keyword scoring retrieves the most relevant passages and grounds every Gemini answer in the source text.' },
    ],
  },
  {
    layer: 'Cloud & Deployment',
    items: [
      { badge: 'Ve', name: 'Vercel Serverless', text: 'The Express API runs as serverless functions with a 60-second limit, served alongside the statically built React app.' },
      { badge: 'Rs', name: 'REST Architecture', text: 'Clean JSON APIs keep the React frontend and the Express backend fully decoupled.' },
      { badge: 'En', name: 'dotenv', text: 'Environment-based configuration keeps secrets such as API keys on the server only.' },
    ],
  },
];

const PIPELINE = [
  { n: '1', title: 'Upload', text: 'PDF, DOCX or TXT up to 10 MB, received in memory by Multer.' },
  { n: '2', title: 'Extract', text: 'unpdf reads PDFs page by page; mammoth pulls raw text from DOCX files.' },
  { n: '3', title: 'Chunk', text: 'Text is split into 1,400-character chunks with 150-character overlap, each tagged with its page.' },
  { n: '4', title: 'Retrieve', text: 'A question is keyword-scored against every chunk and the top 5 passages are selected.' },
  { n: '5', title: 'Generate', text: 'Gemini answers using only those passages, returning page citations with every response.' },
];

const PHASE1 = [
  'JWT authentication with hashed passwords',
  'Document upload — PDF, DOCX and TXT up to 10 MB',
  'AI chat with page-level citations',
  'Section-wise smart summaries',
  'AI study notes with quick revision',
  'MCQ generator with answer key and explanations',
  'Flashcard decks for active recall',
  'Progress tracking dashboard',
];

const PHASE2 = [
  'Payments and subscription plans',
  'Admin panel for platform management',
  'Multi-document chat across a collection',
  'Vector search with embeddings for semantic retrieval',
  'Document translation',
  'Timed quizzes with scoring and analytics',
];

const PLANS = [
  { name: 'Free', price: '₹0', period: 'forever', features: ['3 documents', 'AI chat with citations', 'Summaries and notes', '10 MCQs per document', 'Flashcards'], cta: 'Start Free', highlight: false },
  { name: 'Pro', price: '₹299', period: 'per month', features: ['50 documents', 'Everything in Free', 'Unlimited AI questions', 'Priority processing', 'Advanced analytics'], cta: 'Go Pro', highlight: true },
  { name: 'Premium', price: '₹599', period: 'per month', features: ['Unlimited documents', 'Everything in Pro', 'Multi-document chat', 'Translation tools', 'Priority support'], cta: 'Go Premium', highlight: false },
];

const FAQS = [
  { q: 'Which file formats are supported?', a: 'You can upload PDF, DOCX (Word) and TXT files up to 10 MB each. Scanned image-only PDFs are not supported yet.' },
  { q: 'How does the AI answer my questions?', a: 'StudyDocs AI finds the most relevant parts of your document and answers from those excerpts, showing you the page or section each answer came from.' },
  { q: 'Are my documents private?', a: 'Yes. Your documents belong to your account only. We store the extracted text securely and never share your material with other users.' },
  { q: 'Can I use StudyDocs AI for exam preparation?', a: 'Absolutely. Summaries, notes, MCQs and flashcards are designed for revision, and everything you generate is saved with the document.' },
  { q: 'Is there a free plan?', a: 'Yes, the Free plan lets you upload documents and use every core learning tool. Paid plans will unlock higher limits soon.' },
];

export default function Landing() {
  const user = getUser();

  useEffect(() => {
    const rootEl = document.documentElement;
    const prevBehavior = rootEl.style.scrollBehavior;
    rootEl.style.scrollBehavior = 'smooth';
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll('.landing .reveal').forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      rootEl.style.scrollBehavior = prevBehavior;
    };
  }, []);

  return (
    <div className="landing">
      <header className="nav">
        <div className="logo">📖 StudyDocs <span>AI</span></div>
        <nav className="nav-links">
          <a href="#features">Features</a>
          <a href="#stack">Tech Stack</a>
          <a href="#blueprint">Blueprint</a>
          <a href="#how">How It Works</a>
          <a href="#pricing">Pricing</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="nav-actions">
          {user ? (
            <Link className="btn btn-primary" to="/dashboard">Go to Dashboard</Link>
          ) : (
            <>
              <Link className="btn btn-ghost" to="/login">Login</Link>
              <Link className="btn btn-primary" to="/register">Get Started</Link>
            </>
          )}
        </div>
      </header>

      <div className="lp-wrap">
        <section className="lp-hero">
          <span className="lp-script">AI-Powered Document Learning</span>
          <h1 className="lp-h1"><span className="lp-bar" />STUDYDOCS&nbsp;AI<span className="lp-bar" /></h1>
          <div className="lp-role">Read Smarter &nbsp;•&nbsp; Learn Faster &nbsp;•&nbsp; Remember Longer</div>
          <p className="lp-pitch">
            A full-stack MERN application with a RAG-style AI pipeline. Upload a PDF, Word document or text file,
            then chat with it and generate summaries, notes, MCQs and flashcards — every answer grounded in your
            own material, with page-level citations.
          </p>
          <div>
            <span className="lp-live"><span className="lp-dot" /> Live on Vercel — React • Node.js • MongoDB • Gemini AI</span>
          </div>
          <div className="lp-cta">
            <Link className="btn btn-primary btn-lg" to={user ? '/dashboard' : '/register'}>{user ? 'Go to Dashboard' : 'Get Started — Free'}</Link>
            {!user && <Link className="btn lp-btn-ghost btn-lg" to="/login">Login</Link>}
            <a className="btn lp-btn-ghost btn-lg" href="#blueprint">View the Blueprint</a>
          </div>
          <div className="hero-formats">Supports <strong>PDF</strong> · <strong>DOCX</strong> · <strong>TXT</strong> — up to 10 MB per file</div>
          <div className="hero-preview reveal">
            <div className="preview-bar"><span /><span /><span /><em>Biology — Cell Structure.pdf</em></div>
            <div className="preview-body">
              <div className="preview-chat">
                <div className="bubble user">What does the mitochondria do?</div>
                <div className="bubble ai">The mitochondria generates most of the chemical energy needed to power the cell's biochemical reactions — it is known as the powerhouse of the cell.<small>Sources: Page 4</small></div>
              </div>
              <div className="preview-tools">
                <span>📝 Summary ready</span>
                <span>🎯 10 MCQs generated</span>
                <span>🃏 12 flashcards saved</span>
              </div>
            </div>
          </div>
        </section>

        <div className="lp-sec-title reveal"><span className="lp-pill">+ Features +</span><span className="lp-rule" /></div>
        <section id="features" className="lp-section reveal">
          <p className="lp-sec-sub">One workspace that turns static files into an interactive learning experience.</p>
          <div className="grid features-grid">
            {FEATURES.map((f) => (
              <div className="card feature-card lp-card" key={f.title}>
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="lp-sec-title reveal"><span className="lp-pill">+ Built With — A to Z Tech Stack +</span><span className="lp-rule" /></div>
        <section id="stack" className="lp-section reveal">
          <p className="lp-sec-sub">Every technology running in this project, layer by layer — the complete engineering picture.</p>
          {TECH_GROUPS.map((group) => (
            <div className="lp-tech-group" key={group.layer}>
              <h3 className="lp-layer">{group.layer}</h3>
              <div className="lp-tech-grid">
                {group.items.map((t) => (
                  <div className="lp-tech-card" key={t.name}>
                    <div className="lp-tech-badge">{t.badge}</div>
                    <h4>{t.name}</h4>
                    <p>{t.text}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>

        <div className="lp-sec-title reveal"><span className="lp-pill">+ Master Blueprint +</span><span className="lp-rule" /></div>
        <section id="blueprint" className="lp-section reveal">
          <p className="lp-sec-sub">The full architecture of StudyDocs AI — how the system is designed, end to end.</p>

          <h3 className="lp-layer">System Architecture</h3>
          <div className="lp-arch">
            <div className="lp-arch-node">
              <div className="lp-arch-tag">Client</div>
              <h4>React SPA</h4>
              <p>React 19 + React Router, built with Vite and served as static files.</p>
            </div>
            <div className="lp-arch-arrow">→</div>
            <div className="lp-arch-node">
              <div className="lp-arch-tag">API</div>
              <h4>Express REST API</h4>
              <p>Node.js + Express running as Vercel serverless functions, secured with JWT.</p>
            </div>
            <div className="lp-arch-arrow">→</div>
            <div className="lp-arch-node">
              <div className="lp-arch-tag">Data</div>
              <h4>MongoDB Atlas</h4>
              <p>Users, documents, text chunks and generated material, modeled with Mongoose.</p>
            </div>
            <div className="lp-arch-arrow">→</div>
            <div className="lp-arch-node">
              <div className="lp-arch-tag">AI</div>
              <h4>Google Gemini</h4>
              <p>Answers, summaries, notes, MCQs and flashcards generated from retrieved passages.</p>
            </div>
          </div>

          <h3 className="lp-layer">Document Intelligence Pipeline</h3>
          <div className="lp-pipeline">
            {PIPELINE.map((s) => (
              <div className="lp-pipe-step" key={s.n}>
                <div className="step-num">{s.n}</div>
                <h4>{s.title}</h4>
                <p>{s.text}</p>
              </div>
            ))}
          </div>

          <div className="lp-phases">
            <div className="lp-phase-card">
              <div className="lp-phase-head"><h3>Phase 1 — Live Now</h3><span className="lp-phase-badge live">Shipped</span></div>
              <ul>
                {PHASE1.map((f) => <li key={f}><span className="lp-check">✓</span>{f}</li>)}
              </ul>
            </div>
            <div className="lp-phase-card">
              <div className="lp-phase-head"><h3>Phase 2 — Roadmap</h3><span className="lp-phase-badge next">Planned</span></div>
              <ul>
                {PHASE2.map((f) => <li key={f}><span className="lp-check soon">→</span>{f}</li>)}
              </ul>
            </div>
          </div>
        </section>

        <div className="lp-sec-title reveal"><span className="lp-pill">+ How It Works +</span><span className="lp-rule" /></div>
        <section id="how" className="lp-section reveal">
          <p className="lp-sec-sub">From upload to understanding in three simple steps.</p>
          <div className="grid steps-grid">
            {STEPS.map((s) => (
              <div className="card step-card lp-card" key={s.n}>
                <div className="step-num">{s.n}</div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="lp-sec-title reveal"><span className="lp-pill">+ Pricing +</span><span className="lp-rule" /></div>
        <section id="pricing" className="lp-section reveal">
          <p className="lp-sec-sub">Start free. Upgrade when you need more power.</p>
          <div className="grid pricing-grid">
            {PLANS.map((p) => (
              <div className={`card plan-card lp-card ${p.highlight ? 'highlight' : ''}`} key={p.name}>
                {p.highlight && <div className="plan-badge">Most Popular</div>}
                <h3>{p.name}</h3>
                <div className="plan-price">{p.price} <span>{p.period}</span></div>
                <ul>
                  {p.features.map((f) => <li key={f}>✓ {f}</li>)}
                </ul>
                <Link className={`btn ${p.highlight ? 'btn-primary' : 'btn-outline'}`} to="/register">{p.cta}</Link>
              </div>
            ))}
          </div>
          <p className="pricing-note">Paid plans are launching soon — every account starts on the Free plan today.</p>
        </section>

        <div className="lp-sec-title reveal"><span className="lp-pill">+ FAQ +</span><span className="lp-rule" /></div>
        <section id="faq" className="lp-section reveal">
          <div className="faq-list lp-faq">
            {FAQS.map((f) => (
              <details className="faq-item" key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>

      <footer className="footer">
        <div className="logo">📖 StudyDocs <span>AI</span></div>
        <p>Read Smarter. Learn Faster. Remember Longer.</p>
        <p>Built with React, Node.js, Express, MongoDB and Google Gemini AI — deployed on Vercel.</p>
        <p className="footer-small">© 2026 StudyDocs AI. Your documents stay private to your account.</p>
      </footer>
    </div>
  );
}
