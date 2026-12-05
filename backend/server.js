import 'dotenv/config';
import app, { ensureDb } from './app.js';

const PORT = process.env.PORT || 4000;
await ensureDb();
app.listen(PORT, () => console.log(`StudyDocs AI backend running on port ${PORT}`));
