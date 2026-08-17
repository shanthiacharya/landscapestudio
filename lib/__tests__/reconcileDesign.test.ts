import { describe, expect, it } from 'vitest';
import { reconcileWithSkeleton } from '@/lib/reconcileDesign';
import { DesignSkeleton } from '@/lib/types';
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
