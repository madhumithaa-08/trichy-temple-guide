import { CulturalContextManager } from './CulturalContextManager';
import { LocalDataStore } from '../data/LocalDataStore';
import path from 'path';

describe('CulturalContextManager', () => {
  let culturalManager: CulturalContextManager;
  let dataStore: LocalDataStore;

  beforeEach(() => {
    const testDataPath = path.join(__dirname, '../data/temple-data.json');
    dataStore = new LocalDataStore(testDataPath);
    culturalManager = new CulturalContextManager(dataStore);
  });

  describe('getTempleEtiquette', () => {
    it('should return etiquette rules for a valid temple', () => {
      const etiquette = culturalManager.getTempleEtiquette('srirangam');
      
      expect(Array.isArray(etiquette)).toBe(true);
      expect(etiquette.length).toBeGreaterThan(0);
      expect(etiquette).toContain('Remove footwear before entering');
    });

    it('should return general etiquette for invalid temple ID', () => {
      const etiquette = culturalManager.getTempleEtiquette('invalid-temple');
      
      expect(Array.isArray(etiquette)).toBe(true);
      expect(etiquette.length).toBeGreaterThan(0);
    });
  });

  describe('translateTerm', () => {
    it('should translate Tamil terms to English', () => {
      const result = culturalManager.translateTerm('கோவில்', 'english');
      
      expect(result.found).toBe(true);
      expect(result.translation).toBe('Temple');
      expect(result.pronunciation).toBe('Ko-vil');
      expect(result.usage).toBeTruthy();
    });

    it('should translate English terms to Tamil', () => {
      const result = culturalManager.translateTerm('Temple', 'tamil');
      
      expect(result.found).toBe(true);
      expect(result.translation).toBe('கோவில்');
      expect(result.pronunciation).toBe('Ko-vil');
    });

    it('should handle unknown terms gracefully', () => {
      const result = culturalManager.translateTerm('unknown-term', 'english');
      
      expect(result.found).toBe(false);
      expect(result.translation).toBe('');
    });
  });

  describe('getFestivalInfo', () => {
    it('should return festival information for a temple', () => {
      const festivals = culturalManager.getFestivalInfo('srirangam');
      
      expect(Array.isArray(festivals)).toBe(true);
      expect(festivals.length).toBeGreaterThan(0);
      
      const vaikuntaEkadasi = festivals.find(f => f.name === 'Vaikunta Ekadasi');
      expect(vaikuntaEkadasi).toBeDefined();
      expect(vaikuntaEkadasi?.crowdLevel).toBe('extreme');
    });

    it('should return empty array for unknown temple', () => {
      const festivals = culturalManager.getFestivalInfo('unknown-temple');
      
      expect(Array.isArray(festivals)).toBe(true);
      expect(festivals.length).toBe(0);
    });
  });

  describe('getCulturalExplanation', () => {
    it('should provide explanation for known cultural terms', () => {
      const explanation = culturalManager.getCulturalExplanation('Temple');
      
      expect(explanation.found).toBe(true);
      expect(explanation.explanation).toBeTruthy();
      expect(explanation.culturalContext).toBeTruthy();
      expect(Array.isArray(explanation.relatedTerms)).toBe(true);
    });

    it('should provide explanation for common cultural concepts', () => {
      const explanation = culturalManager.getCulturalExplanation('namaste');
      
      expect(explanation.found).toBe(true);
      expect(explanation.explanation).toContain('greeting');
      expect(explanation.culturalContext).toBeTruthy();
    });

    it('should handle unknown concepts gracefully', () => {
      const explanation = culturalManager.getCulturalExplanation('unknown-concept');
      
      expect(explanation.found).toBe(false);
      expect(explanation.explanation).toBe('');
    });
  });

  describe('predictCrowdLevel', () => {
    it('should predict crowd levels for known festivals', () => {
      const crowdLevel = culturalManager.predictCrowdLevel('srirangam', 'Vaikunta Ekadasi');
      
      expect(['low', 'medium', 'high', 'extreme']).toContain(crowdLevel);
    });

    it('should provide default prediction for unknown festivals', () => {
      const crowdLevel = culturalManager.predictCrowdLevel('srirangam', 'Unknown Festival');
      
      expect(['low', 'medium', 'high', 'extreme']).toContain(crowdLevel);
    });
  });

  describe('searchCulturalTerms', () => {
    it('should find terms by partial match', () => {
      const results = culturalManager.searchCulturalTerms('temple');
      
      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBeGreaterThan(0);
      
      const templeResult = results.find(r => r.english.toLowerCase().includes('temple'));
      expect(templeResult).toBeDefined();
    });

    it('should filter by language preference', () => {
      const results = culturalManager.searchCulturalTerms('கோ', 'tamil');
      
      expect(Array.isArray(results)).toBe(true);
      // Should find terms that match Tamil characters
    });
  });

  describe('getCulturalGuidance', () => {
    it('should provide comprehensive cultural guidance for a temple', () => {
      const guidance = culturalManager.getCulturalGuidance({
        templeId: 'srirangam',
        topic: 'etiquette'
      });
      
      expect(guidance.etiquette).toBeDefined();
      expect(Array.isArray(guidance.etiquette)).toBe(true);
      expect(guidance.etiquette!.length).toBeGreaterThan(0);
      
      expect(guidance.festivals).toBeDefined();
      expect(Array.isArray(guidance.festivals)).toBe(true);
    });

    it('should provide terminology when requested', () => {
      const guidance = culturalManager.getCulturalGuidance({
        topic: 'terminology'
      });
      
      expect(guidance.terminology).toBeDefined();
      expect(Array.isArray(guidance.terminology)).toBe(true);
      expect(guidance.terminology!.length).toBeGreaterThan(0);
    });
  });
});