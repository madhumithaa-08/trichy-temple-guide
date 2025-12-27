import { Temple, UserPreferences, RouteConstraints } from '../models';
import { TempleRepository } from '../repositories/TempleRepository';

/**
 * Ranked temple recommendation with score
 */
export interface RankedTemple {
  temple: Temple;
  score: number;
  reasons: string[];
}

/**
 * Route optimization result
 */
export interface OptimizedRoute {
  temples: Temple[];
  totalTravelTime: number;
  estimatedVisitDuration: number;
}

/**
 * Recommendation Engine - Generates personalized temple recommendations
 * based on user preferences, accessibility constraints, and route optimization
 */
export class RecommendationEngine {
  private templeRepository: TempleRepository;

  constructor(templeRepository?: TempleRepository) {
    this.templeRepository = templeRepository || new TempleRepository();
  }

  /**
   * Get personalized temple recommendations based on user preferences
   * Returns ranked list with timing, significance details, and cultural importance
   */
  getRecommendations(preferences: UserPreferences): Temple[] {
    const allTemples = this.templeRepository.getAllTemples();
    
    // Filter by accessibility constraints first
    let filteredTemples = this.filterByAccessibility(allTemples, preferences.mobilityConstraints);
    
    // Calculate scores for each temple based on preferences
    const rankedTemples = filteredTemples.map(temple => ({
      temple,
      score: this.calculateTempleScore(temple, preferences),
      reasons: this.getRecommendationReasons(temple, preferences)
    }));

    // Sort by score (highest first)
    rankedTemples.sort((a, b) => b.score - a.score);

    // Limit results based on available time
    const timeConstrainedTemples = this.applyTimeConstraints(rankedTemples, preferences.availableTime);

    return timeConstrainedTemples.map(rt => rt.temple);
  }

  /**
   * Plan optimal temple visiting route based on location and timing constraints
   * Minimizes travel time while respecting temple operating hours
   */
  planTempleRoute(temples: Temple[], constraints: RouteConstraints): Temple[] {
    if (temples.length <= 1) {
      return temples;
    }

    // Calculate travel times between all temple pairs
    const travelMatrix = this.buildTravelMatrix(temples);
    
    // Apply timing constraints and crowd avoidance
    const timeFilteredTemples = this.filterByTimeConstraints(temples, constraints);
    
    // Use nearest neighbor algorithm for route optimization
    const optimizedRoute = this.optimizeRoute(timeFilteredTemples, travelMatrix, constraints);
    
    return optimizedRoute;
  }

  /**
   * Filter temples by accessibility constraints
   * Ensures all recommended temples meet mobility requirements
   */
  filterByAccessibility(temples: Temple[], constraints?: UserPreferences['mobilityConstraints']): Temple[] {
    if (!constraints) {
      return temples;
    }

    return temples.filter(temple => {
      const requirements = temple.visitingInfo.physicalRequirements;
      
      // Check step constraints
      if (constraints.maxSteps !== undefined && requirements.steps > constraints.maxSteps) {
        return false;
      }
      
      // Check walking distance constraints
      if (constraints.maxWalkingDistance !== undefined && 
          requirements.walkingDistance > constraints.maxWalkingDistance) {
        return false;
      }
      
      return true;
    });
  }

  /**
   * Calculate travel times from origin to each temple
   * Uses simple distance-based estimation with traffic factors
   */
  calculateTravelTimes(origin: { lat: number; lng: number }, temples: Temple[]): { [templeId: string]: number } {
    const travelTimes: { [templeId: string]: number } = {};
    
    temples.forEach(temple => {
      const distance = this.calculateDistance(origin, temple.location.coordinates);
      // Estimate travel time: base time + traffic factor + temple-specific factors
      const baseTime = distance * 2; // 2 minutes per km base estimate
      const trafficFactor = this.getTrafficFactor(temple);
      const templeAccessFactor = this.getTempleAccessFactor(temple);
      
      travelTimes[temple.id] = Math.round(baseTime * trafficFactor * templeAccessFactor);
    });
    
    return travelTimes;
  }

