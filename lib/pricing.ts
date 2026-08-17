import { ExpertLandscapeDesign } from '@/lib/types';

// Typical U.S. retail nursery price range per unit, by plant category.
// `referenceHeightFt` is the mature height at which a plant in this category
// tops out the range — smaller specimens within the category price toward `low`.
const PLANT_PRICE_TABLE: Record<string, { low: number; high: number; referenceHeightFt: number }> = {
  tree: { low: 120, high: 350, referenceHeightFt: 40 },
  shrub: { low: 28, high: 90, referenceHeightFt: 8 },
  perennial: { low: 10, high: 28, referenceHeightFt: 4 },
  ornamental_grass: { low: 15, high: 35, referenceHeightFt: 6 },
  groundcover: { low: 6, high: 15, referenceHeightFt: 1.5 },
  vine: { low: 15, high: 40, referenceHeightFt: 15 },
  fern: { low: 12, high: 30, referenceHeightFt: 3 },
  succulent: { low: 8, high: 22, referenceHeightFt: 2 },
  annual: { low: 4, high: 10, referenceHeightFt: 2 },
  bulb: { low: 3, high: 9, referenceHeightFt: 1.5 },
  other: { low: 15, high: 40, referenceHeightFt: 6 },
};

function normalizePlantCategory(raw?: string): keyof typeof PLANT_PRICE_TABLE {
  const s = (raw || '').toLowerCase();
  if (s.includes('tree')) return 'tree';
  if (s.includes('shrub') || s.includes('bush')) return 'shrub';
  if (s.includes('grass')) return 'ornamental_grass';
  if (s.includes('ground') || s.includes('cover')) return 'groundcover';
  if (s.includes('vine') || s.includes('climb')) return 'vine';
  if (s.includes('fern')) return 'fern';
  if (s.includes('succulent') || s.includes('cactus')) return 'succulent';
  if (s.includes('annual')) return 'annual';
  if (s.includes('bulb')) return 'bulb';
  if (s.includes('perennial')) return 'perennial';
  return 'other';
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(Math.max(n, min), max);
}

export function priceForPlant(category: string | undefined, matureHeightFt: number): number {
  const { low, high, referenceHeightFt } = PLANT_PRICE_TABLE[normalizePlantCategory(category)];
  const heightFactor = clamp((matureHeightFt || 0) / referenceHeightFt, 0.25, 1);
  return Math.round(low + (high - low) * heightFactor);
}

// Ordered most-specific-first: the first matching keyword wins.
const HARDSCAPE_KEYWORD_PRICE: Array<[RegExp, number]> = [
  [/composite|trex/i, 28],
  [/redwood|cedar deck|wood deck|timber deck/i, 22],
  [/travertine/i, 20],
  [/bluestone/i, 18],
  [/slate/i, 17],
  [/flagstone/i, 16],
  [/decomposed granite/i, 6],
  [/granite/i, 16],
  [/limestone/i, 15],
  [/brick/i, 12],
  [/stamped concrete/i, 11],
  [/stepping stone|stepper/i, 10],
  [/paver/i, 13],
  [/concrete/i, 8],
  [/crushed stone|gravel/i, 4],
  [/synthetic turf|artificial turf/i, 12],
  [/turf|sod|\bgrass\b/i, 5],
  [/mulch|bark|wood chip/i, 3],
];

const HARDSCAPE_TYPE_FALLBACK: Record<string, number> = {
  patio: 15,
  path: 9,
  deck: 24,
  mulch_bed: 3,
};

export function priceForHardscape(material: string, type: string): number {
  // The model returns material names in mixed shapes — "Decomposed Granite",
  // "decomposed_granite", "decomposed-granite". Normalize separators to spaces
  // first, otherwise multi-word rules silently miss and fall through to a
  // broader (and much pricier) one: "decomposed_granite" would skip the $6
  // rule and match plain /granite/ at $16.
  const normalized = (material || '').replace(/[_-]+/g, ' ');
  for (const [pattern, price] of HARDSCAPE_KEYWORD_PRICE) {
    if (pattern.test(normalized)) return price;
  }
  return HARDSCAPE_TYPE_FALLBACK[type] ?? 12;
}

// Overwrites every cost field on a design with lookup-table prices and
// recomputes the totals from those line items, so `estimated_cost` can never
// drift from what's actually itemized — whether the design came from the
// model or the static fallback.
export function priceDesign(design: ExpertLandscapeDesign): ExpertLandscapeDesign {
  let plantsCost = 0;
  const plants = design.plants.map((plant) => {
    const cost_per_unit = priceForPlant((plant as { category?: string }).category, plant.mature_height_ft);
    plantsCost += cost_per_unit * plant.quantity;
    return { ...plant, cost_per_unit };
  });

  let hardscapeCost = 0;
  const hardscape = design.hardscape.map((item) => {
    const sqFt = item.dimensions.length * item.dimensions.width;
    const cost_per_sq_ft = priceForHardscape(item.material, item.type);
    hardscapeCost += sqFt * cost_per_sq_ft;
    return { ...item, cost_per_sq_ft };
  });

  return {
    ...design,
    plants,
    hardscape,
    estimated_cost: {
      plants: Math.round(plantsCost),
      hardscape: Math.round(hardscapeCost),
      total_materials: Math.round(plantsCost + hardscapeCost),
    },
  };
}
