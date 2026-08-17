import { DesignSkeleton, ExpertLandscapeDesign } from '@/lib/types';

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
