import { describe, expect, it } from 'vitest';
import { reconcileWithSkeleton, skeletonFromDesign } from '@/lib/reconcileDesign';
import { DesignSkeleton, ExpertLandscapeDesign, PlantItem } from '@/lib/types';
import { loadFixtureDesigns } from './helpers';

const fixtures = loadFixtureDesigns();

const skeleton: DesignSkeleton = {
  design_name: 'Emerald Zen Family Refuge',
  focal_point: {
    type: 'Bubbling Water Feature',
    description: 'A child-safe basalt column fountain surrounded by polished black river stones.',
  },
  // Deliberately includes names that do NOT appear in any fixture, plus one
  // near-miss ("Japanese Maple" vs the fixtures' "... Japanese Maple"), since
  // that near-miss is exactly what used to produce a duplicate phantom row.
  signature_plants: [
    { common_name: 'Japanese Maple', category: 'tree' },
    { common_name: 'Totally Invented Shrub', category: 'shrub' },
    { common_name: 'Nonexistent Fern', category: 'fern' },
  ],
  hardscape_material: 'Charcoal Basalt Pavers',
};

describe('reconcileWithSkeleton', () => {
  it.each(fixtures)('$name: adopts the skeleton focal point', ({ design }) => {
    const result = reconcileWithSkeleton(design, skeleton);
    expect(result.focal_point.type).toBe(skeleton.focal_point.type);
    expect(result.focal_point.description).toBe(skeleton.focal_point.description);
    // Geometry the skeleton doesn't carry must survive from the full design.
    expect(result.focal_point.dimensions).toEqual(design.focal_point.dimensions);
    expect(result.focal_point.position).toEqual(design.focal_point.position);
  });

  it.each(fixtures)('$name: regression — never fabricates plants', ({ design }) => {
    const result = reconcileWithSkeleton(design, skeleton);

    // An earlier version appended placeholder PlantItems for signature plants
    // it couldn't find by exact name. They carried blank scientific names,
    // invented 4ft x 3ft dimensions, a {0,0} position that stacked them in
    // the blueprint's corner, and real cost. The plant list must contain only
    // what the design actually generated.
    expect(result.plants).toEqual(design.plants);
    expect(result.plants).toHaveLength(design.plants.length);

    for (const name of skeleton.signature_plants.map((p) => p.common_name)) {
      const exactMatches = result.plants.filter((p) => p.common_name === name);
      const wasAlreadyPresent = design.plants.some((p) => p.common_name === name);
      expect(exactMatches.length).toBe(wasAlreadyPresent ? exactMatches.length : 0);
    }
  });

  it.each(fixtures)('$name: every plant keeps a real scientific name', ({ design }) => {
    const result = reconcileWithSkeleton(design, skeleton);
    // Blank scientific names were the visible tell of a fabricated row.
    for (const plant of result.plants) {
      expect(plant.scientific_name.trim()).not.toBe('');
    }
  });

  it.each(fixtures)('$name: leaves everything else alone', ({ design }) => {
    const result = reconcileWithSkeleton(design, skeleton);
    expect(result.hardscape).toEqual(design.hardscape);
    expect(result.zones).toEqual(design.zones);
    expect(result.design_name).toBe(design.design_name);
  });
});

const plant = (over: Partial<PlantItem>): PlantItem => ({
  id: 'p',
  common_name: 'Plant',
  scientific_name: 'Plantus',
  quantity: 1,
  mature_height_ft: 3,
  mature_width_ft: 3,
  spacing_ft: 3,
  water_needs: 'low',
  sun_exposure: ['full_sun'],
  bloom_color: 'white',
  bloom_season: 'spring',
  category: 'perennial',
  cost_per_unit: 10,
  hardiness_zones: ['7a'],
  position: { x: 0, y: 0 },
  notes: '',
  ...over,
});

describe('skeletonFromDesign', () => {
  it.each(fixtures)('$name: carries the focal point across unchanged', ({ design }) => {
    const result = skeletonFromDesign(design);
    expect(result.focal_point.type).toBe(design.focal_point.type);
    expect(result.focal_point.description).toBe(design.focal_point.description);
    expect(result.design_name).toBe(design.design_name);
  });

  it.each(fixtures)('$name: names at most four plants, all real', ({ design }) => {
    const result = skeletonFromDesign(design);
    // buildEnrichedRenderPrompt only ever names four.
    expect(result.signature_plants.length).toBeLessThanOrEqual(4);

    // Every named plant must exist in the design — the whole point is that
    // the re-render depicts what the homeowner is actually quoted for.
    const realNames = design.plants.map((p) => p.common_name);
    for (const p of result.signature_plants) {
      expect(realNames).toContain(p.common_name);
    }
  });

  it.each(fixtures)('$name: picks the largest hardscape element material', ({ design }) => {
    const result = skeletonFromDesign(design);
    const largest = [...design.hardscape].sort(
      (a, b) =>
        b.dimensions.length * b.dimensions.width - a.dimensions.length * a.dimensions.width
    )[0];
    expect(result.hardscape_material).toBe(largest.material);
  });

  it('orders by category weight first, then by quantity', () => {
    const design = {
      design_name: 'Test',
      focal_point: { type: 'fire_pit', description: 'A fire pit', dimensions: { width: 4, depth: 4 }, position: { x: 0, y: 0 } },
      plants: [
        plant({ common_name: 'Groundcover', category: 'groundcover', quantity: 200 }),
        plant({ common_name: 'Small Perennial', category: 'perennial', quantity: 2 }),
        plant({ common_name: 'Big Perennial', category: 'perennial', quantity: 30 }),
        plant({ common_name: 'Maple', category: 'tree', quantity: 1 }),
        plant({ common_name: 'Boxwood', category: 'shrub', quantity: 5 }),
      ],
      hardscape: [
        { id: 'h1', type: 'path', material: 'Gravel', dimensions: { length: 2, width: 2 }, position: { x: 0, y: 0 }, cost_per_sq_ft: 5 },
        { id: 'h2', type: 'patio', material: 'Bluestone', dimensions: { length: 20, width: 15 }, position: { x: 0, y: 0 }, cost_per_sq_ft: 20 },
      ],
      zones: [],
      estimated_cost: { plants: 0, hardscape: 0, total_materials: 0 },
      maintenance_notes: '',
    } as unknown as ExpertLandscapeDesign;

    const result = skeletonFromDesign(design);

    // A single tree outranks 200 groundcover plugs, because that's what the
    // render will actually show.
    expect(result.signature_plants.map((p) => p.common_name)).toEqual([
      'Maple',
      'Boxwood',
      'Big Perennial',
      'Small Perennial',
    ]);
    // Largest by area, not first in the array.
    expect(result.hardscape_material).toBe('Bluestone');
  });

  it('survives a design the budget fitter stripped bare', () => {
    const design = {
      design_name: 'Bare Minimum',
      focal_point: { type: 'seating', description: 'A bench', dimensions: { width: 4, depth: 2 }, position: { x: 0, y: 0 } },
      plants: [],
      hardscape: [],
      zones: [],
      estimated_cost: { plants: 0, hardscape: 0, total_materials: 0 },
      maintenance_notes: '',
    } as unknown as ExpertLandscapeDesign;

    expect(() => skeletonFromDesign(design)).not.toThrow();
    const result = skeletonFromDesign(design);
    expect(result.signature_plants).toEqual([]);
    expect(result.hardscape_material).toBe('Bare Minimum');
  });
});