  /**
   * Calculate recommendation score for a temple based on user preferences
   */
  private calculateTempleScore(temple: Temple, preferences: UserPreferences): number {
    let score = 0;
    
    // Base score from cultural importance (0-100 points)
    score += temple.significance.culturalImportance * 10;
    
    // Interest-based scoring (0-50 points)
    score += this.calculateInterestScore(temple, preferences.interests);
    
    // Experience level adjustment (0-30 points)
    score += this.calculateExperienceScore(temple, preferences.experienceLevel);
    
    // Accessibility bonus (0-20 points)
    if (preferences.mobilityConstraints) {
      score += this.calculateAccessibilityScore(temple, preferences.mobilityConstraints);
    }
    
    // Distance penalty (subtract up to 20 points for very distant temples)
    score -= Math.min(20, temple.location.distanceFromJunction * 2);
    
    return Math.max(0, score);
  }

  /**
   * Calculate interest-based score
   */
  private calculateInterestScore(temple: Temple, interests: UserPreferences['interests']): number {
    let score = 0;
    
    interests.forEach(interest => {
      switch (interest) {
        case 'spiritual':
          score += temple.cultural.rituals.length * 5;
          if (temple.significance.category === 'major') score += 15;
          break;
        case 'architectural':
          score += temple.significance.specialFeatures.length * 3;
          if (temple.significance.specialFeatures.some(f => f.includes('gopuram') || f.includes('architecture'))) {
            score += 10;
          }
          break;
        case 'historical':
          if (temple.significance.category === 'historic') score += 20;
          score += temple.cultural.festivals.length * 2;
          break;
        case 'cultural':
          score += temple.cultural.etiquette.length * 2;
          score += temple.practical.prasadam.length * 3;
          break;
      }
    });
    
    return Math.min(50, score);
  }

  /**
   * Calculate experience level score
   */
  private calculateExperienceScore(temple: Temple, experienceLevel: UserPreferences['experienceLevel']): number {
    switch (experienceLevel) {
      case 'first-time':
        // Prefer major temples with good accessibility
        if (temple.significance.category === 'major') return 30;
        if (temple.visitingInfo.physicalRequirements.accessibility === 'easy') return 20;
        return 10;
      case 'familiar':
        // Balanced approach
        return 15;
      case 'local':
        // Prefer local and historic temples
        if (temple.significance.category === 'local') return 25;
        if (temple.significance.category === 'historic') return 20;
        return 10;
      default:
        return 0;
    }
  }

  /**
   * Calculate accessibility score bonus
   */
  private calculateAccessibilityScore(temple: Temple, constraints: UserPreferences['mobilityConstraints']): number {
    if (!constraints) {
      return 0;
    }
    
    const requirements = temple.visitingInfo.physicalRequirements;
    let score = 0;
    
    // Bonus for meeting step requirements
    if (constraints.maxSteps !== undefined) {
      const stepRatio = requirements.steps / constraints.maxSteps;
      if (stepRatio <= 0.5) score += 15;
      else if (stepRatio <= 0.8) score += 10;
      else if (stepRatio <= 1.0) score += 5;
    }
    
    // Bonus for meeting walking distance requirements
    if (constraints.maxWalkingDistance !== undefined) {
      const distanceRatio = requirements.walkingDistance / constraints.maxWalkingDistance;
      if (distanceRatio <= 0.5) score += 10;
      else if (distanceRatio <= 0.8) score += 5;
    }
    
    return score;
  }

  /**
   * Get recommendation reasons for a temple
   */
  private getRecommendationReasons(temple: Temple, preferences: UserPreferences): string[] {
    const reasons: string[] = [];
    
    if (temple.significance.culturalImportance >= 8) {
      reasons.push('High cultural significance');
    }
    
    if (temple.significance.category === 'major') {
      reasons.push('Major pilgrimage site');
    }
    
    if (preferences.interests.includes('architectural') && 
        temple.significance.specialFeatures.some(f => f.includes('gopuram'))) {
      reasons.push('Notable architecture');
    }
    
    if (temple.visitingInfo.physicalRequirements.accessibility === 'easy') {
      reasons.push('Easy accessibility');
    }
    
    if (temple.location.distanceFromJunction <= 5) {
      reasons.push('Conveniently located');
    }
    
    return reasons;
  }

