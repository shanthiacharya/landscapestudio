import { describe, expect, it } from 'vitest';
import { priceDesign, priceForHardscape, priceForPlant } from '@/lib/pricing';
import { loadFixtureDesigns } from './helpers';

describe('priceForPlant', () => {
  it('interpolates between the category low and high by mature height', () => {
    // shrub: low 28, high 90, reference height 8ft
    expect(priceForPlant('shrub', 8)).toBe(90); // at reference height -> high
    expect(priceForPlant('shrub', 4)).toBe(59); // halfway -> 28 + 62*0.5
  });

  it('clamps the height factor to [0.25, 1] so extremes stay sane', () => {
    // A 0ft and a 1ft shrub both floor at 0.25 -> 28 + 62*0.25
    expect(priceForPlant('shrub', 0)).toBe(44);
    expect(priceForPlant('shrub', 1)).toBe(44);
    // A shrub taller than its reference height doesn't exceed the high price
    expect(priceForPlant('shrub', 500)).toBe(90);
  });

  it('normalizes loose category strings the model actually emits', () => {
    expect(priceForPlant('Small Tree', 40)).toBe(priceForPlant('tree', 40));
    expect(priceForPlant('Ornamental Grass', 6)).toBe(priceForPlant('ornamental_grass', 6));
    expect(priceForPlant('Evergreen Shrub', 8)).toBe(priceForPlant('shrub', 8));
  });

  it('falls back to the "other" band for unrecognized categories', () => {
    expect(priceForPlant('moon rock', 6)).toBe(priceForPlant('other', 6));
    expect(priceForPlant(undefined, 6)).toBe(priceForPlant('other', 6));
  });
});

describe('priceForHardscape', () => {
  it('matches the most specific keyword first', () => {
    // Ordering trap: "decomposed granite" must win over bare "granite".
    expect(priceForHardscape('Decomposed Granite', 'path')).toBe(6);
    expect(priceForHardscape('Granite Setts', 'path')).toBe(16);
  });

  it('regression: underscore and hyphen separators still match multi-word rules', () => {
    // Gemini emits "decomposed_granite" as often as "Decomposed Granite".
    // Before normalization this fell through to /granite/ and was charged
    // $16/sq ft instead of $6 — a 2.7x overcharge on the cheapest material.
    expect(priceForHardscape('decomposed_granite', 'path')).toBe(6);
    expect(priceForHardscape('decomposed-granite', 'path')).toBe(6);
    expect(priceForHardscape('stamped_concrete', 'patio')).toBe(11);
    expect(priceForHardscape('wood_deck', 'deck')).toBe(22);
  });

  it('falls back by hardscape type when no material keyword matches', () => {
    expect(priceForHardscape('unobtainium', 'patio')).toBe(15);
    expect(priceForHardscape('', 'deck')).toBe(24);
    expect(priceForHardscape('unobtainium', 'unknown_type')).toBe(12);
  });
});

describe('priceDesign', () => {
  const fixtures = loadFixtureDesigns();

  it.each(fixtures)('$name: total equals the sum of its own line items', ({ design }) => {
    const priced = priceDesign(design);
    const plants = priced.plants.reduce((sum, p) => sum + p.cost_per_unit * p.quantity, 0);
    const hardscape = priced.hardscape.reduce(
      (sum, h) => sum + h.dimensions.length * h.dimensions.width * h.cost_per_sq_ft,
      0
    );

    // This invariant is the whole reason pricing moved off the LLM: the
    // headline number can never drift from what's itemized below it.
    expect(priced.estimated_cost.plants).toBe(Math.round(plants));
    expect(priced.estimated_cost.hardscape).toBe(Math.round(hardscape));
    expect(priced.estimated_cost.total_materials).toBe(Math.round(plants + hardscape));
  });

  it.each(fixtures)('$name: is idempotent', ({ design }) => {
    expect(priceDesign(priceDesign(design))).toEqual(priceDesign(design));
  });

  it.each(fixtures)('$name: never produces negative or NaN costs', ({ design }) => {
    const priced = priceDesign(design);
    for (const p of priced.plants) {
      expect(Number.isFinite(p.cost_per_unit)).toBe(true);
      expect(p.cost_per_unit).toBeGreaterThan(0);
    }
    for (const h of priced.hardscape) {
      expect(Number.isFinite(h.cost_per_sq_ft)).toBe(true);
      expect(h.cost_per_sq_ft).toBeGreaterThan(0);
    }
    expect(priced.estimated_cost.total_materials).toBeGreaterThanOrEqual(0);
  });
});
