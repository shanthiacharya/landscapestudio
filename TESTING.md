# LandscapeAI Testing Guide

**Rewritten 2026-08-17.** The manual 1-10 scoring rubric that used to live at the bottom of this file has been replaced by automated evals — its criteria ("cost matches budget", "no overlaps", "climate-appropriate") are now assertions in `evals/run.ts`. The stale `/api/generate-copy` section is gone; that route was removed.

---

## The three layers

| Layer | Command | Cost | What it catches |
|---|---|---|---|
| Deterministic tests | `npm test` | free, ~200ms | Pricing math, budget-fit guarantees, no fabricated plants, cross-surface consistency |
| Live output evals | `npm run eval` | real API calls, ~2 min | Whether Gemini's actual output respects budget, bounds, and schema |
| Manual UI pass | see below | your time | Layout, interaction, anything visual |

---

## Layer 1: `npm test` (Vitest)

Deterministic suites in `lib/__tests__/`, run against **captured real Gemini responses** in `lib/__tests__/fixtures/` — so they exercise the shapes the model actually emits (underscore material names, loose category strings) rather than tidy hand-written objects that would pass regardless.

- **`pricing.test.ts`** — category interpolation and clamping, keyword-ordering traps (`decomposed granite` must beat bare `granite`), separator normalization, and the invariant that `total_materials` always equals the sum of its own line items.
- **`budgetFit.test.ts`** — the important one. Property-style across every (fixture × budget) pair: a stated budget is honored or honestly reported as missed; the result is deterministic and idempotent; quantities never drop below 1; plant **positions are never modified** (the 2D blueprint depends on them); the focal point is never removed; no plant is ever invented.
- **`reconcileDesign.test.ts`** — regression lock on the fabricated-plants bug (see below).
- **`designSelectors.test.ts`** — the Plants tab, 2D blueprint, and PDF all read `getPlantList()`, so "every surface shows the same species" is one assertion instead of a manual three-way comparison.

### Capturing new fixtures

```bash
curl -s -X POST http://localhost:3000/api/generate-expert-design \
  -H "Content-Type: application/json" \
  -d '{"mood":"Modern Zen Oasis","length":40,"width":30,"sun_exposure":"full_sun","zip":"98101","budget":2000}' \
  -o lib/__tests__/fixtures/design-budget-2000.json
```

Every `.json` in the fixtures directory is picked up automatically. Include a no-budget capture and at least one per budget tier.

---

## Layer 2: `npm run eval` (live model output)

Needs a dev server running (`npm run dev`). Hits the real Gemini-backed routes across a scenario matrix of budget tiers × styles × ZIPs.

Because model output is non-deterministic, **every check is a pass-rate, not a binary assertion** — one design coming back with 19 species instead of 16 is noise; that check failing 40% of the time is a regression. Exits non-zero if any rate falls below `EVAL_THRESHOLD` (default 0.9).

Checks: valid JSON · used Gemini (not the fallback) · species count fits the budget tier · all positions within yard bounds · no duplicate species · **every plant has a scientific name** · valid categories · **raw output within budget** · **final design within budget**.

### The two budget numbers, and why they're separate

- `raw-output-within-budget` — did the **prompt alone** keep Gemini within budget?
- `final-design-within-budget` — did the **deterministic fitter** (`lib/budgetFit.ts`) guarantee it?

If `final` is 100% but `raw` is low, the prompt isn't pulling its weight and every design is being silently trimmed. Watch the gap, not just the second number.

Results are written to `evals/results/<timestamp>.json` (gitignored).

---

## Layer 3: Manual UI pass

### Home page (`/`)
- [ ] All sections render; hero CTA navigates to `/builder`
- [ ] No broken images: `[...document.images].filter(i => i.complete && i.naturalWidth === 0)` is empty

### Studio (`/builder`)
- [ ] Upload from device / link / sample yard all start a generation
- [ ] Loading overlay steps through synthesis → pricing → PDF
- [ ] Before/After toggle cross-fades without the frame resizing
- [ ] All four tabs render: 3D Render, 2D CAD Blueprint, Plants, Cost Estimate
- [ ] **Plants tab, 2D blueprint, and downloaded PDF list identical species** — no blank scientific names, no pins stacked in the map's corner
- [ ] Cost Estimate shows within/over budget honestly, and lists adjustments when trimming happened
- [ ] Selecting "No limit" produces a richer design than a $1-3k selection
- [ ] Clicking a style thumbnail mid-generation doesn't let stale results overwrite newer ones

---

## Known behavioral notes

- **The render is a concept, not a bill of materials.** The 3D image is generated from the fast design skeleton, in parallel with the full design, and budget-fitting happens after both. If the fitter trims, the image can show a slightly lusher yard than the itemized plan. Rendering after fitting would re-serialize the pipeline and roughly double latency.
- **Budget is a hard cap only when set.** No selection means best-case with no ceiling.
- **Two bugs these tests now lock down**, both found by the tests themselves: `reconcileWithSkeleton` used to fabricate plant rows with blank scientific names and `{0,0}` positions; and `priceForHardscape` charged `decomposed_granite` at $16/sq ft instead of $6 because the multi-word rule expected a space.