  /**
   * Apply time constraints to limit number of temples based on available time
   */
  private applyTimeConstraints(rankedTemples: RankedTemple[], availableTime: number): RankedTemple[] {
    // Estimate 1.5 hours per major temple, 1 hour per other temples
    let totalTime = 0;
    const result: RankedTemple[] = [];
    
    for (const rankedTemple of rankedTemples) {
      const estimatedVisitTime = rankedTemple.temple.significance.category === 'major' ? 1.5 : 1.0;
      
      if (totalTime + estimatedVisitTime <= availableTime) {
        result.push(rankedTemple);
        totalTime += estimatedVisitTime;
      } else {
        break;
      }
    }
    
    return result;
  }

  /**
   * Build travel time matrix between temples
   */
  private buildTravelMatrix(temples: Temple[]): number[][] {
    const matrix: number[][] = [];
    
    for (let i = 0; i < temples.length; i++) {
      matrix[i] = [];
      for (let j = 0; j < temples.length; j++) {
        if (i === j) {
          matrix[i][j] = 0;
        } else {
          const distance = this.calculateDistance(
            temples[i].location.coordinates,
            temples[j].location.coordinates
          );
          matrix[i][j] = distance * 3; // 3 minutes per km estimate
        }
      }
    }
    
    return matrix;
  }

  /**
   * Filter temples by time constraints and crowd avoidance
   */
  private filterByTimeConstraints(temples: Temple[], constraints: RouteConstraints): Temple[] {
    if (!constraints.avoidCrowds && !constraints.timeOfDay) {
      return temples;
    }
    
    return temples.filter(temple => {
      // Simple crowd avoidance logic - avoid major temples during peak times
      if (constraints.avoidCrowds && 
          temple.significance.category === 'major' && 
          constraints.timeOfDay === 'afternoon') {
        return false;
      }
      
      return true;
    });
  }

  /**
   * Optimize route using nearest neighbor algorithm
   */
  private optimizeRoute(temples: Temple[], travelMatrix: number[][], constraints: RouteConstraints): Temple[] {
    if (temples.length <= 2) {
      return temples;
    }
    
    const visited = new Set<number>();
    const route: Temple[] = [];
    
    // Start with the temple closest to start location or first temple
    let currentIndex = 0;
    if (constraints.startLocation) {
      currentIndex = this.findNearestTempleIndex(constraints.startLocation, temples);
    }
    
    route.push(temples[currentIndex]);
    visited.add(currentIndex);
    
    // Build route using nearest neighbor
    while (visited.size < temples.length) {
      let nearestIndex = -1;
      let shortestTime = Infinity;
      
      for (let i = 0; i < temples.length; i++) {
        if (!visited.has(i) && travelMatrix[currentIndex][i] < shortestTime) {
          shortestTime = travelMatrix[currentIndex][i];
          nearestIndex = i;
        }
      }
      
      if (nearestIndex !== -1) {
        route.push(temples[nearestIndex]);
        visited.add(nearestIndex);
        currentIndex = nearestIndex;
      } else {
        break;
      }
    }
    
    return route;
  }

  /**
   * Find the temple nearest to a given location
   */
  private findNearestTempleIndex(location: { lat: number; lng: number }, temples: Temple[]): number {
    let nearestIndex = 0;
    let shortestDistance = Infinity;
    
    temples.forEach((temple, index) => {
      const distance = this.calculateDistance(location, temple.location.coordinates);
      if (distance < shortestDistance) {
        shortestDistance = distance;
        nearestIndex = index;
      }
    });
    
    return nearestIndex;
  }

  /**
   * Calculate distance between two coordinates using Haversine formula
   */
  private calculateDistance(coord1: { lat: number; lng: number }, coord2: { lat: number; lng: number }): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(coord2.lat - coord1.lat);
    const dLng = this.toRadians(coord2.lng - coord1.lng);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRadians(coord1.lat)) * Math.cos(this.toRadians(coord2.lat)) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  /**
   * Convert degrees to radians
   */
  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  /**
   * Get traffic factor for a temple based on its popularity and location
   */
  private getTrafficFactor(temple: Temple): number {
    // Major temples have more traffic
    if (temple.significance.category === 'major') return 1.5;
    if (temple.significance.category === 'historic') return 1.2;
    return 1.0;
  }

  /**
   * Get temple access factor based on physical requirements
   */
  private getTempleAccessFactor(temple: Temple): number {
    const accessibility = temple.visitingInfo.physicalRequirements.accessibility;
    switch (accessibility) {
      case 'challenging': return 1.3;
      case 'moderate': return 1.1;
      case 'easy': return 1.0;
      default: return 1.0;
    }
  }
}