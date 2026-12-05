import mongoose from 'mongoose';

const chunkSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    page: { type: Number, default: null },
    section: { type: String, default: '' },
  },
  { _id: false }
);

const chatMessageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'ai'], required: true },
    content: { type: String, required: true },
    sources: { type: [String], default: [] },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const generatedSchema = new mongoose.Schema(
  {
    text: { type: String, default: '' },
    items: { type: Array, default: undefined },
    createdAt: { type: Date, default: null },
  },
  { _id: false }
);

const documentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    originalName: { type: String, required: true },
    format: { type: String, enum: ['PDF', 'DOCX', 'TXT'], required: true },
    size: { type: Number, required: true },
    pageCount: { type: Number, default: null },
    wordCount: { type: Number, default: 0 },
    status: { type: String, enum: ['ready', 'failed'], default: 'ready' },
    text: { type: String, default: '' },
    chunks: { type: [chunkSchema], default: [] },
    chat: { type: [chatMessageSchema], default: [] },
    questionsAsked: { type: Number, default: 0 },
    summary: { type: generatedSchema, default: () => ({}) },
    notes: { type: generatedSchema, default: () => ({}) },
    mcqs: { type: generatedSchema, default: () => ({}) },
    flashcards: { type: generatedSchema, default: () => ({}) },
  },
  { timestamps: true }
);

export default mongoose.model('Document', documentSchema);
