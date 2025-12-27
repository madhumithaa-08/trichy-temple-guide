/**
 * Food and prasadam recommendation models
 */

export interface Restaurant {
  id: string;
  name: {
    english: string;
    tamil?: string;
    pronunciation?: string;
  };
  location: {
    address: string;
    coordinates: { lat: number; lng: number };
    nearbyTemples: string[]; // Temple IDs
    distanceFromTemple: { [templeId: string]: number }; // in meters
  };
  cuisine: {
    type: 'traditional' | 'vegetarian' | 'south-indian' | 'temple-food' | 'street-food';
    specialties: string[];
    authenticityLevel: 'authentic' | 'modern' | 'fusion';
  };
  practical: {
    priceRange: 'budget' | 'moderate' | 'expensive';
    timings: { open: string; close: string; breaks?: string[] };
    averageMealCost: number;
    paymentMethods: string[];
  };
  cultural: {
    localFavorite: boolean;
    hiddenGem: boolean;
    culturalSignificance?: string;
    recommendedBy: 'locals' | 'tourists' | 'both';
  };
  dietary: {
    vegetarian: boolean;
    vegan: boolean;
    jain: boolean;
    glutenFree: boolean;
    dairyFree: boolean;
    restrictions: string[];
  };
}

export interface Prasadam {
  id: string;
  name: {
    english: string;
    tamil: string;
    pronunciation: string;
  };
  templeId: string;
  description: {
    ingredients: string[];
    preparation: string;
    culturalSignificance: string;
    spiritualMeaning: string;
  };
  availability: {
    schedule: string;
    specialOccasions?: string[];
    festivals?: string[];
    quantity: 'limited' | 'abundant' | 'on-request';
  };
  dietary: {
    vegetarian: boolean;
    vegan: boolean;
    glutenFree: boolean;
    dairyFree: boolean;
    allergens: string[];
  };
  cultural: {
    deityAssociation: string;
    ritualContext: string;
    historicalBackground?: string;
    localTradition: string;
  };
}

export interface FoodRecommendationRequest {
  templeIds?: string[];
  location?: { lat: number; lng: number };
  dietaryRestrictions?: string[];
  priceRange?: Restaurant['practical']['priceRange'][];
  cuisinePreference?: Restaurant['cuisine']['type'][];
  maxDistance?: number; // in meters
  includePrasadam?: boolean;
  includeRestaurants?: boolean;
  localFavoritesOnly?: boolean;
  authenticityLevel?: Restaurant['cuisine']['authenticityLevel'][];
}

export interface FoodRecommendationResult {
  restaurants: Restaurant[];
  prasadam: Prasadam[];
  culturalNotes: string[];
  dietaryCompatibility: {
    fullyCompatible: boolean;
    partiallyCompatible: string[];
    incompatible: string[];
  };
}