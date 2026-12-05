import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import authRoutes from './routes/auth-routes.js';
import documentRoutes from './routes/document-routes.js';
import { errorMiddleware } from './middleware/error-middleware.js';

const app = express();
app.set('trust proxy', 1);
const origins = (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((s) => s.trim());
app.use(cors({ origin: origins }));
app.use(express.json({ limit: '1mb' }));

app.use(async (req, res, next) => {
  try { await ensureDb(); next(); } catch { res.status(500).json({ message: 'Database unavailable' }); }
});

app.get('/health', (req, res) => res.json({ ok: true, app: 'StudyDocs AI' }));
app.use('/api/auth', authRoutes);
app.use('/api/documents', documentRoutes);
app.use(errorMiddleware);

let dbPromise = null;
export function ensureDb() {
  if (!dbPromise) {
    dbPromise = mongoose.connect(process.env.MONGO_URI).then(() => {
      console.log('MongoDB connected');
    });
  }
  return dbPromise;
}

export default app;
