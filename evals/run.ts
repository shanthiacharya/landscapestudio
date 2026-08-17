/**
 * Live output evals for the design pipeline.
 *
 * These hit the real Gemini-backed routes, so they cost API calls and take
 * minutes — they are deliberately NOT part of `npm test`. Run on demand:
 *
 *   npm run dev        # in one terminal
 *   npm run eval       # in another
 *
 * Because model output is non-deterministic, every check is recorded as a
 * pass-RATE across N scenarios rather than a binary assertion. A single run
 * producing 19 plants instead of 16 is noise; that check failing 40% of the
 * time is a regression.
 *
 * This formalizes the manual 1-10 rubric that used to live in TESTING.md.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fitDesignToBudget } from '../lib/budgetFit';
import { budgetGuidanceFor } from '../lib/budgetGuidance';
import { ExpertLandscapeDesign } from '../lib/types';

const BASE_URL = process.env.EVAL_BASE_URL || 'http://localhost:3000';
const PASS_THRESHOLD = Number(process.env.EVAL_THRESHOLD || 0.9);

const PLANT_CATEGORIES = new Set([
  'tree', 'shrub', 'perennial', 'ornamental_grass', 'groundcover',
  'vine', 'fern', 'succulent', 'annual', 'bulb', 'other',
]);

interface Scenario {
  label: string;
  budget: number | null;
  mood: string;
  zip: string;
  length: number;
  width: number;
}

const SCENARIOS: Scenario[] = [
  { label: 'no-budget / zen / seattle', budget: null, mood: 'Modern Zen Oasis', zip: '98101', length: 40, width: 30 },
  { label: '$2k / zen / seattle', budget: 2000, mood: 'Modern Zen Oasis', zip: '98101', length: 40, width: 30 },
  { label: '$2k / cottage / nyc', budget: 2000, mood: 'English Cottage Garden', zip: '10001', length: 30, width: 20 },
  { label: '$5k / cottage / nyc', budget: 5000, mood: 'English Cottage Garden', zip: '10001', length: 40, width: 30 },
  { label: '$5k / xeriscape / phoenix', budget: 5000, mood: 'Drought-Tolerant Desert Xeriscape', zip: '85001', length: 40, width: 30 },
  { label: '$10k / xeriscape / phoenix', budget: 10000, mood: 'Drought-Tolerant Desert Xeriscape', zip: '85001', length: 60, width: 40 },
];

type CheckName =
  | 'valid-json'
  | 'used-gemini'
  | 'species-count-fits-budget-tier'
  | 'positions-within-bounds'
  | 'no-duplicate-species'
  | 'scientific-names-present'
  | 'valid-categories'
  | 'raw-output-within-budget'
  | 'final-design-within-budget';

interface RunResult {
  scenario: string;
  checks: Partial<Record<CheckName, boolean>>;
  notes: string[];
}

function checkDesign(design: ExpertLandscapeDesign, s: Scenario, source: string): RunResult {
  const checks: Partial<Record<CheckName, boolean>> = {};
  const notes: string[] = [];

  checks['valid-json'] = true;
  checks['used-gemini'] = source === 'gemini';

  const plants = design.plants || [];

  // Species count should track the budget tier — the flat "20-35 species"
  // instruction was itself a primary cause of budget overruns.
  if (s.budget === null) {
    checks['species-count-fits-budget-tier'] = plants.length >= 18 && plants.length <= 38;
  } else {
    const { minSpecies, maxSpecies } = budgetGuidanceFor(s.budget);
    // Small tolerance: the model rounding to 17 on a 10-16 ask isn't a defect.
    const ok = plants.length >= minSpecies - 2 && plants.length <= maxSpecies + 2;
    checks['species-count-fits-budget-tier'] = ok;
    if (!ok) notes.push(`species ${plants.length}, expected ~${minSpecies}-${maxSpecies}`);
  }

  const outOfBounds = plants.filter(
    (p) => !p.position || p.position.x < 0 || p.position.x > s.length || p.position.y < 0 || p.position.y > s.width
  );
  checks['positions-within-bounds'] = outOfBounds.length === 0;
  if (outOfBounds.length) notes.push(`${outOfBounds.length} plant(s) outside the ${s.length}x${s.width} yard`);

  const names = plants.map((p) => (p.common_name || '').toLowerCase());
  checks['no-duplicate-species'] = new Set(names).size === names.length;

  // Blank scientific names were the visible tell of fabricated plant rows.
  const blank = plants.filter((p) => !p.scientific_name || !p.scientific_name.trim());
  checks['scientific-names-present'] = blank.length === 0;
  if (blank.length) notes.push(`${blank.length} plant(s) missing a scientific name`);

  const badCategory = plants.filter((p) => !PLANT_CATEGORIES.has(String(p.category).toLowerCase()));
  checks['valid-categories'] = badCategory.length === 0;

  // The two budget numbers that matter, tracked separately:
  //   raw   — did the PROMPT alone keep the model within budget?
  //   final — did the deterministic fitter guarantee it?
  // If raw is low but final is 100%, the prompt isn't pulling its weight and
  // every design is being silently trimmed instead.
  const rawTotal = fitDesignToBudget(design, null).budgetFit.final_total;
  const { budgetFit } = fitDesignToBudget(design, s.budget);
  if (s.budget !== null) {
    checks['raw-output-within-budget'] = rawTotal <= s.budget;
    checks['final-design-within-budget'] = budgetFit.within_budget;
    notes.push(`raw $${rawTotal.toLocaleString()} -> final $${budgetFit.final_total.toLocaleString()} (cap $${s.budget.toLocaleString()})`);
  } else {
    notes.push(`raw $${rawTotal.toLocaleString()} (no cap)`);
  }

  return { scenario: s.label, checks, notes };
}

async function runScenario(s: Scenario): Promise<RunResult> {
  try {
    const res = await fetch(`${BASE_URL}/api/generate-expert-design`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mood: s.mood,
        length: s.length,
        width: s.width,
        sun_exposure: 'full_sun',
        zip: s.zip,
        maintenance_tolerance: 'medium',
        yard_users: [],
        budget: s.budget,
        user_notes: 'family friendly',
      }),
    });
    const data = await res.json();
    if (!data.design) {
      return { scenario: s.label, checks: { 'valid-json': false }, notes: ['no design in response'] };
    }
    return checkDesign(data.design, s, data.source);
  } catch (err) {
    return {
      scenario: s.label,
      checks: { 'valid-json': false },
      notes: [`request failed: ${err instanceof Error ? err.message : String(err)}`],
    };
  }
}

async function main() {
  console.log(`Running ${SCENARIOS.length} eval scenarios against ${BASE_URL}\n`);
  const results: RunResult[] = [];

  for (const scenario of SCENARIOS) {
    process.stdout.write(`  ${scenario.label} ... `);
    const result = await runScenario(scenario);
    const failed = Object.entries(result.checks).filter(([, ok]) => !ok).map(([k]) => k);
    console.log(failed.length === 0 ? 'ok' : `${failed.length} check(s) failed: ${failed.join(', ')}`);
    if (result.notes.length) console.log(`      ${result.notes.join(' | ')}`);
    results.push(result);
  }

  // Aggregate into pass-rates.
  const rates = new Map<CheckName, { passed: number; total: number }>();
  for (const r of results) {
    for (const [check, ok] of Object.entries(r.checks) as Array<[CheckName, boolean]>) {
      const entry = rates.get(check) || { passed: 0, total: 0 };
      entry.total += 1;
      if (ok) entry.passed += 1;
      rates.set(check, entry);
    }
  }

  const lines = ['', 'Pass rates', '─'.repeat(60)];
  const below: string[] = [];
  for (const [check, { passed, total }] of [...rates.entries()].sort()) {
    const rate = passed / total;
    const flag = rate < PASS_THRESHOLD ? ' ← BELOW THRESHOLD' : '';
    if (rate < PASS_THRESHOLD) below.push(check);
    lines.push(`${check.padEnd(34)} ${passed}/${total}  ${(rate * 100).toFixed(0)}%${flag}`);
  }
  console.log(lines.join('\n'));

  const outDir = path.join(process.cwd(), 'evals', 'results');
  fs.mkdirSync(outDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const payload = {
    timestamp: new Date().toISOString(),
    baseUrl: BASE_URL,
    threshold: PASS_THRESHOLD,
    passRates: Object.fromEntries([...rates].map(([k, v]) => [k, v.passed / v.total])),
    results,
  };
  fs.writeFileSync(path.join(outDir, `${stamp}.json`), JSON.stringify(payload, null, 2));
  console.log(`\nWrote evals/results/${stamp}.json`);

  if (below.length > 0) {
    console.error(`\nFAIL — below ${PASS_THRESHOLD * 100}%: ${below.join(', ')}`);
    process.exit(1);
  }
  console.log('\nAll checks at or above threshold.');
}

main();
