import { GoogleGenAI } from '@google/genai';

const IMAGE_MODEL = 'gemini-3.1-flash-image';

function getAi() {
  const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

export interface GeneratedImage {
  data: string; // base64
  mimeType: string;
}

export async function generateYardRender(params: {
  imageBase64: string;
  mimeType: string;
  prompt: string;
}): Promise<GeneratedImage | null> {
  const ai = getAi();
  if (!ai) return null;

  try {
    const result = await ai.interactions.create({
      model: IMAGE_MODEL,
      input: [
        { type: 'text', text: params.prompt },
        { type: 'image', mime_type: params.mimeType, data: params.imageBase64 },
      ],
      response_format: { type: 'image', aspect_ratio: '4:3', image_size: '1K' },
    });

    // The generated image comes back inside the "model_output" step's content
    // array, not as a top-level field on the interaction.
    const modelStep = result.steps?.find((s) => s.type === 'model_output');
    const imageContent = modelStep?.type === 'model_output'
      ? modelStep.content?.find((c) => c.type === 'image')
      : undefined;
    if (!imageContent || imageContent.type !== 'image' || !imageContent.data) return null;

    return { data: imageContent.data, mimeType: imageContent.mime_type || 'image/jpeg' };
  } catch (err) {
    console.error('[Note] Gemini image generation failed, using fallback.', err instanceof Error ? err.message : err);
    return null;
  }
}
