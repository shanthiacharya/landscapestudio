import { priceDesign, priceForHardscape } from '@/lib/pricing';
import { BudgetFit, ExpertLandscapeDesign } from '@/lib/types';

// An LLM can be *asked* to respect a budget (see lib/budgetGuidance.ts) but
// never *trusted* to hit a number. This module is the guarantee: given a
// priced design and a ceiling, it trims until the design fits, or reports
// honestly that it couldn't.
//
// Levers are applied in order, least-destructive first, and only while the
// design is still over budget:
//   1. reduce plant quantities   — every species survives, so the Plants tab
//                                  and the 2D map keep all their entries
//   2. downgrade hardscape material — layout untouched, just cheaper stone
//   3. shrink hardscape area     — changes proportions, keeps every element
//   4. drop plants               — last resort; this is the only lever that
//                                  removes rows the user can see
//
// Invariants held throughout: quantity never below 1, species never below
// MIN_SPECIES, the focal point is never touched, and plant `position` values
// are never modified (the 2D blueprint stays valid).

const MIN_SPECIES = 5;
const MIN_AREA_FRACTION = 0.4;
const MIN_HARDSCAPE_SQ_FT = 1;
const PREMIUM_MATERIAL_THRESHOLD = 13;

// Cheaper stand-ins by hardscape type, priced via the same keyword table in
// lib/pricing.ts that everything else is charged against.
const MATERIAL_DOWNGRADES: Record<string, string> = {
  patio: 'Concrete Pavers',
  path: 'Decomposed Granite',
  deck: 'Pressure-Treated Wood Deck',
  mulch_bed: 'Shredded Bark Mulch',
};

function totalOf(design: ExpertLandscapeDesign): number {
  return priceDesign(design).estimated_cost.total_materials;
}

/**
 * Trims a design until its material total fits within `budget`.
 *
 * Returns the design unchanged when `budget` is null (no ceiling set) or when
 * the design already fits. Never reports success it didn't achieve: if even
 * maximum trimming leaves the design over budget, `withinBudget` is false and
 * `finalTotal` is the real number.
 *
 * Deterministic and idempotent — fitting an already-fitted design is a no-op,
 * which is what the property tests in lib/__tests__/budgetFit.test.ts pin down.
 */
