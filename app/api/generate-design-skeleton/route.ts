import { Type } from '@google/genai';
import { callGeminiWithRetry, GEMINI_MODEL } from '@/lib/gemini';
import { resolveZipContext } from '@/lib/locationContext';
import { DesignSkeleton } from '@/lib/types';

// Fast, small-schema companion to /api/generate-expert-design. Returns just
// the handful of concrete design decisions (focal point, a few signature
// plants, the primary hardscape material) needed to build a real render
// prompt, without paying for the full 20-35-plant JSON payload. The full
// design call is anchored to this skeleton afterward so the two never
// disagree — see /api/generate-expert-design and lib/reconcileDesign.ts.
export async function POST(req: Request) {
  try {
    const {
      mood = 'Modern Zen Oasis',
      sun_exposure = 'full_sun',
      zip = '',
      maintenance_tolerance = 'medium',
      budget = null,
      user_notes = 'Low maintenance, family & pollinator friendly',
    } = await req.json().catch(() => ({}));
    const budgetCap: number | null = typeof budget === 'number' && budget > 0 ? budget : null;

    const zipContext = await resolveZipContext(zip);
    const locationText = zipContext.city && zipContext.state
      ? `${zipContext.city}, ${zipContext.state} (ZIP ${zip})`
      : zip
        ? `ZIP ${zip}`
        : 'not provided — assume a temperate climate';
    const zoneText = zipContext.zone
      ? `USDA Hardiness Zone ${zipContext.zone}`
      : 'assume USDA zone 7a-7b';

    const prompt = `You are an expert landscape designer sketching the headline concept for a backyard, before the full detailed plan is drawn up.

Mood: ${mood}
Sun Exposure: ${sun_exposure}
Location: ${locationText}. Hardiness Zone: ${zoneText}.
${budgetCap === null
  ? 'Budget: no ceiling specified — pick the best version of this concept.'
  : `Budget: $${budgetCap.toLocaleString()} total materials. Choose a hardscape material and signature plants that are realistically affordable within it — prefer economical materials (mulch, decomposed granite, gravel, concrete pavers) over premium ones (bluestone, travertine, composite decking) when the budget is tight.`}
Maintenance Tolerance: ${maintenance_tolerance}
Additional Notes: ${user_notes}

Give ONLY the headline creative decisions — a short project name, the single focal point concept, 3-4 signature "hero" plants that will define the look (climate-appropriate for the zone above), and the primary hardscape material. Do not produce a full plant list or layout — that comes later.`;

    const response = await callGeminiWithRetry({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            design_name: { type: Type.STRING },
            focal_point: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING },
                description: { type: Type.STRING },
              },
              required: ['type', 'description'],
            },
            signature_plants: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  common_name: { type: Type.STRING },
                  category: { type: Type.STRING },
                },
                required: ['common_name', 'category'],
              },
            },
            hardscape_material: { type: Type.STRING },
          },
          required: ['design_name', 'focal_point', 'signature_plants', 'hardscape_material'],
        },
      },
    });

    if (response && response.text) {
      try {
        const skeleton = JSON.parse(response.text) as DesignSkeleton;
        return Response.json({ source: 'gemini', skeleton });
      } catch {
        // fall through to fallback skeleton below
      }
    }

    // Kept in sync with generate-expert-design's fallback design's focal
    // point / first plants / first hardscape material, so if both routes
    // fall back simultaneously the reconciliation step is a no-op.
    const fallbackSkeleton: DesignSkeleton = {
      design_name: `${mood} Backyard Sanctuary`,
      focal_point: {
        type: 'fire_pit',
        description: 'Smokeless steel & natural basalt stone fire bowl with surrounding curved cedar benches.',
      },
      signature_plants: [
        { common_name: 'Japanese Bloodgood Maple', category: 'tree' },
        { common_name: 'Purple Coneflower', category: 'perennial' },
        { common_name: 'Karl Foerster Feather Reed Grass', category: 'ornamental_grass' },
        { common_name: 'English Lavender', category: 'shrub' },
      ],
      hardscape_material: 'Natural Thermal Bluestone Pavers',
    };

    return Response.json({ source: 'fallback', skeleton: fallbackSkeleton });
  } catch (err) {
    console.error('Error generating design skeleton:', err);
    return Response.json({ error: 'Failed to generate design skeleton' }, { status: 500 });
  }
}
