import { describe, expect, it } from 'vitest';
import { validateDesignPlants } from '@/lib/plantValidator';
import { ExpertLandscapeDesign, PlantItem } from '@/lib/types';

const plant = (overrides: Partial<PlantItem>): PlantItem => ({
  id: 'p1',
  common_name: 'Japanese Maple',
  scientific_name: 'Acer palmatum',
  quantity: 1,
  mature_height_ft: 20,
  mature_width_ft: 20,
  spacing_ft: 10,
  water_needs: 'medium',
  sun_exposure: ['partial_shade'],
  bloom_color: 'red',
  bloom_season: 'spring',
  category: 'tree',
  cost_per_unit: 280,
  hardiness_zones: ['7a'],
  position: { x: 10, y: 10 },
  notes: '',
  ...overrides,
});

const design = (plants: PlantItem[]): ExpertLandscapeDesign => ({
  design_name: 'Test Design',
  total_area_sq_ft: 1000,
  zones: [],
  plants,
  hardscape: [],
  focal_point: { type: 'seating', description: 'A bench', dimensions: { width: 4, depth: 2 }, position: { x: 0, y: 0 } },
  estimated_cost: { plants: 0, hardscape: 0, total_materials: 0 },
  maintenance_notes: '',
  seasonal_tips: '',
});

describe('plantValidator', () => {
  it('passes all valid plants', () => {
    const d = design([plant({}), plant({ id: 'p2', common_name: 'Boxwood', scientific_name: 'Buxus sempervirens' })]);
    const report = validateDesignPlants(d, '7a', 'partial_shade', []);
    expect(report.valid).toBe(true);
    expect(report.issues).toHaveLength(0);
  });

  it('flags unknown plants', () => {
    const d = design([plant({ common_name: 'Electric Blue Phantom Fern', scientific_name: 'Fern_fictus_fantasium' })]);
    const report = validateDesignPlants(d, '7a', 'partial_shade', []);
    expect(report.issues).toHaveLength(1);
    expect(report.issues[0].issue_type).toBe('unknown_plant');
    expect(report.issues[0].severity).toBe('major');
  });

  it('flags zone mismatches', () => {
    // Japanese Maple: zones 5a-8b. Zone 9a should fail.
    const d = design([plant({})]);
    const report = validateDesignPlants(d, '9a', 'partial_shade', []);
    expect(report.issues).toHaveLength(1);
    expect(report.issues[0].issue_type).toBe('zone_mismatch');
    expect(report.issues[0].severity).toBe('critical');
  });

  it('flags sun exposure mismatches', () => {
    // Japanese Maple prefers partial_shade, not full_sun
    const d = design([plant({})]);
    const report = validateDesignPlants(d, '7a', 'full_sun', []);
    expect(report.issues).toHaveLength(1);
    expect(report.issues[0].issue_type).toBe('sun_mismatch');
    expect(report.issues[0].severity).toBe('major');
  });

  it('flags toxicity risks when kids present', () => {
    // English Ivy is mildly toxic
    const d = design([
      plant({ common_name: 'English Ivy', scientific_name: 'Hedera helix', sun_exposure: ['full_shade'] }),
    ]);
    const report = validateDesignPlants(d, '7a', 'full_shade', ['Kids']);
    const toxicIssue = report.issues.find((i) => i.issue_type === 'toxicity_risk');
    expect(toxicIssue).toBeDefined();
    expect(toxicIssue?.severity).toBe('minor');
  });

  it('flags toxicity risks when pets present', () => {
    // Holly is mildly toxic
    const d = design([plant({ common_name: 'English Holly', scientific_name: 'Ilex aquifolium' })]);
    const report = validateDesignPlants(d, '7a', 'full_sun', ['Pets']);
    const toxicIssue = report.issues.find((i) => i.issue_type === 'toxicity_risk');
    expect(toxicIssue).toBeDefined();
  });

  it('does not flag toxicity when non-toxic and kids/pets present', () => {
    const d = design([plant({})]); // Japanese Maple is non-toxic
    const report = validateDesignPlants(d, '7a', 'partial_shade', ['Kids', 'Pets']);
    const toxicIssue = report.issues.find((i) => i.issue_type === 'toxicity_risk');
    expect(toxicIssue).toBeUndefined();
  });

  it('detects multiple issues on a single plant', () => {
    // Japanese Maple: wrong zone, wrong sun
    const d = design([plant({})]);
    const report = validateDesignPlants(d, '9b', 'full_sun', []);
    expect(report.issues.length).toBeGreaterThanOrEqual(2);
    expect(report.issues.some((i) => i.issue_type === 'zone_mismatch')).toBe(true);
    expect(report.issues.some((i) => i.issue_type === 'sun_mismatch')).toBe(true);
  });

  it('marks design as invalid when critical issues present', () => {
    const d = design([plant({})]); // Japanese Maple in zone 9a
    const report = validateDesignPlants(d, '9a', 'partial_shade', []);
    expect(report.valid).toBe(false);
    expect(report.has_critical).toBe(true);
  });

  it('provides helpful summary', () => {
    const d = design([plant({}), plant({ id: 'p2', common_name: 'Unknown', scientific_name: 'Unknown_sp' })]);
    const report = validateDesignPlants(d, '7a', 'partial_shade', []);
    expect(report.summary).toContain('Found');
    expect(report.summary).toContain('issue');
  });

  it('handles empty design', () => {
    const d = design([]);
    const report = validateDesignPlants(d, '7a', 'partial_shade', []);
    expect(report.valid).toBe(true);
    expect(report.total_plants).toBe(0);
  });

  it('accepts full_shade for partial_shade plants', () => {
    // Japanese Maple can handle full_shade (it's in its preference)
    const d = design([plant({ sun_exposure: ['partial_shade', 'full_shade'] })]);
    const report = validateDesignPlants(d, '7a', 'full_shade', []);
    const sunIssue = report.issues.find((i) => i.issue_type === 'sun_mismatch');
    expect(sunIssue).toBeUndefined();
  });

  it('flags plants outside their preferred sun range', () => {
    // Coreopsis needs full_sun, fails in full_shade
    const d = design([plant({ common_name: 'Plains Coreopsis', scientific_name: 'Coreopsis tinctoria' })]);
    const report = validateDesignPlants(d, '7a', 'full_shade', []);
    const sunIssue = report.issues.find((i) => i.issue_type === 'sun_mismatch');
    expect(sunIssue).toBeDefined();
  });
});
