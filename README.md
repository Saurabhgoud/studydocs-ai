# StudyDocs AI

**Read Smarter. Learn Faster. Remember Longer.**

An AI-powered document learning app built with the MERN stack and Google Gemini. Upload a PDF, DOCX or TXT document and turn it into study material: chat with the document (with page citations), generate section-wise summaries, structured notes, 10-question MCQ sets with an answer key, and flashcard decks. Generated material is saved per document, and the dashboard tracks your documents, questions asked and items generated.

## Live

https://studydocs-ai.vercel.app

## Features

- **Authentication** — Register / login with JWT + bcryptjs password hashing, change password, forgot password with email OTP, and non-blocking email verification (warning banner + resend until verified).
- **Document upload** — PDF, DOCX and TXT up to 10 MB. Only extracted text, chunks and metadata are stored — never the uploaded file itself.
- **AI chat with citations** — Ask questions about a document; answers cite the source pages using chunk-based retrieval over the document text.
- **One-click generation** — Section-wise summary, structured notes, exactly 10 MCQs with an answer key and explanations, and a 12-card flashcard deck, all saved per document.
- **Dashboard** — Stats (documents, questions, quizzes, flashcards), recent documents, quick actions and learning progress.
- **Dedicated sections** — My Documents, AI Assistant, My Notes, Quizzes & MCQs, Flashcards and Settings, in a responsive app shell with a collapsible sidebar.
- **Themed loading states** — Violet loading bar with status text during uploads and AI generation.

## Tech Stack

**Frontend**
- React 19 + React DOM
- React Router 7
- Vite 8 (build tool)
- Modern CSS (custom properties, responsive layout)

**Backend**
- Node.js + Express 4 (ES modules)
- MongoDB + Mongoose 8 (MongoDB Atlas in production)
- JWT (jsonwebtoken) + bcryptjs for auth
- Multer for uploads, express-rate-limit, CORS, dotenv

**AI & document processing**
- Google Gemini via `@google/genai` (fast model first, configured model as fallback)
- unpdf — PDF text extraction with per-page text
- mammoth — DOCX text extraction
- Chunk-based retrieval (1,400-character chunks, 150 overlap, top-5 retrieval) feeding Gemini prompts

**Email**
- Nodemailer (SMTP) for verification links and password-reset OTPs

**Deployment**
- Vercel (single project: React SPA + Express API as serverless functions)
- REST architecture

## Project Structure

- `backend/` — Express API: auth, document upload and text extraction, chunking/retrieval, Gemini generation service with model fallback, mailer service.
- `frontend/` — Vite + React app: landing page, auth pages, dashboard, dedicated study sections and the document workspace (Chat / Summary / Notes / MCQs / Flashcards tabs).

## Run Locally

**Backend**

```bash
cd backend
npm install
cp .env.example .env   # fill in your own values
npm start              # or: npm run dev (nodemon)
```

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

The frontend reads `VITE_API_URL` (see `frontend/.env.example`); leave it empty when the API is served from the same origin, or point it at the backend (for example `http://localhost:4000`) for local development.

## Environment Variables

Backend (`backend/.env`, see `backend/.env.example`):

| Variable | Purpose |
| --- | --- |
| `MONGO_URI` | MongoDB connection string (Atlas or local) |
| `JWT_SECRET_KEY` | Secret used to sign JWT auth tokens |
| `GEMINI_API_KEY` | Google Gemini API key |
| `GEMINI_MODEL` | Gemini model used as the fallback after the fast model |
| `SMTP_HOST` | SMTP server host for outgoing mail |
| `SMTP_PORT` | SMTP server port |
| `SMTP_USER` | SMTP username |
| `SMTP_PASS` | SMTP password |
| `MAIL_FROM` | From address for verification / OTP emails |
| `APP_BASE` | Public base URL of the app (used in email links) |
| `CLIENT_URL` | Allowed CORS origin (optional) |
| `PORT` | Backend port (optional, defaults in code) |

Frontend (`frontend/.env`, see `frontend/.env.example`):

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Base URL of the backend API; empty = same origin |

## Roadmap Ideas

Payments/subscriptions, admin panel, multi-document chat, Atlas Vector Search semantic retrieval, translation, timed quiz attempts with scoring, and collections.