export function fitDesignToBudget(
  design: ExpertLandscapeDesign,
  budget: number | null
): { design: ExpertLandscapeDesign; budgetFit: BudgetFit } {
  const priced = priceDesign(design);
  const originalTotal = priced.estimated_cost.total_materials;

  // Already fitted against this exact ceiling — return it untouched. Without
  // this, re-running the cost step on an unreachable budget would trim again
  // on every pass (the area floors are relative to current dimensions, so
  // hardscape would shrink toward nothing), and reopening a saved design
  // would quietly shrink it further each time.
  const prior = design.budget_fit;
  if (prior && prior.target_budget === budget) {
    return { design: priced, budgetFit: { ...prior, final_total: originalTotal } };
  }

  const noop = (withinBudget: boolean): { design: ExpertLandscapeDesign; budgetFit: BudgetFit } => {
    const budgetFit: BudgetFit = {
      target_budget: budget,
      within_budget: withinBudget,
      original_total: originalTotal,
      final_total: originalTotal,
      adjustments: [],
    };
    return { design: { ...priced, budget_fit: budgetFit }, budgetFit };
  };

  if (budget === null) return noop(true);
  if (originalTotal <= budget) return noop(true);

  const adjustments: string[] = [];
  let working: ExpertLandscapeDesign = priced;

  // --- Lever 1: reduce plant quantities -------------------------------------
  // Applied iteratively because flooring at 1 removes savings from the pool,
  // so a single proportional pass would undershoot the needed reduction.
  const originalQuantities = working.plants.map((p) => p.quantity);
  for (let pass = 0; pass < 6 && totalOf(working) > budget; pass++) {
    const current = totalOf(working);
    const hardscapeCost = working.estimated_cost.hardscape;
    const plantBudget = Math.max(budget - hardscapeCost, 0);
    const plantCost = current - hardscapeCost;
    if (plantCost <= 0) break;

    const scale = Math.min(1, plantBudget / plantCost);
    if (scale >= 0.999) break;

    working = priceDesign({
      ...working,
      plants: working.plants.map((p) => ({
        ...p,
        quantity: Math.max(1, Math.floor(p.quantity * scale)),
      })),
    });
  }
  const reducedCount = working.plants.filter((p, i) => p.quantity < originalQuantities[i]).length;
  if (reducedCount > 0) {
    adjustments.push(`Reduced planting quantities for ${reducedCount} species to fit the budget.`);
  }

  // --- Lever 2: downgrade premium hardscape materials -----------------------
  if (totalOf(working) > budget) {
    let swapped = 0;
    const hardscape = working.hardscape.map((item) => {
      const replacement = MATERIAL_DOWNGRADES[item.type];
      if (!replacement) return item;
      const newRate = priceForHardscape(replacement, item.type);
      if (item.cost_per_sq_ft <= PREMIUM_MATERIAL_THRESHOLD || newRate >= item.cost_per_sq_ft) {
        return item;
      }
      swapped++;
      return { ...item, material: replacement, cost_per_sq_ft: newRate };
    });
    if (swapped > 0) {
      working = priceDesign({ ...working, hardscape });
      adjustments.push(`Substituted more economical materials for ${swapped} hardscape element(s).`);
    }
  }

  // --- Lever 3: shrink hardscape areas --------------------------------------
  if (totalOf(working) > budget) {
    const current = totalOf(working);
    const plantsCost = working.estimated_cost.plants;
    const hardscapeCost = current - plantsCost;
    const allowance = Math.max(budget - plantsCost, 0);

    if (hardscapeCost > 0 && allowance < hardscapeCost) {
      const scale = Math.max(MIN_AREA_FRACTION, allowance / hardscapeCost);
      const linear = Math.sqrt(scale); // shrink both sides to preserve shape
      working = priceDesign({
        ...working,
        hardscape: working.hardscape.map((item) => {
          const length = Math.max(MIN_HARDSCAPE_SQ_FT, Math.round(item.dimensions.length * linear));
          const width = Math.max(MIN_HARDSCAPE_SQ_FT, Math.round(item.dimensions.width * linear));
          return { ...item, dimensions: { length, width } };
        }),
      });
      adjustments.push(`Scaled hardscape areas down to about ${Math.round(scale * 100)}% to fit the budget.`);
    }
  }

  // --- Lever 4: drop plants (last resort) -----------------------------------
  if (totalOf(working) > budget && working.plants.length > MIN_SPECIES) {
    // Most expensive line items first — dropping one $350 tree beats dropping
    // a dozen $8 groundcovers. Ties broken by id so the result is stable.
    const byLineCost = [...working.plants].sort((a, b) => {
      const diff = b.cost_per_unit * b.quantity - a.cost_per_unit * a.quantity;
      return diff !== 0 ? diff : String(a.id).localeCompare(String(b.id));
    });

    const dropped: string[] = [];
    let candidate = working;
    for (const plant of byLineCost) {
      if (totalOf(candidate) <= budget) break;
      if (candidate.plants.length <= MIN_SPECIES) break;
      candidate = priceDesign({
        ...candidate,
        plants: candidate.plants.filter((p) => p.id !== plant.id),
      });
      dropped.push(plant.common_name);
    }
    if (dropped.length > 0) {
      working = candidate;
      adjustments.push(
        `Removed ${dropped.length} higher-cost species to fit the budget: ${dropped.join(', ')}.`
      );
    }
  }

  const finalTotal = totalOf(working);
  const withinBudget = finalTotal <= budget;
  if (!withinBudget) {
    adjustments.push(
      `Could not reach $${budget.toLocaleString()} without stripping the design below a workable minimum — this plan is $${(finalTotal - budget).toLocaleString()} over.`
    );
  }

  const budgetFit: BudgetFit = {
    target_budget: budget,
    within_budget: withinBudget,
    original_total: originalTotal,
    final_total: finalTotal,
    adjustments,
  };

  return { design: { ...working, budget_fit: budgetFit }, budgetFit };
}
