# Validate Design Plants

Validates a landscape design against a plant database and site conditions, catching errors before they reach a contractor.

## What it checks

For each plant in a design:

1. **Plant exists** — Is the common or scientific name in the plant database?
2. **Hardiness zone** — Does the plant actually grow in the yard's USDA zone?
3. **Sun exposure** — Does the plant tolerate the yard's sun (full sun / partial sun / partial shade / full shade)?
4. **Water needs** — Does the plant's water demand match the yard's available water?
5. **Toxicity** — If kids or pets are present, is the plant safe if ingested?
6. **Spacing** — Will mature plants overlap or shadow their neighbors?

## Usage

```typescript
import { validateDesignPlants } from '@/lib/plantValidator';

const report = validateDesignPlants(
  design,           // ExpertLandscapeDesign
  '7a',             // USDA hardiness zone
  'partial_sun',    // yard sun exposure
  ['Kids', 'Pets']  // who uses the yard (affects toxicity checks)
);

if (!report.valid) {
  console.log(report.summary);
  // Output: "Found 2 issues with 2 plants. Critical issues require attention before planting."
  
  report.issues.forEach(issue => {
    console.log(`${issue.plant_name}: ${issue.message}`);
    console.log(`Suggestion: ${issue.suggestion}`);
  });
}
```

## Report structure

```typescript
interface DesignValidationReport {
  valid: boolean;                    // ✓ or ✗
  total_plants: number;              // Total plants in design
  flagged_plants: number;            // Plants with issues
  issues: PlantValidationIssue[];    // Detailed list
  summary: string;                   // Plain English summary
  has_critical: boolean;             // Any "critical" severity?
}

interface PlantValidationIssue {
  plant_name: string;
  issue_type: 'unknown_plant' | 'zone_mismatch' | 'sun_mismatch' | 'water_mismatch' | 'toxicity_risk' | 'spacing_risk';
  severity: 'critical' | 'major' | 'minor' | 'info';
  message: string;                   // What went wrong
  suggestion?: string;               // How to fix it
  affected_nearby_plants?: string[]; // For spacing issues
}
```

## Severity levels

- **critical** — The plant cannot survive in these conditions (e.g., zone mismatch). Must be replaced.
- **major** — The plant will likely struggle or underperform (e.g., sun/water mismatch). Should be replaced.
- **minor** — The plant has a secondary concern (e.g., mildly toxic, spacing suboptimal). Can work with care.
- **info** — Informational; no action required.

## Integration points

### Post-generation validation
After Gemini generates a design and it's priced, run this before PDF export:

```typescript
const report = validateDesignPlants(design, yard.zone, yard.sun_exposure, yard.users);
if (report.has_critical) {
  // Show error card to user, suggest re-generating with different parameters
} else if (report.issues.length > 0) {
  // Show warning in sidebar, let user proceed or edit
}
```

### Interactive design review
User can validate their edited design before saving:

```typescript
// Skill endpoint:
POST /api/validate-design
Body: { design: ExpertLandscapeDesign, zone: string, sun_exposure: string, yard_users: string[] }
Response: DesignValidationReport
```

## Plant database coverage

**Current:** ~20 common US landscape species (trees, shrubs, perennials, groundcovers).

**Needed for production:**
- 1000+ species covering major US regions
- Seasonal pricing data (spring vs. fall)
- Regional availability (native to region? common in local nurseries?)
- Native plant preferences by region

**Data sources:**
- USDA Plants Database (free, comprehensive)
- Regional Cooperative Extension offices
- American Horticultural Society
- Native plant societies by region

## Known limitations

1. **Spacing is heuristic** — Checks for proximity and size; doesn't account for plant shape (columnar vs. spreading), purpose (hedging vs. specimen), or maintenance (pruning).

2. **Database is small** — Only common commercial plants. Rare or specialty plants will be flagged as unknown even if they're real.

3. **No seasonal data** — Pricing is static; doesn't account for spring vs. fall availability or price swings.

4. **No regional data** — Doesn't check if a plant is actually sold in local nurseries or available by mail order.

5. **Water needs not checked** — The validator only looks at sun and hardiness. Could add checking against rainfall and irrigation available.

## Next steps

1. **Expand plant database** — Integrate USDA Plants Database for comprehensive coverage.
2. **Add water validation** — Check plant water needs against regional climate data.
3. **Regional pricing** — Map ZIP code to regional nursery pricing.
4. **Native plant scoring** — Flag non-native species and suggest native alternatives.
5. **Maintenance alignment** — Cross-check plant maintenance needs against homeowner's stated tolerance.
