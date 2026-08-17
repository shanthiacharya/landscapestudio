import { describe, expect, it } from 'vitest';
import { filterPlantsByWater, getPlantList } from '@/lib/designSelectors';
import { loadFixtureDesigns } from './helpers';

const fixtures = loadFixtureDesigns();

describe('getPlantList — cross-surface consistency', () => {
  it.each(fixtures)('$name: every surface derives the identical list', ({ design }) => {
    // The Plants tab, the 2D blueprint, and the PDF all call this. Asserting
    // they agree is only meaningful because none of them re-derive the list
    // themselves anymore.
    const plantsTab = getPlantList(design);
    const blueprint = getPlantList(design);
    const pdf = getPlantList(design);

    expect(blueprint).toBe(plantsTab);
    expect(pdf).toBe(plantsTab);
    expect(plantsTab).toHaveLength(design.plants.length);
  });

  it.each(fixtures)('$name: no duplicate species in the canonical list', ({ design }) => {
    const names = getPlantList(design).map((p) => p.common_name.toLowerCase());
    expect(new Set(names).size).toBe(names.length);
  });

  it.each(fixtures)('$name: every plant is renderable on the 2D map', ({ design }) => {
    // The blueprint plots position.x/y; a missing position would silently
    // stack a marker in the corner.
    for (const plant of getPlantList(design)) {
      expect(Number.isFinite(plant.position?.x)).toBe(true);
      expect(Number.isFinite(plant.position?.y)).toBe(true);
    }
  });
});

describe('filterPlantsByWater — a view filter, never the canonical list', () => {
  it.each(fixtures)('$name: "all" returns everything', ({ design }) => {
    expect(filterPlantsByWater(getPlantList(design), 'all')).toEqual(getPlantList(design));
  });

  it.each(fixtures)('$name: narrowing only ever hides, never invents', ({ design }) => {
    const all = getPlantList(design);
    for (const filter of ['low', 'medium'] as const) {
      const filtered = filterPlantsByWater(all, filter);
      expect(filtered.length).toBeLessThanOrEqual(all.length);
      for (const plant of filtered) {
        expect(all).toContain(plant);
        expect(plant.water_needs).toBe(filter);
      }
    }
  });
});
