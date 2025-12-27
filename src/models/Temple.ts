/**
 * Core Temple model interface representing temple information and metadata
 */
export interface Temple {
  id: string;
  name: {
    english: string;
    tamil: string;
    pronunciation: string;
  };
  location: {
    address: string;
    coordinates: { lat: number; lng: number };
    distanceFromJunction: number;
  };
  significance: {
    deity: string;
    category: 'major' | 'historic' | 'local';
    specialFeatures: string[];
    culturalImportance: number; // 1-10 scale
  };
  visitingInfo: {
    timings: { open: string; close: string; breaks?: string[] };
    bestTimes: string[];
    physicalRequirements: {
      steps: number;
      walkingDistance: number;
      accessibility: 'easy' | 'moderate' | 'challenging';
    };
  };
  cultural: {
    etiquette: string[];
    dressCode: { men: string[]; women: string[] };
    rituals: { name: string; time: string; significance: string }[];
    festivals: { name: string; period: string; significance: string }[];
  };
  practical: {
    transportation: { mode: string; cost: number; duration: string }[];
    prasadam: { item: string; significance: string; availability: string }[];
    nearbyFood: { name: string; specialty: string; distance: number }[];
  };
}

/**
 * Temple search and filtering criteria
 */
export interface TempleSearchCriteria {
  query?: string;
  language?: 'english' | 'tamil' | 'both';
  category?: Temple['significance']['category'];
  accessibility?: Temple['visitingInfo']['physicalRequirements']['accessibility'];
  maxSteps?: number;
  maxWalkingDistance?: number;
}