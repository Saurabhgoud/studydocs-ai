import mammoth from 'mammoth';

const CHUNK_SIZE = 1400;
const CHUNK_OVERLAP = 150;

export function chunkText(text, page, section) {
  const clean = (text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const chunks = [];
  let start = 0;
  while (start < clean.length) {
    let end = Math.min(start + CHUNK_SIZE, clean.length);
    if (end < clean.length) {
      const lastSpace = clean.lastIndexOf(' ', end);
      if (lastSpace > start + CHUNK_SIZE * 0.5) end = lastSpace;
    }
    chunks.push({ text: clean.slice(start, end).trim(), page, section });
    if (end >= clean.length) break;
    start = Math.max(end - CHUNK_OVERLAP, start + 1);
  }
  return chunks.filter((c) => c.text.length > 0);
}

export async function extractDocument(buffer, format) {
  if (format === 'PDF') {
    const { extractText } = await import('unpdf');
    const { totalPages, text } = await extractText(new Uint8Array(buffer), { mergePages: false });
    const pages = Array.isArray(text) ? text : [text];
    let chunks = [];
    let fullText = '';
    pages.forEach((pageText, i) => {
      const clean = pageText || '';
      fullText += clean + '\n';
      chunks = chunks.concat(chunkText(clean, i + 1, `Page ${i + 1}`));
    });
    return { text: fullText.trim(), chunks, pageCount: totalPages || pages.length || null };
  }
  if (format === 'DOCX') {
    const result = await mammoth.extractRawText({ buffer });
    const text = (result.value || '').trim();
    const paragraphs = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
    let chunks = [];
    let bufferText = '';
    let part = 1;
    for (const para of paragraphs) {
      if ((bufferText + '\n\n' + para).length > CHUNK_SIZE && bufferText) {
        chunks = chunks.concat(chunkText(bufferText, null, `Section ${part}`));
        part += 1;
        bufferText = para;
      } else {
        bufferText = bufferText ? bufferText + '\n\n' + para : para;
      }
    }
    if (bufferText) chunks = chunks.concat(chunkText(bufferText, null, `Section ${part}`));
    if (chunks.length === 0 && text) chunks = chunkText(text, null, 'Section 1');
    return { text, chunks, pageCount: null };
  }
  const text = buffer.toString('utf8').trim();
  return { text, chunks: chunkText(text, null, 'Section 1'), pageCount: null };
}

export function countWords(text) {
  if (!text) return 0;
  return text.split(/\s+/).filter(Boolean).length;
}
