import { DesignSkeleton, ExpertLandscapeDesign } from '@/lib/types';
import { getPlantList } from '@/lib/designSelectors';

// Keeps the full design's focal point in agreement with the skeleton that
// already shaped the render prompt, so the rendered image and the design
// data never describe two different focal points.
//
// Deliberately does NOT touch `plants`. An earlier version appended
// placeholder PlantItems for skeleton signature plants it couldn't find by
// exact name match — those carried invented dimensions, blank scientific
// names, a {0,0} position that stacked them in the blueprint's corner, and
// real cost. The plants array must contain only what the design actually
// generated; a render that occasionally features a plant not in the list is
// a far smaller problem than a list containing plants that don't exist.
export function reconcileWithSkeleton(
  design: ExpertLandscapeDesign,
  skeleton: DesignSkeleton
): ExpertLandscapeDesign {
  return {
    ...design,
    focal_point: {
      ...design.focal_point,
      type: skeleton.focal_point.type,
      description: skeleton.focal_point.description,
    },
  };
}

// How much a plant category drives what the render actually looks like. A
// single tree changes the whole scene; eighteen groundcover plugs barely
// register. Used only for choosing which species to name in the render
// prompt — it says nothing about horticultural importance.
const CATEGORY_WEIGHT: Record<string, number> = {
  tree: 5,
  shrub: 4,
  ornamental_grass: 3,
  perennial: 2,
};

/**
 * The inverse of the skeleton→design flow: reduces a full design back to the
 * handful of decisions a render prompt needs.
 *
 * The first render is built from the skeleton, before the deterministic budget
 * fitter has had a chance to trim anything. When it does trim, the image is
 * left showing plants and materials the plan no longer contains. Passing the
 * *fitted* design back through here regenerates a render that matches what the
 * homeowner will actually be quoted for.
 */
export function skeletonFromDesign(design: ExpertLandscapeDesign): DesignSkeleton {
  const signature_plants = [...getPlantList(design)]
    .sort((a, b) => {
      const weight = (CATEGORY_WEIGHT[b.category] ?? 1) - (CATEGORY_WEIGHT[a.category] ?? 1);
      return weight !== 0 ? weight : b.quantity - a.quantity;
    })
    // buildEnrichedRenderPrompt names at most four; taking the same number
    // here keeps the prompt's plant list and this selection in step.
    .slice(0, 4)
    .map((p) => ({ common_name: p.common_name, category: p.category as string }));

  // The biggest paved area is what reads as "the material" in a render — a
  // 200 sq ft patio sets the tone, a 6 sq ft stepping-stone path doesn't.
  const largestHardscape = design.hardscape.reduce<ExpertLandscapeDesign['hardscape'][number] | null>(
    (largest, item) => {
      const area = item.dimensions.length * item.dimensions.width;
      const largestArea = largest ? largest.dimensions.length * largest.dimensions.width : -1;
      return area > largestArea ? item : largest;
    },
    null
  );

  return {
    design_name: design.design_name,
    focal_point: {
      type: design.focal_point.type,
      description: design.focal_point.description,
    },
    signature_plants,
    // Falling back to the design name keeps the prompt grammatical when a
    // budget trim has stripped the hardscape out entirely.
    hardscape_material: largestHardscape?.material ?? design.design_name,
  };
}
