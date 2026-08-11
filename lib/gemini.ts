import { GoogleGenAI } from '@google/genai';

export const GEMINI_MODEL = 'gemini-3.6-flash';

function getAi() {
  const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

export async function callGeminiWithRetry(
  params: Parameters<InstanceType<typeof GoogleGenAI>['models']['generateContent']>[0],
  retries = 1
) {
  const ai = getAi();
  if (!ai) return null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await ai.models.generateContent(params);
    } catch (err) {
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 600));
        continue;
      }
      console.log(`[Note] Gemini API service busy, using fallback. (${err instanceof Error ? err.message : '503 Unavailable'})`);
      return null;
    }
  }
  return null;
}
