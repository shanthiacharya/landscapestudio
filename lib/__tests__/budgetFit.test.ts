import { describe, expect, it } from 'vitest';
import { fitDesignToBudget } from '@/lib/budgetFit';
import { priceDesign } from '@/lib/pricing';
import { loadFixtureDesigns } from './helpers';

const fixtures = loadFixtureDesigns();
const BUDGETS = [500, 1000, 2500, 5000, 10000, 50000];

// Every (fixture x budget) pair, so the properties below are asserted across
// the whole matrix rather than one lucky case.
const matrix = fixtures.flatMap(({ name, design }) =>
  BUDGETS.map((budget) => ({ name, design, budget, label: `${name} @ $${budget}` }))
);

describe('fitDesignToBudget — the guarantee', () => {
  it.each(matrix)('$label: lands within budget, or says plainly that it did not', ({ design, budget }) => {
    const { budgetFit } = fitDesignToBudget(design, budget);

    // The core promise: a stated budget is honored, and when it genuinely
    // cannot be, the result must not claim otherwise.
    if (budgetFit.within_budget) {
      expect(budgetFit.final_total).toBeLessThanOrEqual(budget);
    } else {
      expect(budgetFit.final_total).toBeGreaterThan(budget);
      // An unreachable budget must be explained, not silently swallowed.
      expect(budgetFit.adjustments.join(' ')).toMatch(/over/i);
    }
  });

  it.each(matrix)('$label: reported final_total matches the design it returns', ({ design, budget }) => {
    const { design: fitted, budgetFit } = fitDesignToBudget(design, budget);
    // Guards against the headline number drifting from the actual line items.
    expect(fitted.estimated_cost.total_materials).toBe(budgetFit.final_total);
  });
});

describe('fitDesignToBudget — determinism and idempotency', () => {
  it.each(matrix)('$label: is deterministic', ({ design, budget }) => {
    expect(fitDesignToBudget(design, budget)).toEqual(fitDesignToBudget(design, budget));
  });

  it.each(matrix)('$label: fitting twice equals fitting once', ({ design, budget }) => {
    const once = fitDesignToBudget(design, budget);
    const twice = fitDesignToBudget(once.design, budget);
    // Re-running the cost step (e.g. a retry, or re-opening a saved design)
    // must not trim the design a second time.
    expect(twice.design.plants).toEqual(once.design.plants);
    expect(twice.design.hardscape).toEqual(once.design.hardscape);
    expect(twice.budgetFit.final_total).toBe(once.budgetFit.final_total);
  });
});

describe('fitDesignToBudget — invariants that protect the design', () => {
  it.each(matrix)('$label: never drops a plant below quantity 1', ({ design, budget }) => {
    const { design: fitted } = fitDesignToBudget(design, budget);
    for (const plant of fitted.plants) {
      expect(plant.quantity).toBeGreaterThanOrEqual(1);
      expect(Number.isInteger(plant.quantity)).toBe(true);
    }
  });

  it.each(matrix)('$label: never modifies plant positions', ({ design, budget }) => {
    const { design: fitted } = fitDesignToBudget(design, budget);
    // The 2D blueprint plots these; trimming cost must not move plants around.
    for (const plant of fitted.plants) {
      const original = design.plants.find((p) => p.id === plant.id);
      expect(plant.position).toEqual(original?.position);
    }
  });

  it.each(matrix)('$label: never strips the design below a workable minimum', ({ design, budget }) => {
    const { design: fitted } = fitDesignToBudget(design, budget);
    const floor = Math.min(5, design.plants.length);
    expect(fitted.plants.length).toBeGreaterThanOrEqual(floor);
  });

  it.each(matrix)('$label: never removes the focal point or hardscape elements', ({ design, budget }) => {
    const { design: fitted } = fitDesignToBudget(design, budget);
    expect(fitted.focal_point).toEqual(design.focal_point);
    // Hardscape may shrink or change material, but elements are never deleted.
    expect(fitted.hardscape).toHaveLength(design.hardscape.length);
    for (const item of fitted.hardscape) {
      expect(item.dimensions.length).toBeGreaterThan(0);
      expect(item.dimensions.width).toBeGreaterThan(0);
    }
  });

  it.each(matrix)('$label: only ever removes plants that were really there', ({ design, budget }) => {
    const { design: fitted } = fitDesignToBudget(design, budget);
    const originalIds = new Set(design.plants.map((p) => p.id));
    // Trimming must never invent a plant — the same rule Part D enforces.
    for (const plant of fitted.plants) {
      expect(originalIds.has(plant.id)).toBe(true);
    }
  });
});

describe('fitDesignToBudget — pass-through cases', () => {
  it.each(fixtures)('$name: leaves the design untouched when no budget is set', ({ design }) => {
    const { design: fitted, budgetFit } = fitDesignToBudget(design, null);
    const priced = priceDesign(design);

    expect(budgetFit.within_budget).toBe(true);
    expect(budgetFit.target_budget).toBeNull();
    expect(budgetFit.adjustments).toEqual([]);
    expect(fitted.plants).toEqual(priced.plants);
    expect(fitted.hardscape).toEqual(priced.hardscape);
  });

  it.each(fixtures)('$name: leaves the design untouched when already under budget', ({ design }) => {
    const baseline = priceDesign(design).estimated_cost.total_materials;
    const generous = baseline * 10;
    const { design: fitted, budgetFit } = fitDesignToBudget(design, generous);

    expect(budgetFit.within_budget).toBe(true);
    expect(budgetFit.adjustments).toEqual([]);
    expect(budgetFit.final_total).toBe(baseline);
    expect(fitted.plants).toEqual(priceDesign(design).plants);
  });
});
