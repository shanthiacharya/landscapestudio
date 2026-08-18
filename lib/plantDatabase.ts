// Curated landscape plant database for common US species.
// Used for validating that Gemini-generated plants are real and hardy in the stated zone.
// This is intentionally scoped to common nursery-available plants, not a comprehensive flora.
//
// Sources: USDA Plants Database, American Horticultural Society, regional nursery surveys.
// Hardiness zones follow USDA convention (e.g., "7a", "7b", "8a").

export interface PlantDatabaseEntry {
  scientific_name: string;
  common_names: string[];
  category: 'tree' | 'shrub' | 'perennial' | 'ornamental_grass' | 'groundcover' | 'vine' | 'fern' | 'succulent' | 'annual' | 'bulb';
  hardiness_zones: string[];
  mature_height_ft: { min: number; max: number };
  mature_width_ft: { min: number; max: number };
  sun_exposure: Array<'full_sun' | 'partial_sun' | 'partial_shade' | 'full_shade'>;
  water_needs: 'low' | 'medium' | 'high';
  bloom_color?: string;
  bloom_season?: 'spring' | 'summer' | 'fall' | 'winter';
  toxicity: 'non-toxic' | 'mildly-toxic' | 'toxic';
  toxicity_notes?: string;
  deciduous: boolean;
  native_regions?: string[]; // e.g., ['northeast', 'midwest', 'southeast', 'southwest', 'west_coast']
}

