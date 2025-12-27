import { TempleRepository } from './TempleRepository';
import { LocalDataStore } from '../data/LocalDataStore';
import { Temple } from '../models/Temple';

describe('TempleRepository', () => {
  let repository: TempleRepository;

  beforeEach(() => {
    repository = new TempleRepository();
  });

  describe('getAllTemples', () => {
    it('should return all temples from data store', () => {
      const temples = repository.getAllTemples();
      expect(Array.isArray(temples)).toBe(true);
      expect(temples.length).toBeGreaterThan(0);
    });

    it('should return temples with required structure', () => {
      const temples = repository.getAllTemples();
      const temple = temples[0];
      
      expect(temple).toHaveProperty('id');
      expect(temple).toHaveProperty('name');
      expect(temple).toHaveProperty('location');
      expect(temple).toHaveProperty('significance');
      expect(temple).toHaveProperty('visitingInfo');
      expect(temple).toHaveProperty('cultural');
      expect(temple).toHaveProperty('practical');
    });
  });

  describe('getTempleById', () => {
    it('should return temple when valid ID is provided', () => {
      const temple = repository.getTempleById('srirangam');
      expect(temple).not.toBeNull();
      expect(temple?.id).toBe('srirangam');
      expect(temple?.name.english).toBe('Srirangam Temple');
    });

    it('should return null when invalid ID is provided', () => {
      const temple = repository.getTempleById('nonexistent');
      expect(temple).toBeNull();
    });
  });

  describe('searchTemples', () => {
    it('should find temples by English name', () => {
      const results = repository.searchTemples('Srirangam');
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].name.english).toContain('Srirangam');
    });

    it('should find temples by deity name', () => {
      const results = repository.searchTemples('Ganesha');
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].significance.deity).toContain('Ganesha');
    });

    it('should return all temples when empty query is provided', () => {
      const results = repository.searchTemples('');
      const allTemples = repository.getAllTemples();
      expect(results.length).toBe(allTemples.length);
    });

    it('should handle case-insensitive search', () => {
      const results = repository.searchTemples('ROCKFORT');
      expect(results.length).toBeGreaterThan(0);
    });
  });

  describe('getTemplesByCategory', () => {
    it('should filter temples by major category', () => {
      const results = repository.getTemplesByCategory('major');
      expect(results.length).toBeGreaterThan(0);
      results.forEach(temple => {
        expect(temple.significance.category).toBe('major');
      });
    });
  });

  describe('searchWithCriteria', () => {
    it('should filter by accessibility', () => {
      const results = repository.searchWithCriteria({
        accessibility: 'easy'
      });
      
      results.forEach(temple => {
        expect(temple.visitingInfo.physicalRequirements.accessibility).toBe('easy');
      });
    });

    it('should filter by maximum steps', () => {
      const results = repository.searchWithCriteria({
        maxSteps: 100
      });
      
      results.forEach(temple => {
        expect(temple.visitingInfo.physicalRequirements.steps).toBeLessThanOrEqual(100);
      });
    });

    it('should combine multiple criteria', () => {
      const results = repository.searchWithCriteria({
        category: 'major',
        maxSteps: 200
      });
      
      results.forEach(temple => {
        expect(temple.significance.category).toBe('major');
        expect(temple.visitingInfo.physicalRequirements.steps).toBeLessThanOrEqual(200);
      });
    });
  });

  describe('fuzzySearch', () => {
    it('should find temples with partial matches', () => {
      const results = repository.fuzzySearch('Srirang');
      expect(results.length).toBeGreaterThan(0);
    });

    it('should handle misspellings', () => {
      const results = repository.fuzzySearch('Ganesh');
      expect(results.length).toBeGreaterThan(0);
    });
  });

  describe('getTemplesByDistance', () => {
    it('should filter temples by distance from Junction', () => {
      const results = repository.getTemplesByDistance(5);
      results.forEach(temple => {
        expect(temple.location.distanceFromJunction).toBeLessThanOrEqual(5);
      });
    });
  });

  describe('getTemplesByCulturalImportance', () => {
    it('should filter temples by cultural importance', () => {
      const results = repository.getTemplesByCulturalImportance(9);
      results.forEach(temple => {
        expect(temple.significance.culturalImportance).toBeGreaterThanOrEqual(9);
      });
    });
  });
});