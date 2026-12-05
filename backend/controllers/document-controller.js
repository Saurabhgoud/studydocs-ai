import Document from '../models/document.js';
import { extractDocument, countWords } from '../services/extraction.js';
import { retrieveChunks, sourceLabel } from '../services/retrieval.js';
import { generateText, parseJsonArray } from '../services/gemini.js';

const MAX_TEXT_CHARS = 1500000;

function formatOf(file) {
  const name = (file.originalname || '').toLowerCase();
  if (name.endsWith('.pdf')) return 'PDF';
  if (name.endsWith('.docx')) return 'DOCX';
  if (name.endsWith('.txt')) return 'TXT';
  return null;
}

function publicDoc(doc) {
  return {
    id: doc._id,
    title: doc.title,
    originalName: doc.originalName,
    format: doc.format,
    size: doc.size,
    pageCount: doc.pageCount,
    wordCount: doc.wordCount,
    status: doc.status,
    questionsAsked: doc.questionsAsked,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
    hasSummary: Boolean(doc.summary?.createdAt),
    hasNotes: Boolean(doc.notes?.createdAt),
    hasMcqs: Boolean(doc.mcqs?.createdAt),
    hasFlashcards: Boolean(doc.flashcards?.createdAt),
  };
}

async function ownedDocument(req, res) {
  const doc = await Document.findOne({ _id: req.params.id, user: req.user.id });
  if (!doc) {
    res.status(404).json({ message: 'Document not found' });
    return null;
  }
  return doc;
}

export async function uploadDocument(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ message: 'Please choose a PDF, DOCX or TXT file.' });
    const format = formatOf(req.file);
    if (!format) return res.status(400).json({ message: 'Only PDF, DOCX and TXT files are supported.' });
    let extracted;
    try {
      extracted = await extractDocument(req.file.buffer, format);
    } catch (err) {
      console.error('Extraction failed:', err.message);
      return res.status(422).json({ message: 'Could not read text from this file. It may be scanned or corrupted.' });
    }
    if (!extracted.text || extracted.text.length < 20) {
      return res.status(422).json({ message: 'No readable text was found in this file. Scanned image PDFs are not supported yet.' });
    }
    const title = req.file.originalname.replace(/\.[^.]+$/, '');
    const doc = await Document.create({
      user: req.user.id,
      title,
      originalName: req.file.originalname,
      format,
      size: req.file.size,
      pageCount: extracted.pageCount,
      wordCount: countWords(extracted.text),
      status: 'ready',
      text: extracted.text.slice(0, MAX_TEXT_CHARS),
      chunks: extracted.chunks.slice(0, 800),
    });
    res.status(201).json({ document: publicDoc(doc) });
  } catch (err) { next(err); }
}

export async function listDocuments(req, res, next) {
  try {
    const docs = await Document.find({ user: req.user.id })
      .select('-text -chunks -chat')
      .sort({ createdAt: -1 });
    res.json({ documents: docs.map(publicDoc) });
  } catch (err) { next(err); }
}

export async function getStats(req, res, next) {
  try {
    const docs = await Document.find({ user: req.user.id })
      .select('questionsAsked summary notes mcqs flashcards');
    const stats = {
      documents: docs.length,
      questionsAsked: docs.reduce((sum, d) => sum + (d.questionsAsked || 0), 0),
      summaries: docs.filter((d) => d.summary?.createdAt).length,
      notesGenerated: docs.filter((d) => d.notes?.createdAt).length,
      mcqSets: docs.filter((d) => d.mcqs?.createdAt).length,
      flashcardDecks: docs.filter((d) => d.flashcards?.createdAt).length,
      itemsGenerated: 0,
    };
    stats.itemsGenerated = stats.summaries + stats.notesGenerated + stats.mcqSets + stats.flashcardDecks;
    res.json({ stats });
  } catch (err) { next(err); }
}

export async function getDocument(req, res, next) {
  try {
    const doc = await ownedDocument(req, res);
    if (!doc) return;
    res.json({
      document: {
        ...publicDoc(doc),
        chat: doc.chat || [],
        summary: doc.summary?.createdAt ? doc.summary : null,
        notes: doc.notes?.createdAt ? doc.notes : null,
        mcqs: doc.mcqs?.createdAt ? doc.mcqs : null,
        flashcards: doc.flashcards?.createdAt ? doc.flashcards : null,
      },
    });
  } catch (err) { next(err); }
}

export async function deleteDocument(req, res, next) {
  try {
    const doc = await ownedDocument(req, res);
    if (!doc) return;
    await doc.deleteOne();
    res.json({ message: 'Document deleted' });
  } catch (err) { next(err); }
}

const CHAT_SYSTEM = 'You are StudyDocs AI, a study assistant. Answer strictly from the provided document excerpts. If the excerpts do not contain the answer, clearly say that the uploaded document does not cover this. Keep answers clear, structured and student-friendly. Use simple formatting with short paragraphs or bullet points where helpful.';

