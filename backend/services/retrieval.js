const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'of', 'to', 'in', 'is', 'are', 'was', 'were',
  'what', 'which', 'who', 'whom', 'how', 'why', 'when', 'where', 'does', 'do',
  'did', 'can', 'could', 'should', 'would', 'it', 'its', 'this', 'that', 'these',
  'those', 'for', 'on', 'at', 'by', 'with', 'from', 'about', 'explain', 'tell',
  'me', 'give', 'list', 'describe', 'define', 'please',
]);

export function tokenize(text) {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

export function retrieveChunks(chunks, question, limit = 5) {
  if (!chunks || chunks.length === 0) return [];
  const terms = [...new Set(tokenize(question))];
  if (terms.length === 0) return chunks.slice(0, limit);
  const scored = chunks.map((chunk, index) => {
    const lower = chunk.text.toLowerCase();
    let score = 0;
    for (const term of terms) {
      let count = 0;
      let pos = lower.indexOf(term);
      while (pos !== -1 && count < 5) {
        count += 1;
        pos = lower.indexOf(term, pos + term.length);
      }
      score += count;
    }
    return { chunk, index, score };
  });
  const hits = scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score || a.index - b.index);
  if (hits.length === 0) return chunks.slice(0, limit);
  return hits.slice(0, limit).map((s) => s.chunk);
}

export function sourceLabel(chunk) {
  if (chunk.page) return `Page ${chunk.page}`;
  return chunk.section || 'Document';
}