// A working subset of common US landscape plants. In production, this would be
// larger (10,000+ species) and backed by a database/API, not a file.
export const PLANT_DATABASE: Record<string, PlantDatabaseEntry> = {
  'Acer palmatum': {
    scientific_name: 'Acer palmatum',
    common_names: ['Japanese Maple'],
    category: 'tree',
    hardiness_zones: ['5a', '5b', '6a', '6b', '7a', '7b', '8a', '8b'],
    mature_height_ft: { min: 15, max: 25 },
    mature_width_ft: { min: 15, max: 25 },
    sun_exposure: ['partial_shade', 'full_shade'],
    water_needs: 'medium',
    bloom_color: 'red',
    bloom_season: 'spring',
    toxicity: 'non-toxic',
    deciduous: true,
    native_regions: ['northeast', 'midwest'],
  },
  'Buxus sempervirens': {
    scientific_name: 'Buxus sempervirens',
    common_names: ['Boxwood', 'Common Boxwood'],
    category: 'shrub',
    hardiness_zones: ['5a', '5b', '6a', '6b', '7a', '7b', '8a', '8b', '9a'],
    mature_height_ft: { min: 3, max: 20 },
    mature_width_ft: { min: 3, max: 15 },
    sun_exposure: ['full_sun', 'partial_sun', 'partial_shade'],
    water_needs: 'medium',
    toxicity: 'mildly-toxic',
    toxicity_notes: 'Mildly toxic if ingested in large quantities. Usually non-issue unless animals chew extensively.',
    deciduous: false,
    native_regions: ['northeast', 'southeast'],
  },
  'Phlox paniculata': {
    scientific_name: 'Phlox paniculata',
    common_names: ['Garden Phlox', 'Panicle Phlox'],
    category: 'perennial',
    hardiness_zones: ['3a', '3b', '4a', '4b', '5a', '5b', '6a', '6b', '7a', '7b', '8a'],
    mature_height_ft: { min: 2, max: 4 },
    mature_width_ft: { min: 2, max: 3 },
    sun_exposure: ['full_sun', 'partial_sun'],
    water_needs: 'medium',
    bloom_color: 'pink, white, red, purple',
    bloom_season: 'summer',
    toxicity: 'non-toxic',
    deciduous: true,
    native_regions: ['northeast', 'midwest', 'southeast'],
  },
  'Festuca glauca': {
    scientific_name: 'Festuca glauca',
    common_names: ['Blue Fescue', 'Blue Festuca'],
    category: 'ornamental_grass',
    hardiness_zones: ['4a', '4b', '5a', '5b', '6a', '6b', '7a', '7b', '8a', '9a'],
    mature_height_ft: { min: 1, max: 1.5 },
    mature_width_ft: { min: 1, max: 1.5 },
    sun_exposure: ['full_sun'],
    water_needs: 'low',
    toxicity: 'non-toxic',
    deciduous: true,
    native_regions: ['west_coast', 'northeast'],
  },
  'Liriope muscari': {
    scientific_name: 'Liriope muscari',
    common_names: ['Lilyturf', 'Liriope'],
    category: 'groundcover',
    hardiness_zones: ['6a', '6b', '7a', '7b', '8a', '8b', '9a', '9b', '10a'],
    mature_height_ft: { min: 1, max: 1.5 },
    mature_width_ft: { min: 1, max: 2 },
    sun_exposure: ['full_sun', 'partial_sun', 'partial_shade', 'full_shade'],
    water_needs: 'low',
    bloom_color: 'purple, white',
    bloom_season: 'summer',
    toxicity: 'mildly-toxic',
    toxicity_notes: 'Very low toxicity; rarely an issue in landscape setting.',
    deciduous: false,
    native_regions: ['southeast', 'midwest'],
  },
  'Ophiopogon japonicus': {
    scientific_name: 'Ophiopogon japonicus',
    common_names: ['Mondo Grass', 'Dwarf Lilyturf'],
    category: 'groundcover',
    hardiness_zones: ['6a', '6b', '7a', '7b', '8a', '8b', '9a', '9b', '10a'],
    mature_height_ft: { min: 0.5, max: 1 },
    mature_width_ft: { min: 1, max: 2 },
    sun_exposure: ['partial_sun', 'partial_shade', 'full_shade'],
    water_needs: 'low',
    bloom_color: 'lavender',
    bloom_season: 'summer',
    toxicity: 'non-toxic',
    deciduous: false,
    native_regions: ['southeast', 'southwest'],
  },
  'Hydrangea arborescens': {
    scientific_name: 'Hydrangea arborescens',
    common_names: ['Smooth Hydrangea', 'Panicle Hydrangea'],
    category: 'shrub',
    hardiness_zones: ['3a', '3b', '4a', '4b', '5a', '5b', '6a', '6b', '7a', '7b', '8a', '8b', '9a'],
    mature_height_ft: { min: 3, max: 8 },
    mature_width_ft: { min: 3, max: 8 },
    sun_exposure: ['full_sun', 'partial_sun'],
    water_needs: 'medium',
    bloom_color: 'white, pink',
    bloom_season: 'summer',
    toxicity: 'non-toxic',
    deciduous: true,
    native_regions: ['northeast', 'midwest', 'southeast'],
  },
  'Coreopsis tinctoria': {
    scientific_name: 'Coreopsis tinctoria',
    common_names: ['Plains Coreopsis', 'Tickseed'],
    category: 'perennial',
    hardiness_zones: ['3a', '3b', '4a', '4b', '5a', '5b', '6a', '6b', '7a', '7b', '8a', '9a'],
    mature_height_ft: { min: 2, max: 3 },
    mature_width_ft: { min: 1.5, max: 2.5 },
    sun_exposure: ['full_sun'],
    water_needs: 'low',
    bloom_color: 'yellow, red, burgundy',
    bloom_season: 'summer',
    toxicity: 'non-toxic',
    deciduous: true,
    native_regions: ['midwest', 'southwest'],
  },
  'Echinacea purpurea': {
    scientific_name: 'Echinacea purpurea',
    common_names: ['Purple Coneflower'],
    category: 'perennial',
    hardiness_zones: ['3a', '3b', '4a', '4b', '5a', '5b', '6a', '6b', '7a', '7b', '8a', '8b', '9a'],
    mature_height_ft: { min: 2.5, max: 4 },
    mature_width_ft: { min: 1.5, max: 2.5 },
    sun_exposure: ['full_sun', 'partial_sun'],
    water_needs: 'low',
    bloom_color: 'purple, pink, white',
    bloom_season: 'summer',
    toxicity: 'non-toxic',
    deciduous: true,
    native_regions: ['midwest', 'northeast'],
  },
  'Hedera helix': {
    scientific_name: 'Hedera helix',
    common_names: ['English Ivy'],
    category: 'vine',
    hardiness_zones: ['4a', '4b', '5a', '5b', '6a', '6b', '7a', '7b', '8a', '8b', '9a', '9b'],
    mature_height_ft: { min: 20, max: 60 },
    mature_width_ft: { min: 3, max: 8 },
    sun_exposure: ['partial_sun', 'partial_shade', 'full_shade'],
    water_needs: 'medium',
    toxicity: 'mildly-toxic',
    toxicity_notes: 'Mildly toxic if ingested. Dermatitis possible from skin contact.',
    deciduous: false,
    native_regions: ['northeast', 'southeast', 'midwest'],
  },
  'Ilex aquifolium': {
    scientific_name: 'Ilex aquifolium',
    common_names: ['English Holly'],
    category: 'shrub',
    hardiness_zones: ['5a', '5b', '6a', '6b', '7a', '7b', '8a', '8b', '9a', '9b'],
    mature_height_ft: { min: 15, max: 25 },
    mature_width_ft: { min: 8, max: 15 },
    sun_exposure: ['full_sun', 'partial_sun'],
    water_needs: 'medium',
    bloom_color: 'white',
    bloom_season: 'spring',
    toxicity: 'mildly-toxic',
    toxicity_notes: 'Berries are mildly toxic. Sharp leaves can cause injury.',
    deciduous: false,
    native_regions: ['northeast', 'southeast'],
  },
  'Malus domestica': {
    scientific_name: 'Malus domestica',
    common_names: ['Apple Tree', 'Crabapple'],
    category: 'tree',
    hardiness_zones: ['3a', '3b', '4a', '4b', '5a', '5b', '6a', '6b', '7a', '7b', '8a'],
    mature_height_ft: { min: 15, max: 25 },
    mature_width_ft: { min: 15, max: 25 },
    sun_exposure: ['full_sun'],
    water_needs: 'medium',
    bloom_color: 'white, pink',
    bloom_season: 'spring',
    toxicity: 'non-toxic',
    deciduous: true,
    native_regions: ['northeast', 'midwest'],
  },
  'Pinus strobus': {
    scientific_name: 'Pinus strobus',
    common_names: ['White Pine', 'Eastern White Pine'],
    category: 'tree',
    hardiness_zones: ['3a', '3b', '4a', '4b', '5a', '5b', '6a', '6b', '7a', '7b'],
    mature_height_ft: { min: 50, max: 80 },
    mature_width_ft: { min: 20, max: 40 },
    sun_exposure: ['full_sun'],
    water_needs: 'medium',
    toxicity: 'non-toxic',
    deciduous: false,
    native_regions: ['northeast', 'midwest'],
  },
  'Sedum spectabile': {
    scientific_name: 'Sedum spectabile',
    common_names: ['Showy Stonecrop', 'Autumn Sedum'],
    category: 'succulent',
    hardiness_zones: ['3a', '3b', '4a', '4b', '5a', '5b', '6a', '6b', '7a', '7b', '8a', '8b', '9a'],
    mature_height_ft: { min: 1.5, max: 2 },
    mature_width_ft: { min: 2, max: 2.5 },
    sun_exposure: ['full_sun', 'partial_sun'],
    water_needs: 'low',
    bloom_color: 'pink, red',
    bloom_season: 'fall',
    toxicity: 'non-toxic',
    deciduous: true,
    native_regions: ['northeast', 'midwest'],
  },
  'Alchemilla mollis': {
    scientific_name: 'Alchemilla mollis',
    common_names: ["Lady's Mantle"],
    category: 'perennial',
    hardiness_zones: ['3a', '3b', '4a', '4b', '5a', '5b', '6a', '6b', '7a', '7b', '8a'],
    mature_height_ft: { min: 1.5, max: 2 },
    mature_width_ft: { min: 2, max: 3 },
    sun_exposure: ['full_sun', 'partial_sun', 'partial_shade'],
    water_needs: 'medium',
    bloom_color: 'chartreuse',
    bloom_season: 'spring',
    toxicity: 'non-toxic',
    deciduous: true,
    native_regions: ['northeast', 'midwest'],
  },
};

// Helper to find a plant in the database by common name (fuzzy match).
// Returns null if not found.
export function findPlantByCommonName(commonName: string): PlantDatabaseEntry | null {
  const normalized = commonName.toLowerCase().trim();
  for (const entry of Object.values(PLANT_DATABASE)) {
    if (entry.common_names.some((cn) => cn.toLowerCase() === normalized)) {
      return entry;
    }
  }
  return null;
}

// Helper to find a plant by scientific name (exact match).
export function findPlantByScientificName(scientificName: string): PlantDatabaseEntry | null {
  return PLANT_DATABASE[scientificName] || null;
}

// Helper to search plants by category and zone.
export function getPlantsForZone(zone: string, category?: string): PlantDatabaseEntry[] {
  return Object.values(PLANT_DATABASE).filter((plant) => {
    const zoneMatch = plant.hardiness_zones.includes(zone);
    const categoryMatch = !category || plant.category === category;
    return zoneMatch && categoryMatch;
  });
}
