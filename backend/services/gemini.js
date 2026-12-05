import { GoogleGenAI } from '@google/genai';

let aiClient = null;

function getClient() {
  if (!process.env.GEMINI_API_KEY?.trim()) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  if (!aiClient) aiClient = new GoogleGenAI({});
  return aiClient;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function generateText(prompt, { systemInstruction = '', temperature = 0.4, maxOutputTokens = 2048 } = {}) {
  const ai = getClient();
  const configured = process.env.GEMINI_MODEL?.trim();
  const attempts = [
    { model: 'gemini-3.5-flash-lite', timeout: 30000 },
    { model: configured && configured !== 'gemini-3.5-flash-lite' ? configured : 'gemini-3.5-flash', timeout: 20000 },
  ];
  let sawBusy = false;
  for (const { model, timeout } of attempts) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          temperature,
          maxOutputTokens,
          httpOptions: { timeout },
          ...(systemInstruction ? { systemInstruction } : {}),
        },
      });
      const text = (response.text || '').trim();
      if (text) return text;
      throw new Error('Gemini returned an empty response.');
    } catch (err) {
      const status = err?.status;
      if (status === 503 || status === 429 || status === 504) sawBusy = true;
      const retryable = status === 503 || status === 429 || status === 504 || status === 404 || status === undefined;
      if (!retryable) break;
      await sleep(800);
    }
  }
  const detail = sawBusy
    ? 'The AI service is busy right now (high demand). Please try again in a minute.'
    : 'The AI service could not complete this request. Please try again.';
  const error = new Error(detail);
  error.status = 502;
  throw error;
}

export function parseJsonArray(raw) {
  if (!raw) return null;
  let text = raw.trim();
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
  const start = text.indexOf('[');
  const end = text.lastIndexOf(']');
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    const parsed = JSON.parse(text.slice(start, end + 1));
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
