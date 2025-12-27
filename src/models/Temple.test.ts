/**
 * Basic tests for Temple model interfaces
 */
import { Temple, TempleSearchCriteria } from './Temple';

describe('Temple Model', () => {
  describe('Temple interface', () => {
    it('should define a valid temple structure', () => {
      const temple: Temple = {
        id: 'test-temple-1',
        name: {
          english: 'Test Temple',
          tamil: 'டெஸ்ட் கோவில்',
          pronunciation: 'Test Kovil'
        },
        location: {
          address: '123 Temple Street, Trichy',
          coordinates: { lat: 10.7905, lng: 78.7047 },
          distanceFromJunction: 2.5
        },
        significance: {
          deity: 'Lord Ganesha',
          category: 'local',
          specialFeatures: ['Ancient architecture'],
          culturalImportance: 7
        },
        visitingInfo: {
          timings: { open: '06:00', close: '20:00' },
          bestTimes: ['Early morning', 'Evening'],
          physicalRequirements: {
            steps: 20,
            walkingDistance: 100,
            accessibility: 'easy'
          }
        },
        cultural: {
          etiquette: ['Remove shoes', 'Dress modestly'],
          dressCode: { 
            men: ['Dhoti or pants', 'Shirt'], 
            women: ['Saree or salwar'] 
          },
          rituals: [{ 
            name: 'Aarti', 
            time: '18:00', 
            significance: 'Evening prayer' 
          }],
          festivals: [{ 
            name: 'Vinayaka Chaturthi', 
            period: 'August-September', 
            significance: 'Ganesha festival' 
          }]
        },
        practical: {
          transportation: [{ 
            mode: 'Bus', 
            cost: 10, 
            duration: '15 minutes' 
          }],
          prasadam: [{ 
            item: 'Modak', 
            significance: 'Ganesha favorite', 
            availability: 'Daily' 
          }],
          nearbyFood: [{ 
            name: 'Local Mess', 
            specialty: 'South Indian', 
            distance: 0.2 
          }]
        }
      };

      expect(temple.id).toBe('test-temple-1');
      expect(temple.name.english).toBe('Test Temple');
      expect(temple.significance.category).toBe('local');
      expect(temple.visitingInfo.physicalRequirements.accessibility).toBe('easy');
    });
  });

  describe('TempleSearchCriteria interface', () => {
    it('should define valid search criteria structure', () => {
      const criteria: TempleSearchCriteria = {
        query: 'Ganesha',
        language: 'both',
        category: 'major',
        accessibility: 'easy',
        maxSteps: 50,
        maxWalkingDistance: 200
      };

      expect(criteria.query).toBe('Ganesha');
      expect(criteria.language).toBe('both');
      expect(criteria.category).toBe('major');
      expect(criteria.accessibility).toBe('easy');
    });
  });
});