export async function chatWithDocument(req, res, next) {
  try {
    const { question } = req.body || {};
    if (!question || !question.trim()) return res.status(400).json({ message: 'Please type a question.' });
    const doc = await ownedDocument(req, res);
    if (!doc) return;
    const chunks = retrieveChunks(doc.chunks, question, 5);
    const context = chunks.map((c, i) => `[Excerpt ${i + 1} — ${sourceLabel(c)}]\n${c.text}`).join('\n\n');
    const prompt = `Document title: ${doc.title}\n\nDocument excerpts:\n${context}\n\nStudent question: ${question.trim()}\n\nAnswer using only these excerpts. At the end, on a new line, write "Sources: " followed by the excerpt labels you used.`;
    const answer = await generateText(prompt, { systemInstruction: CHAT_SYSTEM, temperature: 0.3 });
    const sources = [...new Set(chunks.map(sourceLabel))];
    doc.chat.push({ role: 'user', content: question.trim(), sources: [] });
    doc.chat.push({ role: 'ai', content: answer, sources });
    doc.questionsAsked = (doc.questionsAsked || 0) + 1;
    await doc.save();
    res.json({ answer, sources, questionsAsked: doc.questionsAsked });
  } catch (err) { next(err); }
}

function sampleContent(doc, maxChars = 24000) {
  if (doc.text && doc.text.length <= maxChars) return doc.text;
  const chunks = doc.chunks || [];
  if (chunks.length <= 14) return chunks.map((c) => c.text).join('\n\n').slice(0, maxChars);
  const picked = [];
  const step = Math.floor(chunks.length / 14);
  for (let i = 0; i < chunks.length && picked.length < 14; i += step) picked.push(chunks[i]);
  return picked.map((c) => `[${sourceLabel(c)}] ${c.text}`).join('\n\n').slice(0, maxChars);
}

const GENERATORS = {
  summary: {
    field: 'summary',
    buildPrompt: (doc, content) => `Create a clear, section-wise summary of the following study document titled "${doc.title}". Use headings for each main section or chapter, followed by the key points in bullet form. End with a short "Key Takeaways" list of the 5 most important points.\n\nDocument content:\n${content}`,
    parse: (raw) => ({ text: raw }),
  },
  notes: {
    field: 'notes',
    buildPrompt: (doc, content) => `Convert the following study document titled "${doc.title}" into well-organised study notes. Use clear headings, short bullet points, definitions of important terms in bold, and a final "Quick Revision" section with one-line facts.\n\nDocument content:\n${content}`,
    parse: (raw) => ({ text: raw }),
  },
  mcqs: {
    field: 'mcqs',
    buildPrompt: (doc, content) => `Create exactly 10 multiple-choice questions from the following study document titled "${doc.title}". Respond with ONLY a JSON array, no markdown, no extra text. Each item must have this exact shape: {"question": "...", "options": ["A text", "B text", "C text", "D text"], "answer": 0, "explanation": "..."} where "answer" is the zero-based index of the correct option. Questions should test understanding, not just recall.\n\nDocument content:\n${content}`,
    parse: (raw) => {
      const items = parseJsonArray(raw);
      if (!items) return null;
      const valid = items.filter((q) => q && q.question && Array.isArray(q.options) && q.options.length === 4 && Number.isInteger(q.answer));
      return valid.length ? { items: valid } : null;
    },
  },
  flashcards: {
    field: 'flashcards',
    buildPrompt: (doc, content) => `Create 12 flashcards from the following study document titled "${doc.title}" for quick revision. Respond with ONLY a JSON array, no markdown, no extra text. Each item must have this exact shape: {"front": "a short question or term", "back": "a concise answer or definition"}.\n\nDocument content:\n${content}`,
    parse: (raw) => {
      const items = parseJsonArray(raw);
      if (!items) return null;
      const valid = items.filter((c) => c && c.front && c.back);
      return valid.length ? { items: valid } : null;
    },
  },
};

export async function generateForDocument(req, res, next) {
  try {
    const kind = req.params.kind;
    const generator = GENERATORS[kind];
    if (!generator) return res.status(400).json({ message: 'Unknown generation type.' });
    const doc = await ownedDocument(req, res);
    if (!doc) return;
    const content = sampleContent(doc);
    if (!content) return res.status(422).json({ message: 'This document has no readable content to process.' });
    const raw = await generateText(generator.buildPrompt(doc, content), {
      systemInstruction: 'You are StudyDocs AI, an expert study-material creator. Base everything strictly on the provided document content.',
      temperature: kind === 'mcqs' || kind === 'flashcards' ? 0.5 : 0.4,
    });
    const parsed = generator.parse(raw);
    if (!parsed) {
      const error = new Error('The AI returned an unexpected format. Please try generating again.');
      error.status = 502;
      throw error;
    }
    doc[generator.field] = { ...parsed, createdAt: new Date() };
    await doc.save();
    res.json({ kind, result: doc[generator.field] });
  } catch (err) { next(err); }
}
