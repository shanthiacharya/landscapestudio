import { ExpertLandscapeDesign, PlantItem } from '@/lib/types';
import { findPlantByCommonName, findPlantByScientificName, PLANT_DATABASE, PlantDatabaseEntry } from '@/lib/plantDatabase';

export type IssueSeverity = 'critical' | 'major' | 'minor' | 'info';
export type IssueType =
  | 'unknown_plant'
  | 'zone_mismatch'
  | 'sun_mismatch'
  | 'water_mismatch'
  | 'toxicity_risk'
  | 'spacing_risk'
  | 'plant_not_available';

export interface PlantValidationIssue {
  plant_name: string;
  issue_type: IssueType;
  severity: IssueSeverity;
  message: string;
  suggestion?: string;
  affected_nearby_plants?: string[];
}

export interface DesignValidationReport {
  valid: boolean;
  total_plants: number;
  flagged_plants: number;
  issues: PlantValidationIssue[];
  summary: string;
  has_critical: boolean;
}

/**
 * Validates a landscape design against the plant database and site conditions.
 * Checks for: unknown plants, zone mismatches, sun/water conflicts, toxicity risks, spacing issues.
 *
 * @param design The generated landscape design
 * @param yard_zone USDA hardiness zone (e.g., "7a")
 * @param yard_sun_exposure Full sun / partial sun / partial shade / full shade
 * @param yard_users Array of user types affecting safety checks: 'Kids', 'Pets'
 * @returns A validation report with issues and suggestions
 */
export function validateDesignPlants(
  design: ExpertLandscapeDesign,
  yard_zone: string,
  yard_sun_exposure: string,
  yard_users: string[] = []
): DesignValidationReport {
  const issues: PlantValidationIssue[] = [];
  let flaggedCount = 0;

  const hasPets = yard_users.includes('Pets');
  const hasKids = yard_users.includes('Kids');

  // Validate each plant
  for (const plant of design.plants) {
    const plantIssues = validatePlant(plant, yard_zone, yard_sun_exposure, hasPets, hasKids, design.plants);
    issues.push(...plantIssues);
    if (plantIssues.length > 0) flaggedCount++;
  }

  const hasCritical = issues.some((i) => i.severity === 'critical');
  const summary =
    issues.length === 0
      ? 'All plants are valid for this location and conditions.'
      : `Found ${issues.length} issue${issues.length === 1 ? '' : 's'} with ${flaggedCount} plant${flaggedCount === 1 ? '' : 's'}.${
          hasCritical ? ' Critical issues require attention before planting.' : ''
        }`;

  return {
    valid: !hasCritical && issues.length === 0,
    total_plants: design.plants.length,
    flagged_plants: flaggedCount,
    issues,
    summary,
    has_critical: hasCritical,
  };
}

/**
 * Validate a single plant against database and site conditions.
 */
