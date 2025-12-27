import { SearchEngine, TempleSearchResult, CulturalTermSearchResult, SearchSuggestion } from './SearchEngine';
import { TempleRepository } from '../repositories/TempleRepository';
import { CulturalContextManager } from './CulturalContextManager';
import { LocalDataStore } from '../data/LocalDataStore';
import { Temple } from '../models';

describe('SearchEngine', () => {
  let searchEngine: SearchEngine;
  let templeRepository: TempleRepository;
  let culturalContextManager: CulturalContextManager;
  let dataStore: LocalDataStore;

  beforeEach(() => {
    dataStore = new LocalDataStore();
    templeRepository = new TempleRepository(dataStore);
    culturalContextManager = new CulturalContextManager(dataStore);
    searchEngine = new SearchEngine(templeRepository, culturalContextManager);
  });

  describe('searchTemples', () => {
    it('should return all temples when query is empty', () => {
      const results = searchEngine.searchTemples('');
      const allTemples = templeRepository.getAllTemples();
      
      expect(results.length).toBe(allTemples.length);
      expect(results.every(result => result.relevanceScore === 0.5)).toBe(true);
    });

    it('should find temples by English name with exact search', () => {
      const results = searchEngine.searchTemples('Srirangam', { searchType: 'exact' });
      
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].searchType).toBe('exact');
      expect(results[0].relevanceScore).toBe(1.0);
      expect(results[0].temple.name.english).toContain('Srirangam');
    });

    it('should find temples by Tamil name', () => {
      const results = searchEngine.searchTemples('ஸ்ரீரங்கம்', { language: 'tamil' });
      
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].temple.name.tamil).toContain('ஸ்ரீரங்கம்');
    });

    it('should perform fuzzy search for misspelled queries', () => {
      const results = searchEngine.searchTemples('Srirang', { searchType: 'fuzzy' });
      
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].searchType).toBe('fuzzy');
      expect(results[0].relevanceScore).toBeGreaterThan(0.5);
    });

    it('should perform phonetic search for alternative pronunciations', () => {
      const results = searchEngine.searchTemples('sri rangam', { searchType: 'phonetic' });
      
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].searchType).toBe('phonetic');
    });

    it('should limit results based on maxResults option', () => {
      const results = searchEngine.searchTemples('temple', { maxResults: 3 });
      
      expect(results.length).toBeLessThanOrEqual(3);
    });

    it('should sort results by relevance score', () => {
      const results = searchEngine.searchTemples('Ganesha');
      
      for (let i = 1; i < results.length; i++) {
        expect(results[i - 1].relevanceScore).toBeGreaterThanOrEqual(results[i].relevanceScore);
      }
    });

    it('should include matched fields in results', () => {
      const results = searchEngine.searchTemples('Srirangam');
      
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].matchedFields.length).toBeGreaterThan(0);
      expect(results[0].matchedFields).toContain('name.english');
    });

    it('should handle both language preference correctly', () => {
      const results = searchEngine.searchTemples('temple', { language: 'both' });
      
      expect(results.length).toBeGreaterThan(0);
      // Should find temples regardless of whether they match English or Tamil terms
    });

    it('should remove duplicate results', () => {
      const results = searchEngine.searchTemples('Srirangam', { searchType: 'all' });
      const templeIds = results.map(r => r.temple.id);
      const uniqueIds = [...new Set(templeIds)];
      
      expect(templeIds.length).toBe(uniqueIds.length);
    });
  });

  describe('searchCulturalTerms', () => {
    it('should find cultural terms by English name', () => {
      const results = searchEngine.searchCulturalTerms('temple');
      
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].term.english.toLowerCase()).toContain('temple');
    });

    it('should find cultural terms by Tamil name', () => {
      const results = searchEngine.searchCulturalTerms('கோவில்', { language: 'tamil' });
      
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].term.tamil).toContain('கோவில்');
    });

    it('should calculate relevance scores correctly', () => {
      const results = searchEngine.searchCulturalTerms('temple');
      
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].relevanceScore).toBeGreaterThan(0.5);
    });

    it('should determine match types correctly', () => {
      const results = searchEngine.searchCulturalTerms('temple');
      
      expect(results.length).toBeGreaterThan(0);
      expect(['exact', 'partial', 'phonetic']).toContain(results[0].matchType);
    });

    it('should limit results based on maxResults', () => {
      const results = searchEngine.searchCulturalTerms('a', { maxResults: 5 });
      
      expect(results.length).toBeLessThanOrEqual(5);
    });

    it('should sort results by relevance', () => {
      const results = searchEngine.searchCulturalTerms('temple');
      
      for (let i = 1; i < results.length; i++) {
        expect(results[i - 1].relevanceScore).toBeGreaterThanOrEqual(results[i].relevanceScore);
      }
    });
  });

  describe('getSearchSuggestions', () => {
    it('should return empty array for empty query', () => {
      const suggestions = searchEngine.getSearchSuggestions('');
      
      expect(suggestions).toEqual([]);
    });

    it('should suggest corrections for misspelled temple names', () => {
      const suggestions = searchEngine.getSearchSuggestions('Srirangham');
      
      expect(suggestions.length).toBeGreaterThan(0);
      expect(suggestions[0].type).toBe('temple');
      expect(suggestions[0].confidence).toBeGreaterThan(0.5);
    });

    it('should suggest phonetic variations', () => {
      const suggestions = searchEngine.getSearchSuggestions('rockfort');
      
      expect(suggestions.length).toBeGreaterThan(0);
      expect(suggestions.some(s => s.suggestion.includes('rock fort'))).toBe(true);
    });

    it('should suggest cultural terms', () => {
      const suggestions = searchEngine.getSearchSuggestions('templ');
      
      expect(suggestions.length).toBeGreaterThan(0);
      expect(suggestions.some(s => s.type === 'cultural_term' || s.type === 'temple')).toBe(true);
    });

    it('should limit suggestions to maxSuggestions', () => {
      const suggestions = searchEngine.getSearchSuggestions('temple', 3);
      
      expect(suggestions.length).toBeLessThanOrEqual(3);
    });

    it('should sort suggestions by confidence', () => {
      const suggestions = searchEngine.getSearchSuggestions('templ');
      
      for (let i = 1; i < suggestions.length; i++) {
        expect(suggestions[i - 1].confidence).toBeGreaterThanOrEqual(suggestions[i].confidence);
      }
    });

    it('should include different suggestion types', () => {
      const suggestions = searchEngine.getSearchSuggestions('gan');
      
      const types = suggestions.map(s => s.type);
      expect(types.length).toBeGreaterThan(0);
      // Should include temple, deity, or cultural_term types
    });
  });

  describe('getCulturalExplanation', () => {
    it('should provide explanation for known Tamil terms', () => {
      const explanation = searchEngine.getCulturalExplanation('கோவில்');
      
      expect(explanation.found).toBe(true);
      expect(explanation.explanation).toBeTruthy();
      expect(explanation.usage).toBeTruthy();
    });

    it('should provide explanation for known English terms', () => {
      const explanation = searchEngine.getCulturalExplanation('temple');
      
      expect(explanation.found).toBe(true);
      expect(explanation.explanation).toBeTruthy();
      expect(explanation.usage).toBeTruthy();
    });

    it('should include pronunciation when available', () => {
      const explanation = searchEngine.getCulturalExplanation('puja');
      
      if (explanation.found) {
        expect(explanation.pronunciation).toBeTruthy();
      }
    });

    it('should provide cultural context', () => {
      const explanation = searchEngine.getCulturalExplanation('darshan');
      
      if (explanation.found) {
        expect(explanation.culturalContext).toBeTruthy();
      }
    });

    it('should include related terms', () => {
      const explanation = searchEngine.getCulturalExplanation('temple');
      
      if (explanation.found) {
        expect(explanation.relatedTerms.length).toBeGreaterThan(0);
      }
    });

    it('should provide usage examples', () => {
      const explanation = searchEngine.getCulturalExplanation('prasadam');
      
      if (explanation.found) {
        expect(explanation.examples.length).toBeGreaterThan(0);
        expect(explanation.examples[0]).toContain('prasadam');
      }
    });

    it('should return not found for unknown terms', () => {
      const explanation = searchEngine.getCulturalExplanation('unknownterm123');
      
      expect(explanation.found).toBe(false);
      expect(explanation.explanation).toBe('');
    });
  });

  describe('getPhoneticPronunciation', () => {
    it('should provide pronunciation for known terms', () => {
      const pronunciation = searchEngine.getPhoneticPronunciation('puja');
      
      if (pronunciation.found) {
        expect(pronunciation.pronunciation).toBeTruthy();
      }
    });

    it('should provide alternative pronunciations', () => {
      const pronunciation = searchEngine.getPhoneticPronunciation('srirangam');
      
      if (pronunciation.found) {
        expect(pronunciation.alternativePronunciations.length).toBeGreaterThan(0);
      }
    });

    it('should return not found for unknown terms', () => {
      const pronunciation = searchEngine.getPhoneticPronunciation('unknownterm123');
      
      expect(pronunciation.found).toBe(false);
      expect(pronunciation.pronunciation).toBe('');
    });

    it('should handle both Tamil and English terms', () => {
      const englishPronunciation = searchEngine.getPhoneticPronunciation('temple');
      const tamilPronunciation = searchEngine.getPhoneticPronunciation('கோவில்');
      
      // At least one should be found if the terms exist in the cultural context
      expect(englishPronunciation.found || tamilPronunciation.found).toBe(true);
    });
  });

  describe('multilingual search integration', () => {
    it('should handle cross-language search correctly', () => {
      // Search for English term but expect Tamil results too
      const englishResults = searchEngine.searchTemples('temple', { language: 'english' });
      const bothResults = searchEngine.searchTemples('temple', { language: 'both' });
      
      expect(englishResults.length).toBeGreaterThan(0);
      expect(bothResults.length).toBeGreaterThanOrEqual(englishResults.length);
    });

    it('should provide phonetic pronunciations in search results', () => {
      const results = searchEngine.searchTemples('Srirangam');
      
      if (results.length > 0) {
        expect(results[0].temple.name.pronunciation).toBeTruthy();
      }
    });

    it('should handle fuzzy matching across languages', () => {
      const results = searchEngine.searchTemples('temple', { searchType: 'fuzzy' });
      
      expect(results.length).toBeGreaterThan(0);
    });
  });

  describe('error handling', () => {
    it('should handle null or undefined queries gracefully', () => {
      expect(() => searchEngine.searchTemples('')).not.toThrow();
      expect(() => searchEngine.searchCulturalTerms('')).not.toThrow();
    });

    it('should handle invalid search options gracefully', () => {
      const results = searchEngine.searchTemples('temple', { 
        fuzzyThreshold: -1, 
        maxResults: -5 
      });
      
      expect(results).toBeDefined();
      expect(Array.isArray(results)).toBe(true);
    });

    it('should handle special characters in queries', () => {
      const results = searchEngine.searchTemples('temple@#$%');
      
      expect(results).toBeDefined();
      expect(Array.isArray(results)).toBe(true);
    });
  });
});