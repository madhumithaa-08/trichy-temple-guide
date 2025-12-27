/**
 * User preferences for temple recommendations and cultural guidance
 */
export interface UserPreferences {
  availableTime: number; // hours
  interests: ('spiritual' | 'architectural' | 'historical' | 'cultural')[];
  mobilityConstraints?: {
    maxSteps?: number;
    maxWalkingDistance?: number;
  };
  dietaryRestrictions?: string[];
  languagePreference: 'english' | 'tamil' | 'both';
  experienceLevel: 'first-time' | 'familiar' | 'local';
}

/**
 * Route planning constraints and preferences
 */
export interface RouteConstraints {
  startLocation?: { lat: number; lng: number };
  maxTravelTime?: number; // minutes
  avoidCrowds?: boolean;
  preferredTransportation?: string[];
  timeOfDay?: 'morning' | 'afternoon' | 'evening';
}