import { FoodRecommendationEngine } from './FoodRecommendationEngine';
import { Temple } from '../models/Temple';
import { FoodRecommendationRequest } from '../models/FoodRecommendation';

describe('FoodRecommendationEngine', () => {
  let engine: FoodRecommendationEngine;
  let mockTemples: Temple[];

  beforeEach(() => {
    mockTemples = [
      {
        id: 'srirangam',
        name: { english: 'Srirangam Temple', tamil: 'ஸ்ரீரங்கம்', pronunciation: 'Srirangam' },
        location: { address: 'Srirangam', coordinates: { lat: 10.8624, lng: 78.6918 }, distanceFromJunction: 8 },
        significance: { deity: 'Vishnu', category: 'major', specialFeatures: [], culturalImportance: 10 },
        visitingInfo: { 
          timings: { open: '06:00', close: '21:00' }, 
          bestTimes: [], 
          physicalRequirements: { steps: 50, walkingDistance: 2000, accessibility: 'moderate' }
        },
        cultural: { etiquette: [], dressCode: { men: [], women: [] }, rituals: [], festivals: [] },
        practical: { transportation: [], prasadam: [], nearbyFood: [] }
      }
    ];
    engine = new FoodRecommendationEngine(mockTemples);
  });

  describe('getRecommendations', () => {
    it('should return recommendations with restaurants and prasadam', () => {
      const request: FoodRecommendationRequest = {
        templeIds: ['srirangam'],
        includePrasadam: true,
        includeRestaurants: true
      };

      const result = engine.getRecommendations(request);

      expect(result).toHaveProperty('restaurants');
      expect(result).toHaveProperty('prasadam');
      expect(result).toHaveProperty('culturalNotes');
      expect(result).toHaveProperty('dietaryCompatibility');
      expect(Array.isArray(result.restaurants)).toBe(true);
      expect(Array.isArray(result.prasadam)).toBe(true);
    });

    it('should filter restaurants by dietary restrictions', () => {
      const request: FoodRecommendationRequest = {
        dietaryRestrictions: ['vegetarian'],
        includeRestaurants: true
      };

      const result = engine.getRecommendations(request);
      
      result.restaurants.forEach(restaurant => {
        expect(restaurant.dietary.vegetarian).toBe(true);
      });
    });

    it('should return only local favorites when requested', () => {
      const request: FoodRecommendationRequest = {
        localFavoritesOnly: true,
        includeRestaurants: true
      };

      const result = engine.getRecommendations(request);
      
      result.restaurants.forEach(restaurant => {
        expect(
          restaurant.cultural.localFavorite || restaurant.cultural.hiddenGem
        ).toBe(true);
      });
    });

    it('should filter by price range', () => {
      const request: FoodRecommendationRequest = {
        priceRange: ['budget'],
        includeRestaurants: true
      };

      const result = engine.getRecommendations(request);
      
      result.restaurants.forEach(restaurant => {
        expect(restaurant.practical.priceRange).toBe('budget');
      });
    });
  });

  describe('getPrasadamByTemple', () => {
    it('should return prasadam for specific temple', () => {
      const prasadam = engine.getPrasadamByTemple('srirangam');
      
      expect(Array.isArray(prasadam)).toBe(true);
      prasadam.forEach(item => {
        expect(item.templeId).toBe('srirangam');
      });
    });

    it('should return empty array for non-existent temple', () => {
      const prasadam = engine.getPrasadamByTemple('non-existent');
      
      expect(prasadam).toEqual([]);
    });
  });

  describe('getRestaurantsNearTemple', () => {
    it('should return restaurants within specified distance', () => {
      const restaurants = engine.getRestaurantsNearTemple('srirangam', 100);
      
      restaurants.forEach(restaurant => {
        const distance = restaurant.location.distanceFromTemple['srirangam'];
        expect(distance).toBeLessThanOrEqual(100);
      });
    });

    it('should return empty array when no restaurants within distance', () => {
      const restaurants = engine.getRestaurantsNearTemple('srirangam', 10);
      
      expect(restaurants).toEqual([]);
    });
  });

  describe('filterByDietaryRestrictions', () => {
    it('should filter restaurants by vegetarian restriction', () => {
      const allRestaurants = engine.getLocalFavorites();
      const filtered = engine.filterByDietaryRestrictions(allRestaurants, ['vegetarian']);
      
      filtered.forEach(restaurant => {
        expect(restaurant.dietary.vegetarian).toBe(true);
      });
    });

    it('should filter restaurants by multiple restrictions', () => {
      const allRestaurants = engine.getLocalFavorites();
      const filtered = engine.filterByDietaryRestrictions(allRestaurants, ['vegetarian', 'vegan']);
      
      filtered.forEach(restaurant => {
        expect(restaurant.dietary.vegetarian).toBe(true);
        expect(restaurant.dietary.vegan).toBe(true);
      });
    });

    it('should return all restaurants when no restrictions provided', () => {
      const allRestaurants = engine.getLocalFavorites();
      const filtered = engine.filterByDietaryRestrictions(allRestaurants, []);
      
      expect(filtered).toEqual(allRestaurants);
    });
  });

  describe('getLocalFavorites', () => {
    it('should return only local favorites and hidden gems', () => {
      const favorites = engine.getLocalFavorites();
      
      favorites.forEach(restaurant => {
        expect(
          restaurant.cultural.localFavorite || restaurant.cultural.hiddenGem
        ).toBe(true);
      });
    });
  });

  describe('cultural notes generation', () => {
    it('should include temple food culture note when temple food restaurants present', () => {
      const request: FoodRecommendationRequest = {
        templeIds: ['srirangam'],
        includeRestaurants: true
      };

      const result = engine.getRecommendations(request);
      
      const hasTempleFoodRestaurant = result.restaurants.some(r => r.cuisine.type === 'temple-food');
      const hasTempleFoodNote = result.culturalNotes.some(note => 
        note.includes('Temple food is prepared following strict purity guidelines')
      );
      
      if (hasTempleFoodRestaurant) {
        expect(hasTempleFoodNote).toBe(true);
      }
    });

    it('should include prasadam significance note when prasadam present', () => {
      const request: FoodRecommendationRequest = {
        templeIds: ['srirangam'],
        includePrasadam: true
      };

      const result = engine.getRecommendations(request);
      
      if (result.prasadam.length > 0) {
        const hasPrasadamNote = result.culturalNotes.some(note => 
          note.includes('Prasadam is food that has been offered to the deity')
        );
        expect(hasPrasadamNote).toBe(true);
      }
    });
  });

  describe('dietary compatibility assessment', () => {
    it('should correctly assess full compatibility', () => {
      const request: FoodRecommendationRequest = {
        dietaryRestrictions: ['vegetarian'],
        includeRestaurants: true
      };

      const result = engine.getRecommendations(request);
      
      const allVegetarian = result.restaurants.every(r => r.dietary.vegetarian);
      expect(result.dietaryCompatibility.fullyCompatible).toBe(allVegetarian);
    });

    it('should return true for full compatibility when no restrictions', () => {
      const request: FoodRecommendationRequest = {
        includeRestaurants: true
      };

      const result = engine.getRecommendations(request);
      
      expect(result.dietaryCompatibility.fullyCompatible).toBe(true);
      expect(result.dietaryCompatibility.partiallyCompatible).toEqual([]);
      expect(result.dietaryCompatibility.incompatible).toEqual([]);
    });
  });
});