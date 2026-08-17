export interface HeroData {
  headline: string;
  subheading: string;
  primary_cta: string;
  value_prop: string;
}

export interface HowItWorksStep {
  step: number;
  title: string;
  description: string;
}

export interface TierData {
  headline: string;
  price?: string;
  features: string[];
  cta: string;
}

export interface TestimonialItem {
  quote: string;
  author: string;
  highlight: string;
}

export interface PricingSectionData {
  headline: string;
  subheading: string;
  comparison_copy: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface FooterData {
  copyright: string;
  links: {
    legal: string[];
    company: string[];
    social: string[];
  };
  tagline: string;
}

export interface MarketingCopyData {
  hero: HeroData;
  how_it_works: HowItWorksStep[];
  free_tier: TierData;
  premium_tier: TierData;
  testimonials: TestimonialItem[];
  pricing_section: PricingSectionData;
  faq: FaqItem[];
  footer: FooterData;
}

export interface ZoneItem {
  id: string;
  name: string;
  type: string;
  dimensions: { length: number; width: number };
  position: { x: number; y: number };
  description: string;
}

export interface PlantItem {
  id: string;
  common_name: string;
  scientific_name: string;
  quantity: number;
  mature_height_ft: number;
  mature_width_ft: number;
  spacing_ft: number;
  water_needs: 'low' | 'medium' | 'high';
  sun_exposure: string[];
  bloom_color: string;
  bloom_season: 'spring' | 'summer' | 'fall' | 'winter';
  category: 'tree' | 'shrub' | 'perennial' | 'ornamental_grass' | 'groundcover' | 'vine' | 'fern' | 'succulent' | 'annual' | 'bulb' | 'other';
  cost_per_unit: number;
  hardiness_zones: string[];
  position: { x: number; y: number };
  notes: string;
}

export interface HardscapeItem {
  id: string;
  type: 'patio' | 'path' | 'deck' | 'mulch_bed' | string;
  material: string;
  dimensions: { length: number; width: number };
  position: { x: number; y: number };
  cost_per_sq_ft: number;
}

export interface FocalPointItem {
  type: 'water_feature' | 'seating' | 'sculpture' | 'fire_pit' | string;
  description: string;
  dimensions: { width: number; depth: number };
  position: { x: number; y: number };
}

export interface DesignSkeleton {
  design_name: string;
  focal_point: {
    type: string;
    description: string;
  };
  signature_plants: Array<{
    common_name: string;
    category: string;
  }>;
  hardscape_material: string;
}

// Record of how a design was reconciled against a stated budget ceiling.
// Optional because designs saved before budget-fitting existed won't have it,
// and because a design generated with no ceiling never needed fitting.
export interface BudgetFit {
  target_budget: number | null;
  within_budget: boolean;
  original_total: number;
  final_total: number;
  adjustments: string[];
}

export interface ExpertLandscapeDesign {
  design_name: string;
  total_area_sq_ft: number;
  zones: ZoneItem[];
  plants: PlantItem[];
  hardscape: HardscapeItem[];
  focal_point: FocalPointItem;
  estimated_cost: {
    plants: number;
    hardscape: number;
    total_materials: number;
  };
  maintenance_notes: string;
  seasonal_tips: string;
  budget_fit?: BudgetFit;
}

export interface LandscapeConcept {
  title: string;
  summary: string;
  recommendedPlants: Array<{
    name: string;
    type: string;
    sun: string;
    care: string;
  }>;
  materials: string[];
  estimatedCost: string;
  laborHours: string;
}
