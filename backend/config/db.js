import { ensureDb } from '../app.js';
export async function connectDB() { await ensureDb(); }
