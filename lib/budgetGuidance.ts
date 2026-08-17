// Turns a budget ceiling into concrete, actionable guidance for the design
// prompts. Kept separate from lib/pricing.ts (which prices a finished design)
// and lib/budgetFit.ts (which trims one) so all three agree on the same tiers
// and the same published price ranges.
//
// The species bands matter as much as the dollar figure: the original prompt
// asked for 20-35 species regardless of budget, which on its own guarantees a
// $2,000 design comes back at 2-3x over.

export interface BudgetGuidance {
  minSpecies: number;
  maxSpecies: number;
  maxHardscapeSqFt: number;
}

export function budgetGuidanceFor(budget: number): BudgetGuidance {
  if (budget < 3000) {
    return { minSpecies: 10, maxSpecies: 16, maxHardscapeSqFt: Math.round((budget * 0.45) / 10) };
  }
  if (budget <= 8000) {
    return { minSpecies: 16, maxSpecies: 24, maxHardscapeSqFt: Math.round((budget * 0.45) / 12) };
  }
  return { minSpecies: 20, maxSpecies: 35, maxHardscapeSqFt: Math.round((budget * 0.45) / 14) };
}

// The price ranges quoted here are the same ones lib/pricing.ts charges the
// finished design against, so the model is estimating with our numbers rather
// than its own priors.
export function budgetConstraintBlock(budget: number): string {
  const { minSpecies, maxSpecies, maxHardscapeSqFt } = budgetGuidanceFor(budget);
  return `
HARD BUDGET CONSTRAINT — THIS IS NOT A SUGGESTION:
The homeowner's total materials budget is $${budget.toLocaleString()}. The sum of all plant costs (quantity x unit price) plus all hardscape costs (area x $/sq ft) MUST NOT EXCEED $${budget.toLocaleString()}.
To stay within it:
- Include only ${minSpecies}-${maxSpecies} plant species, and keep quantities modest.
- Keep total hardscape area at or below ${maxHardscapeSqFt} sq ft, and prefer economical materials (mulch, decomposed granite, gravel, concrete pavers) over premium ones (bluestone, travertine, composite decking) unless the budget clearly allows.
- Price your selections against these typical retail costs: trees $120-350 each, shrubs $28-90 each, perennials and ornamental grasses $10-35 each, groundcover $6-15 each; hardscape ranges from $3/sq ft (mulch) and $6/sq ft (decomposed granite) up to $16/sq ft (flagstone) and $28/sq ft (composite decking), with concrete pavers around $13/sq ft.
- Before finalizing, add up your own estimate and confirm it lands under $${budget.toLocaleString()}. A smaller number of well-chosen, well-placed plants within budget is far better than an ambitious design the homeowner cannot afford.`;
}