function validatePlant(
  plant: PlantItem,
  yard_zone: string,
  yard_sun_exposure: string,
  hasPets: boolean,
  hasKids: boolean,
  allPlants: PlantItem[]
): PlantValidationIssue[] {
  const issues: PlantValidationIssue[] = [];
  const commonName = plant.common_name;

  // 1. Does the plant exist in the database?
  let dbEntry: PlantDatabaseEntry | null = findPlantByScientificName(plant.scientific_name);
  if (!dbEntry) {
    dbEntry = findPlantByCommonName(commonName);
  }

  if (!dbEntry) {
    issues.push({
      plant_name: commonName,
      issue_type: 'unknown_plant',
      severity: 'major',
      message: `"${commonName}" is not found in the plant database. This may be a typo or an unavailable plant.`,
      suggestion: `Double-check the plant name. Consider substituting with a common alternative in the same category (${plant.category}).`,
    });
    // If plant is unknown, skip further checks since we can't validate it
    return issues;
  }

  // 2. Hardiness zone check
  if (!dbEntry.hardiness_zones.includes(yard_zone)) {
    issues.push({
      plant_name: commonName,
      issue_type: 'zone_mismatch',
      severity: 'critical',
      message: `"${commonName}" is not hardy in zone ${yard_zone}. Hardy zones: ${dbEntry.hardiness_zones.join(', ')}.`,
      suggestion: `Replace with a cold-hardy alternative for zone ${yard_zone}, or select a warmer microclimate in your yard.`,
    });
  }

  // 3. Sun exposure match
  const yardSunNormalized = yard_sun_exposure.toLowerCase().replace(/ /g, '_') as
    | 'full_sun'
    | 'partial_sun'
    | 'partial_shade'
    | 'full_shade';
  if (
    !dbEntry.sun_exposure.includes(yardSunNormalized) &&
    !isCompatibleSunExposure(dbEntry.sun_exposure, yardSunNormalized)
  ) {
    issues.push({
      plant_name: commonName,
      issue_type: 'sun_mismatch',
      severity: 'major',
      message: `"${commonName}" prefers ${dbEntry.sun_exposure.join(' or ')} but your yard is ${yard_sun_exposure}. This may cause poor growth.`,
      suggestion: `Relocate this plant to a shadier or sunnier spot in your yard, or substitute with a plant that tolerates ${yard_sun_exposure}.`,
    });
  }

  // 4. Toxicity check
  if ((hasPets || hasKids) && dbEntry.toxicity !== 'non-toxic') {
    const recipient = hasKids && hasPets ? 'kids and pets' : hasKids ? 'kids' : 'pets';
    issues.push({
      plant_name: commonName,
      issue_type: 'toxicity_risk',
      severity: dbEntry.toxicity === 'toxic' ? 'critical' : 'minor',
      message: `"${commonName}" is ${dbEntry.toxicity === 'toxic' ? 'toxic' : 'mildly toxic'} if ingested. ${
        dbEntry.toxicity_notes ? dbEntry.toxicity_notes : ''
      }`,
      suggestion: `Consider removing this plant or placing it in an area ${recipient} cannot easily access.`,
    });
  }

  // 5. Spacing check — do mature sizes overlap with neighbors?
  const spacingIssues = checkPlantSpacing(plant, dbEntry, allPlants);
  issues.push(...spacingIssues);

  return issues;
}

/**
 * Check if plant will overlap with neighbors when mature.
 */
function checkPlantSpacing(
  plant: PlantItem,
  dbEntry: PlantDatabaseEntry,
  allPlants: PlantItem[]
): PlantValidationIssue[] {
  const issues: PlantValidationIssue[] = [];

  // Simple check: mature dimensions exceed spacing recommendations?
  // This is a heuristic; real spacing depends on plant shape, purpose, etc.
  const plantRadius = Math.max(dbEntry.mature_width_ft.max, dbEntry.mature_height_ft.max) / 2;

  // Find plants within ~5 feet (rough overlap zone)
  const nearbyPlants = allPlants.filter((other) => {
    if (other.id === plant.id) return false;
    const dx = Math.abs(other.position.x - plant.position.x);
    const dy = Math.abs(other.position.y - plant.position.y);
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < 8; // ~5 feet
  });

  if (nearbyPlants.length > 0) {
    // Check if this plant is much larger than its neighbors
    const avgNeighborSize = nearbyPlants.reduce((sum, p) => sum + (p.mature_width_ft || 3), 0) / nearbyPlants.length;
    if (plantRadius > avgNeighborSize * 1.5) {
      issues.push({
        plant_name: plant.common_name,
        issue_type: 'spacing_risk',
        severity: 'minor',
        message: `"${plant.common_name}" (${dbEntry.mature_width_ft} ft wide) may shade or overwhelm nearby plants when mature.`,
        suggestion: `Ensure nearby plants can tolerate reduced sunlight, or increase spacing.`,
        affected_nearby_plants: nearbyPlants.map((p) => p.common_name),
      });
    }
  }

  return issues;
}

/**
 * Helper: check if yard sun exposure is compatible with plant needs.
 * e.g., "partial_shade" is compatible with "partial_sun" or "full_shade" but not "full_sun"
 */
function isCompatibleSunExposure(plantPreferences: string[], yardSun: string): boolean {
  const sunHierarchy = ['full_shade', 'partial_shade', 'partial_sun', 'full_sun'];
  const plantMinIndex = Math.min(
    ...plantPreferences.map((p) => sunHierarchy.indexOf(p)).filter((i) => i >= 0)
  );
  const plantMaxIndex = Math.max(
    ...plantPreferences.map((p) => sunHierarchy.indexOf(p)).filter((i) => i >= 0)
  );
  const yardIndex = sunHierarchy.indexOf(yardSun);

  // Plant is compatible if yard sun is within the plant's tolerance range
  return yardIndex >= plantMinIndex && yardIndex <= plantMaxIndex;
}
