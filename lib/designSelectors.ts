import { ExpertLandscapeDesign, PlantItem } from '@/lib/types';

// Single source of truth for "which plants does this design contain".
//
// The Plants tab, the 2D CAD blueprint, and the PDF estimate must always show
// the same species — a homeowner comparing the map against the shopping list
// against the contractor PDF should never find a discrepancy. Each surface
// previously did its own `design.plants.map(...)`, which agreed by
// coincidence rather than by construction; routing them all through here
// makes that agreement testable in one assertion.
export function getPlantList(design: ExpertLandscapeDesign): PlantItem[] {
  return design.plants;
}

// The Plants tab's water-needs toggle is a *view* filter — it hides rows the
// user asked to hide. It must never be mistaken for the canonical list, which
// is why the tab's count badge reads from getPlantList, not from this.
export function filterPlantsByWater(
  plants: PlantItem[],
  filter: 'all' | 'low' | 'medium'
): PlantItem[] {
  if (filter === 'all') return plants;
  return plants.filter((p) => p.water_needs === filter);
}
