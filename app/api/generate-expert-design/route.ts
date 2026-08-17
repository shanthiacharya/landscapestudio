import { Type } from '@google/genai';
import { callGeminiWithRetry, GEMINI_MODEL } from '@/lib/gemini';
import { resolveZipContext } from '@/lib/locationContext';
import { budgetConstraintBlock, budgetGuidanceFor } from '@/lib/budgetGuidance';
import { ExpertLandscapeDesign } from '@/lib/types';

// Deliberately independent of /api/generate-design-skeleton: this call's
// latency is dominated by its large output schema (20-35 plants), not by
// its input, so it's fired in parallel with the skeleton call rather than
// waiting on it — the client reconciles the two afterward (see
// lib/reconcileDesign.ts) so coherence doesn't depend on request sequencing.
export async function POST(req: Request) {
  try {
    const {
      mood = 'Modern Zen Oasis',
      length = 40,
      width = 30,
      sun_exposure = 'full_sun',
      zip = '',
      maintenance_tolerance = 'medium',
      yard_users = [],
      budget = null,
      user_notes = 'Low maintenance, family & pollinator friendly',
    } = await req.json().catch(() => ({}));
    const budgetCap: number | null = typeof budget === 'number' && budget > 0 ? budget : null;

    const total_sq_ft = Number(length) * Number(width);
    const yardUsersText = Array.isArray(yard_users) && yard_users.length > 0
      ? yard_users.join(', ')
      : 'no special safety constraints noted';

    const zipContext = await resolveZipContext(zip);
    const locationText = zipContext.city && zipContext.state
      ? `${zipContext.city}, ${zipContext.state} (ZIP ${zip})`
      : zip
        ? `ZIP ${zip}`
        : 'not provided — assume a temperate climate';
    const zoneText = zipContext.zone
      ? `USDA Hardiness Zone ${zipContext.zone} (resolved from ZIP)`
      : 'could not be resolved from ZIP — assume USDA zone 7a-7b';

    // A stated budget is a hard ceiling; no budget means design best-case.
    const guidance = budgetCap === null ? null : budgetGuidanceFor(budgetCap);
    const budgetLine = budgetCap === null
      ? 'Budget: no ceiling specified — design the best version of this yard.'
      : `Budget: $${budgetCap.toLocaleString()} (HARD CAP — see constraint below)`;
    const speciesRange = guidance ? `${guidance.minSpecies}-${guidance.maxSpecies}` : '20-35';
    const costingNote = budgetCap === null
      ? 'Note: you do not need to estimate costs — pricing is computed separately from a fixed rate table on the server.'
      : budgetConstraintBlock(budgetCap);

    const prompt = `You are an expert landscape designer with 20+ years of experience.
Your designs are:
- Spatially efficient (plants don't overlap, mature sizes respected)
- Aesthetically cohesive (all plants complement the chosen mood/style)
- Matched to the homeowner's stated maintenance tolerance (${maintenance_tolerance}): favor low-upkeep, drought-tolerant species when tolerance is low; more variety and seasonal color is fine when tolerance is high
- Safe for: ${yardUsersText} — avoid toxic, thorny, or otherwise hazardous species if kids or pets are present
- Appropriate for the local climate

Design a backyard landscape for the following specifications:
Mood: ${mood}
Yard Dimensions: ${length} ft x ${width} ft (rectangular, total ${total_sq_ft} sq ft)
Sun Exposure: ${sun_exposure}
Location: ${locationText}. Hardiness Zone: ${zoneText}. Use this zone (not a guess from the ZIP digits) to select climate-appropriate, realistically available species, and factor in typical regional rainfall/water-use context for the area.
${budgetLine}
Maintenance Tolerance: ${maintenance_tolerance}
Yard Users / Safety Constraints: ${yardUsersText}
Additional Notes: ${user_notes}

Generate a detailed landscape design JSON with:
1. Zones (3-5 areas, e.g. seating, focal point, entry, planting border)
2. Plants (${speciesRange} species) with common_name, scientific_name, quantity, mature_height_ft, mature_width_ft, spacing_ft, water_needs (low/medium/high), sun_exposure (array), bloom_color, bloom_season, category (one of: tree, shrub, perennial, ornamental_grass, groundcover, vine, fern, succulent, annual, bulb), hardiness_zones (array), position {x, y}, notes. Ensure x is within 0 to ${length} and y is within 0 to ${width}.
3. Hardscape (patio, path, deck, mulch_bed) with dimensions, position, material.
4. Focal Point (type, description, dimensions, position).
5. Maintenance notes and seasonal tips.

${costingNote}`;

    const response = await callGeminiWithRetry({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            design_name: { type: Type.STRING },
            total_area_sq_ft: { type: Type.NUMBER },
            zones: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  type: { type: Type.STRING },
                  dimensions: {
                    type: Type.OBJECT,
                    properties: {
                      length: { type: Type.NUMBER },
                      width: { type: Type.NUMBER },
                    },
                    required: ['length', 'width'],
                  },
                  position: {
                    type: Type.OBJECT,
                    properties: {
                      x: { type: Type.NUMBER },
                      y: { type: Type.NUMBER },
                    },
                    required: ['x', 'y'],
                  },
                  description: { type: Type.STRING },
                },
                required: ['id', 'name', 'type', 'dimensions', 'position', 'description'],
              },
            },
            plants: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  common_name: { type: Type.STRING },
                  scientific_name: { type: Type.STRING },
                  quantity: { type: Type.NUMBER },
                  mature_height_ft: { type: Type.NUMBER },
                  mature_width_ft: { type: Type.NUMBER },
                  spacing_ft: { type: Type.NUMBER },
                  water_needs: { type: Type.STRING },
                  sun_exposure: { type: Type.ARRAY, items: { type: Type.STRING } },
                  bloom_color: { type: Type.STRING },
                  bloom_season: { type: Type.STRING },
                  category: { type: Type.STRING },
                  hardiness_zones: { type: Type.ARRAY, items: { type: Type.STRING } },
                  position: {
                    type: Type.OBJECT,
                    properties: {
                      x: { type: Type.NUMBER },
                      y: { type: Type.NUMBER },
                    },
                    required: ['x', 'y'],
                  },
                  notes: { type: Type.STRING },
                },
                required: [
                  'id', 'common_name', 'scientific_name', 'quantity',
                  'mature_height_ft', 'mature_width_ft', 'spacing_ft',
                  'water_needs', 'sun_exposure', 'bloom_color', 'bloom_season',
                  'category', 'position',
                ],
              },
            },
            hardscape: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  type: { type: Type.STRING },
                  material: { type: Type.STRING },
                  dimensions: {
                    type: Type.OBJECT,
                    properties: {
                      length: { type: Type.NUMBER },
                      width: { type: Type.NUMBER },
                    },
                    required: ['length', 'width'],
                  },
                  position: {
                    type: Type.OBJECT,
                    properties: {
                      x: { type: Type.NUMBER },
                      y: { type: Type.NUMBER },
                    },
                    required: ['x', 'y'],
                  },
                },
                required: ['id', 'type', 'material', 'dimensions', 'position'],
              },
            },
            focal_point: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING },
                description: { type: Type.STRING },
                dimensions: {
                  type: Type.OBJECT,
                  properties: {
                    width: { type: Type.NUMBER },
                    depth: { type: Type.NUMBER },
                  },
                  required: ['width', 'depth'],
                },
                position: {
                  type: Type.OBJECT,
                  properties: {
                    x: { type: Type.NUMBER },
                    y: { type: Type.NUMBER },
                  },
                  required: ['x', 'y'],
                },
              },
              required: ['type', 'description', 'dimensions', 'position'],
            },
            maintenance_notes: { type: Type.STRING },
            seasonal_tips: { type: Type.STRING },
          },
          required: [
            'design_name', 'total_area_sq_ft', 'zones', 'plants',
            'hardscape', 'focal_point',
            'maintenance_notes', 'seasonal_tips',
          ],
        },
      },
    });

    if (response && response.text) {
      try {
        const designData = JSON.parse(response.text);
        return Response.json({ source: 'gemini', design: designData });
      } catch {
        // fall through to fallback design below
      }
    }

    // Fallback expert design generator with rich species list
    const fallbackDesign = {
      design_name: `${mood} Backyard Sanctuary`,
      total_area_sq_ft: total_sq_ft,
      zones: [
        {
          id: 'zone_1',
          name: 'Main Dining & Outdoor Lounge',
          type: 'hardscape',
          dimensions: { length: Math.round(length * 0.4), width: Math.round(width * 0.4) },
          position: { x: Math.round(length * 0.1), y: Math.round(width * 0.1) },
          description: 'Permeable bluestone patio with pergola framing for outdoor dining and entertaining.',
        },
        {
          id: 'zone_2',
          name: 'Zen Pollinator Garden Border',
          type: 'planting_bed',
          dimensions: { length: Math.round(length * 0.8), width: Math.round(width * 0.25) },
          position: { x: Math.round(length * 0.1), y: Math.round(width * 0.65) },
          description: 'Layered perennial border with drought-tolerant pollinators, ornamental grasses, and evergreen structure.',
        },
        {
          id: 'zone_3',
          name: 'Focal Fire Pit & Reflection Corner',
          type: 'focal_seating',
          dimensions: { length: Math.round(length * 0.3), width: Math.round(width * 0.3) },
          position: { x: Math.round(length * 0.65), y: Math.round(width * 0.2) },
          description: 'Circular flagstone gathering space centered around a natural basalt stone fire bowl.',
        },
        {
          id: 'zone_4',
          name: 'Shade Canopy Relaxation Nook',
          type: 'shade_lounge',
          dimensions: { length: Math.round(length * 0.25), width: Math.round(width * 0.25) },
          position: { x: Math.round(length * 0.7), y: Math.round(width * 0.7) },
          description: 'Cool woodland retreat beneath specimen maples and delicate ferns.',
        },
      ],
      plants: [
        {
          id: 'plant_1',
          common_name: 'Japanese Bloodgood Maple',
          scientific_name: "Acer palmatum 'Bloodgood'",
          quantity: 1,
          mature_height_ft: 18,
          mature_width_ft: 15,
          spacing_ft: 12,
          water_needs: 'medium',
          sun_exposure: ['full_sun', 'partial_shade'],
          bloom_color: 'Deep Crimson Foliage',
          bloom_season: 'spring',
          category: 'tree',
          cost_per_unit: 145,
          hardiness_zones: ['5a', '5b', '6a', '6b', '7a', '7b', '8a', '8b'],
          position: { x: Math.round(length * 0.75), y: Math.round(width * 0.75) },
          notes: 'Stunning anchor specimen tree providing dappled shade and vibrant autumnal red foliage.',
        },
        {
          id: 'plant_2',
          common_name: 'Purple Coneflower',
          scientific_name: 'Echinacea purpurea',
          quantity: 8,
          mature_height_ft: 3,
          mature_width_ft: 2,
          spacing_ft: 1.5,
          water_needs: 'low',
          sun_exposure: ['full_sun'],
          bloom_color: 'Magenta / Purple',
          bloom_season: 'summer',
          category: 'perennial',
          cost_per_unit: 16,
          hardiness_zones: ['3a', '4a', '5a', '6a', '7a', '8a', '9a'],
          position: { x: Math.round(length * 0.2), y: Math.round(width * 0.7) },
          notes: 'Vibrant native prairie wildflower attracts goldfinches and monarch butterflies.',
        },
        {
          id: 'plant_3',
          common_name: 'Karl Foerster Feather Reed Grass',
          scientific_name: "Calamagrostis x acutiflora 'Karl Foerster'",
          quantity: 6,
          mature_height_ft: 5,
          mature_width_ft: 2,
          spacing_ft: 2,
          water_needs: 'low',
          sun_exposure: ['full_sun', 'partial_shade'],
          bloom_color: 'Golden Wheat',
          bloom_season: 'fall',
          category: 'ornamental_grass',
          cost_per_unit: 22,
          hardiness_zones: ['4a', '5a', '6a', '7a', '8a'],
          position: { x: Math.round(length * 0.35), y: Math.round(width * 0.72) },
          notes: 'Vertical architectural grass adding winter interest and gentle wind movement.',
        },
        {
          id: 'plant_4',
          common_name: 'English Lavender',
          scientific_name: "Lavandula angustifolia 'Hidecote'",
          quantity: 7,
          mature_height_ft: 2,
          mature_width_ft: 2.5,
          spacing_ft: 2,
          water_needs: 'low',
          sun_exposure: ['full_sun'],
          bloom_color: 'Deep Violet Blue',
          bloom_season: 'summer',
          category: 'shrub',
          cost_per_unit: 14,
          hardiness_zones: ['5a', '6a', '7a', '8a', '9a'],
          position: { x: Math.round(length * 0.15), y: Math.round(width * 0.25) },
          notes: 'Fragrant border planting lining patio walkway; highly attractive to honeybees.',
        },
        {
          id: 'plant_5',
          common_name: 'Black-Eyed Susan',
          scientific_name: "Rudbeckia fulgida 'Goldsturm'",
          quantity: 6,
          mature_height_ft: 2.5,
          mature_width_ft: 2,
          spacing_ft: 1.5,
          water_needs: 'low',
          sun_exposure: ['full_sun'],
          bloom_color: 'Golden Yellow',
          bloom_season: 'summer',
          category: 'perennial',
          cost_per_unit: 15,
          hardiness_zones: ['3a', '4a', '5a', '6a', '7a', '8a'],
          position: { x: Math.round(length * 0.45), y: Math.round(width * 0.75) },
          notes: 'Reliable long-blooming summer staple for naturalized drift plantings.',
        },
        {
          id: 'plant_6',
          common_name: 'Autumn Joy Sedum',
          scientific_name: "Hylotelephium 'Autumn Joy'",
          quantity: 5,
          mature_height_ft: 2,
          mature_width_ft: 2,
          spacing_ft: 1.5,
          water_needs: 'low',
          sun_exposure: ['full_sun'],
          bloom_color: 'Copper Pink / Rust',
          bloom_season: 'fall',
          category: 'perennial',
          cost_per_unit: 18,
          hardiness_zones: ['3a', '4a', '5a', '6a', '7a', '8a', '9a'],
          position: { x: Math.round(length * 0.55), y: Math.round(width * 0.7) },
          notes: 'Succulent-like foliage with late season copper flower heads for fall nectar.',
        },
        {
          id: 'plant_7',
          common_name: 'Korean Rock Fern',
          scientific_name: 'Polystichum tsus-simense',
          quantity: 4,
          mature_height_ft: 1.5,
          mature_width_ft: 1.5,
          spacing_ft: 1,
          water_needs: 'medium',
          sun_exposure: ['partial_shade', 'full_shade'],
          bloom_color: 'Evergreen Fronds',
          bloom_season: 'spring',
          category: 'fern',
          cost_per_unit: 19,
          hardiness_zones: ['6a', '7a', '8a', '9a'],
          position: { x: Math.round(length * 0.8), y: Math.round(width * 0.8) },
          notes: 'Neat evergreen fern clusters for shaded woodland garden understory.',
        },
        {
          id: 'plant_8',
          common_name: 'Limelight Hydrangea',
          scientific_name: "Hydrangea paniculata 'Limelight'",
          quantity: 3,
          mature_height_ft: 7,
          mature_width_ft: 6,
          spacing_ft: 5,
          water_needs: 'medium',
          sun_exposure: ['full_sun', 'partial_shade'],
          bloom_color: 'Lime Green to White',
          bloom_season: 'summer',
          category: 'shrub',
          cost_per_unit: 45,
          hardiness_zones: ['3a', '4a', '5a', '6a', '7a', '8a'],
          position: { x: Math.round(length * 0.1), y: Math.round(width * 0.45) },
          notes: 'Showstopping summer screening shrub with massive conical blooms.',
        },
        {
          id: 'plant_9',
          common_name: 'Dwarf Boxwood',
          scientific_name: "Buxus microphylla 'Winter Gem'",
          quantity: 6,
          mature_height_ft: 3,
          mature_width_ft: 3,
          spacing_ft: 2.5,
          water_needs: 'medium',
          sun_exposure: ['full_sun', 'partial_shade'],
          bloom_color: 'Evergreen Green',
          bloom_season: 'spring',
          category: 'shrub',
          cost_per_unit: 28,
          hardiness_zones: ['5a', '6a', '7a', '8a', '9a'],
          position: { x: Math.round(length * 0.05), y: Math.round(width * 0.2) },
          notes: 'Formal evergreen framework hedging along bluestone patio edge.',
        },
        {
          id: 'plant_10',
          common_name: 'Creeping Thyme Groundcover',
          scientific_name: "Thymus serpyllum 'Pink Chintz'",
          quantity: 12,
          mature_height_ft: 0.2,
          mature_width_ft: 1.5,
          spacing_ft: 1,
          water_needs: 'low',
          sun_exposure: ['full_sun'],
          bloom_color: 'Soft Pink',
          bloom_season: 'spring',
          category: 'groundcover',
          cost_per_unit: 7,
          hardiness_zones: ['4a', '5a', '6a', '7a', '8a', '9a'],
          position: { x: Math.round(length * 0.5), y: Math.round(width * 0.35) },
          notes: 'Fragrant stepable groundcover tucked into steppers and flagstone gaps.',
        },
      ],
      hardscape: [
        {
          id: 'hard_1',
          type: 'patio',
          material: 'Natural Thermal Bluestone Pavers',
          dimensions: { length: Math.round(length * 0.4), width: Math.round(width * 0.35) },
          position: { x: Math.round(length * 0.08), y: Math.round(width * 0.08) },
          cost_per_sq_ft: 18,
        },
        {
          id: 'hard_2',
          type: 'path',
          material: 'Decomposed Granite with Basalt Steppers',
          dimensions: { length: Math.round(length * 0.35), width: 4 },
          position: { x: Math.round(length * 0.45), y: Math.round(width * 0.25) },
          cost_per_sq_ft: 9,
        },
        {
          id: 'hard_3',
          type: 'mulch_bed',
          material: 'Double-Shredded Cedar Bark Mulch',
          dimensions: { length: Math.round(length * 0.8), width: Math.round(width * 0.25) },
          position: { x: Math.round(length * 0.1), y: Math.round(width * 0.65) },
          cost_per_sq_ft: 3,
        },
      ],
      focal_point: {
        type: 'fire_pit',
        description: 'Smokeless steel & natural basalt stone fire bowl with surrounding curved cedar benches.',
        dimensions: { width: 4, depth: 4 },
        position: { x: Math.round(length * 0.7), y: Math.round(width * 0.25) },
      },
      maintenance_notes: 'Apply 2-3 inches of organic cedar mulch every spring to retain moisture and suppress weeds. Prune hydrangeas in early spring. Cut back ornamental grasses to 4 inches above ground in late February.',
      seasonal_tips: 'Spring: Divide perennials every 3 years. Summer: Water deep twice weekly during heat spells. Fall: Leave coneflower seedheads for winter bird foraging. Winter: Protect boxwood roots with heavy mulch layer.',
    };

    return Response.json({ source: 'fallback', design: fallbackDesign as ExpertLandscapeDesign });
  } catch (err) {
    console.error('Error generating expert landscape design:', err);
    return Response.json({ error: 'Failed to generate landscape design' }, { status: 500 });
  }
}
