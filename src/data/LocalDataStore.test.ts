import { LocalDataStore } from './LocalDataStore';
import { Temple, CulturalContext } from '../models';
import * as fs from 'fs';
import * as path from 'path';

describe('LocalDataStore', () => {
  let dataStore: LocalDataStore;
  const testDataPath = path.join(__dirname, 'test-temple-data.json');

  beforeEach(() => {
    // Create test data file
    const testData = {
      temples: [
        {
          id: 'test-temple',
          name: {
            english: 'Test Temple',
            tamil: 'டெஸ்ட் கோவில்',
            pronunciation: 'Test Ko-vil'
          },
          location: {
            address: 'Test Address',
            coordinates: { lat: 10.0, lng: 78.0 },
            distanceFromJunction: 1
          },
          significance: {
            deity: 'Test Deity',
            category: 'major' as const,
            specialFeatures: ['Test Feature'],
            culturalImportance: 8
          },
          visitingInfo: {
            timings: { open: '06:00', close: '20:00' },
            bestTimes: ['06:00-08:00'],
            physicalRequirements: {
              steps: 10,
              walkingDistance: 100,
              accessibility: 'easy' as const
            }
          },
          cultural: {
            etiquette: ['Test etiquette'],
            dressCode: { men: ['Test dress'], women: ['Test dress'] },
            rituals: [{ name: 'Test ritual', time: '06:00', significance: 'Test significance' }],
            festivals: [{ name: 'Test festival', period: 'Test period', significance: 'Test significance' }]
          },
          practical: {
            transportation: [{ mode: 'Test transport', cost: 10, duration: '5 minutes' }],
            prasadam: [{ item: 'Test prasadam', significance: 'Test significance', availability: 'Daily' }],
            nearbyFood: [{ name: 'Test restaurant', specialty: 'Test food', distance: 100 }]
          }
        }
      ],
      culturalContext: {
        terms: [
          { tamil: 'டெஸ்ட்', english: 'Test', pronunciation: 'Test', usage: 'Test usage' }
        ],
        etiquette: [
          { category: 'Test Category', rules: ['Test rule'], reasoning: 'Test reasoning' }
        ],
        festivals: [
          { name: 'Test Festival', temples: ['test-temple'], dates: 'Test dates', significance: 'Test significance', crowdLevel: 'low' as const }
        ]
      }
    };

    fs.writeFileSync(testDataPath, JSON.stringify(testData, null, 2));
    dataStore = new LocalDataStore(testDataPath);
  });

  afterEach(() => {
    // Clean up test file
    if (fs.existsSync(testDataPath)) {
      fs.unlinkSync(testDataPath);
    }
  });

  describe('loadTempleData', () => {
    it('should load temple data from JSON file', () => {
      const temples = dataStore.loadTempleData();
      expect(Array.isArray(temples)).toBe(true);
      expect(temples.length).toBe(1);
      expect(temples[0].id).toBe('test-temple');
    });

    it('should return empty array when file does not exist', () => {
      const nonExistentStore = new LocalDataStore('nonexistent.json');
      const temples = nonExistentStore.loadTempleData();
      expect(temples).toEqual([]);
    });
  });

  describe('loadCulturalContext', () => {
    it('should load cultural context from JSON file', () => {
      const context = dataStore.loadCulturalContext();
      expect(context).toHaveProperty('terms');
      expect(context).toHaveProperty('etiquette');
      expect(context).toHaveProperty('festivals');
      expect(Array.isArray(context.terms)).toBe(true);
    });

    it('should return default structure when file does not exist', () => {
      const nonExistentStore = new LocalDataStore('nonexistent.json');
      const context = nonExistentStore.loadCulturalContext();
      expect(context).toEqual({
        terms: [],
        etiquette: [],
        festivals: []
      });
    });
  });

  describe('validateDataIntegrity', () => {
    it('should return true for valid data structure', () => {
      const isValid = dataStore.validateDataIntegrity();
      expect(isValid).toBe(true);
    });

    it('should return false when file does not exist', () => {
      const nonExistentStore = new LocalDataStore('nonexistent.json');
      const isValid = nonExistentStore.validateDataIntegrity();
      expect(isValid).toBe(false);
    });

    it('should return false for invalid temple structure', () => {
      const invalidData = {
        temples: [{ id: 'invalid' }], // Missing required fields
        culturalContext: { terms: [], etiquette: [], festivals: [] }
      };
      
      fs.writeFileSync(testDataPath, JSON.stringify(invalidData));
      const isValid = dataStore.validateDataIntegrity();
      expect(isValid).toBe(false);
    });
  });

  describe('saveTempleData', () => {
    it('should save temple data to JSON file', () => {
      const newTemples: Temple[] = [
        {
          id: 'new-temple',
          name: {
            english: 'New Temple',
            tamil: 'புதிய கோவில்',
            pronunciation: 'Pu-thi-ya Ko-vil'
          },
          location: {
            address: 'New Address',
            coordinates: { lat: 11.0, lng: 79.0 },
            distanceFromJunction: 2
          },
          significance: {
            deity: 'New Deity',
            category: 'local',
            specialFeatures: ['New Feature'],
            culturalImportance: 7
          },
          visitingInfo: {
            timings: { open: '05:00', close: '21:00' },
            bestTimes: ['05:00-07:00'],
            physicalRequirements: {
              steps: 20,
              walkingDistance: 200,
              accessibility: 'moderate'
            }
          },
          cultural: {
            etiquette: ['New etiquette'],
            dressCode: { men: ['New dress'], women: ['New dress'] },
            rituals: [{ name: 'New ritual', time: '05:00', significance: 'New significance' }],
            festivals: [{ name: 'New festival', period: 'New period', significance: 'New significance' }]
          },
          practical: {
            transportation: [{ mode: 'New transport', cost: 20, duration: '10 minutes' }],
            prasadam: [{ item: 'New prasadam', significance: 'New significance', availability: 'Weekly' }],
            nearbyFood: [{ name: 'New restaurant', specialty: 'New food', distance: 200 }]
          }
        }
      ];

      dataStore.saveTempleData(newTemples);
      const loadedTemples = dataStore.loadTempleData();
      expect(loadedTemples.length).toBe(1);
      expect(loadedTemples[0].id).toBe('new-temple');
    });
  });
});