import { RecommendationEngine } from './RecommendationEngine';
import { TempleRepository } from '../repositories/TempleRepository';
import { UserPreferences, Temple, RouteConstraints } from '../models';

describe('RecommendationEngine', () => {
  let engine: RecommendationEngine;
  let mockRepository: TempleRepository;

  beforeEach(() => {
    mockRepository = new TempleRepository();
    engine = new RecommendationEngine(mockRepository);
  });

  describe('getRecommendations', () => {
    it('should return temples ranked by preferences', () => {
      const preferences: UserPreferences = {
        availableTime: 4,
        interests: ['spiritual', 'architectural'],
        languagePreference: 'english',
        experienceLevel: 'first-time'
      };

      const recommendations = engine.getRecommendations(preferences);
      
      expect(recommendations).toBeDefined();
      expect(Array.isArray(recommendations)).toBe(true);
      // Should return temples within time constraints
      expect(recommendations.length).toBeGreaterThan(0);
    });

    it('should filter by accessibility constraints', () => {
      const preferences: UserPreferences = {
        availableTime: 2,
        interests: ['spiritual'],
        languagePreference: 'english',
        experienceLevel: 'first-time',
        mobilityConstraints: {
          maxSteps: 30,
          maxWalkingDistance: 1000
        }
      };

      const recommendations = engine.getRecommendations(preferences);
      
      // All recommendations should meet accessibility constraints
      recommendations.forEach(temple => {
        expect(temple.visitingInfo.physicalRequirements.steps).toBeLessThanOrEqual(30);
        expect(temple.visitingInfo.physicalRequirements.walkingDistance).toBeLessThanOrEqual(1000);
      });
    });
  });

  describe('filterByAccessibility', () => {
    it('should filter temples by step constraints', () => {
      const temples = mockRepository.getAllTemples();
      const constraints = { maxSteps: 40, maxWalkingDistance: 1500 };
      
      const filtered = engine.filterByAccessibility(temples, constraints);
      
      filtered.forEach(temple => {
        expect(temple.visitingInfo.physicalRequirements.steps).toBeLessThanOrEqual(40);
        expect(temple.visitingInfo.physicalRequirements.walkingDistance).toBeLessThanOrEqual(1500);
      });
    });

    it('should return all temples when no constraints provided', () => {
      const temples = mockRepository.getAllTemples();
      const filtered = engine.filterByAccessibility(temples, undefined);
      
      expect(filtered).toEqual(temples);
    });
  });

  describe('calculateTravelTimes', () => {
    it('should calculate travel times for all temples', () => {
      const origin = { lat: 10.8155, lng: 78.7047 }; // Trichy Junction
      const temples = mockRepository.getAllTemples();
      
      const travelTimes = engine.calculateTravelTimes(origin, temples);
      
      expect(Object.keys(travelTimes)).toHaveLength(temples.length);
      temples.forEach(temple => {
        expect(travelTimes[temple.id]).toBeGreaterThan(0);
        expect(typeof travelTimes[temple.id]).toBe('number');
      });
    });
  });

  describe('planTempleRoute', () => {
    it('should optimize route for multiple temples', () => {
      const temples = mockRepository.getAllTemples().slice(0, 3);
      const constraints: RouteConstraints = {
        startLocation: { lat: 10.8155, lng: 78.7047 },
        maxTravelTime: 120,
        avoidCrowds: false
      };
      
      const route = engine.planTempleRoute(temples, constraints);
      
      expect(route).toBeDefined();
      expect(route.length).toBe(temples.length);
      // Should return all temples in some order
      temples.forEach(temple => {
        expect(route).toContain(temple);
      });
    });

    it('should return single temple unchanged', () => {
      const temples = [mockRepository.getAllTemples()[0]];
      const constraints: RouteConstraints = {};
      
      const route = engine.planTempleRoute(temples, constraints);
      
      expect(route).toEqual(temples);
    });
  });
});