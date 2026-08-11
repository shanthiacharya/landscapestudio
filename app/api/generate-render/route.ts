import { generateYardRender } from '@/lib/gemini-image';

async function fetchImageAsBase64(url: string): Promise<{ data: string; mimeType: string } | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const mimeType = res.headers.get('content-type') || 'image/jpeg';
    const buffer = Buffer.from(await res.arrayBuffer());
    return { data: buffer.toString('base64'), mimeType };
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const { imageBase64, imageUrl, mimeType, prompt } = await req.json().catch(() => ({}));

    if (!prompt) {
      return Response.json({ success: false, error: 'prompt is required' }, { status: 400 });
    }

    let base64Data = imageBase64;
    let resolvedMimeType = mimeType || 'image/jpeg';

    if (!base64Data && imageUrl) {
      const fetched = await fetchImageAsBase64(imageUrl);
      if (!fetched) {
        return Response.json({ success: false, error: 'Could not fetch source image' }, { status: 400 });
      }
      base64Data = fetched.data;
      resolvedMimeType = fetched.mimeType;
    }

    if (!base64Data) {
      return Response.json({ success: false, error: 'imageBase64 or imageUrl is required' }, { status: 400 });
    }

    const result = await generateYardRender({
      imageBase64: base64Data,
      mimeType: resolvedMimeType,
      prompt,
    });

    if (!result) {
      return Response.json({ success: false });
    }

    const dataUrl = `data:${result.mimeType};base64,${result.data}`;
    return Response.json({ success: true, imageUrl: dataUrl });
  } catch (err) {
    console.error('Error generating render:', err);
    return Response.json({ success: false, error: 'Failed to generate render' }, { status: 500 });
  }
}
