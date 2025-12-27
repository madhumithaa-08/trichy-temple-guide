/**
 * Property-based tests for Temple Repository
 * **Feature: trichy-temple-guide, Property 2: Information Completeness**
 * **Validates: Requirements 1.2, 1.3, 2.2, 2.3, 4.1, 4.3**
 */
import * as fc from 'fast-check';
import { TempleRepository } from './TempleRepository';
import { Temple } from '../models/Temple';

describe('TempleRepository Property Tests', () => {
  let repository: TempleRepository;

  beforeEach(() => {
    repository = new TempleRepository();
  });

  describe('Property 2: Information Completeness', () => {
    /**
     * **Feature: trichy-temple-guide, Property 2: Information Completeness**
     * For any temple information request, the response should contain all required 
     * information categories: cultural significance, visiting times, rituals, 
     * transportation options, practical details, dress codes, and nearby amenities
     */
    it('should ensure all temples have complete required information', () => {
      fc.assert(
        fc.property(
          fc.constantFrom(...repository.getAllTemples().map(t => t.id)),
          (templeId: string) => {
            const temple = repository.getTempleById(templeId);
            
            // Temple should exist
            expect(temple).not.toBeNull();
            if (!temple) return;

            // Requirement 1.2: Cultural significance information
            expect(temple.significance).toBeDefined();
            expect(temple.significance.deity).toBeDefined();
            expect(typeof temple.significance.deity).toBe('string');
            expect(temple.significance.deity.length).toBeGreaterThan(0);
            expect(temple.significance.category).toBeDefined();
            expect(['major', 'historic', 'local']).toContain(temple.significance.category);
            expect(temple.significance.specialFeatures).toBeDefined();
            expect(Array.isArray(temple.significance.specialFeatures)).toBe(true);
            expect(temple.significance.culturalImportance).toBeDefined();
            expect(typeof temple.significance.culturalImportance).toBe('number');
            expect(temple.significance.culturalImportance).toBeGreaterThanOrEqual(1);
            expect(temple.significance.culturalImportance).toBeLessThanOrEqual(10);

            // Requirement 1.2: Best visiting times
            expect(temple.visitingInfo).toBeDefined();
            expect(temple.visitingInfo.timings).toBeDefined();
            expect(temple.visitingInfo.timings.open).toBeDefined();
            expect(temple.visitingInfo.timings.close).toBeDefined();
            expect(temple.visitingInfo.bestTimes).toBeDefined();
            expect(Array.isArray(temple.visitingInfo.bestTimes)).toBe(true);
            expect(temple.visitingInfo.bestTimes.length).toBeGreaterThan(0);

            // Requirement 1.2: Special rituals
            expect(temple.cultural).toBeDefined();
            expect(temple.cultural.rituals).toBeDefined();
            expect(Array.isArray(temple.cultural.rituals)).toBe(true);
            temple.cultural.rituals.forEach(ritual => {
              expect(ritual.name).toBeDefined();
              expect(typeof ritual.name).toBe('string');
              expect(ritual.name.length).toBeGreaterThan(0);
              expect(ritual.time).toBeDefined();
              expect(typeof ritual.time).toBe('string');
              expect(ritual.significance).toBeDefined();
              expect(typeof ritual.significance).toBe('string');
              expect(ritual.significance.length).toBeGreaterThan(0);
            });

            // Requirement 1.2: Local transportation options
            expect(temple.practical).toBeDefined();
            expect(temple.practical.transportation).toBeDefined();
            expect(Array.isArray(temple.practical.transportation)).toBe(true);
            expect(temple.practical.transportation.length).toBeGreaterThan(0);
            temple.practical.transportation.forEach(transport => {
              expect(transport.mode).toBeDefined();
              expect(typeof transport.mode).toBe('string');
              expect(transport.mode.length).toBeGreaterThan(0);
              expect(transport.cost).toBeDefined();
              expect(typeof transport.cost).toBe('number');
              expect(transport.cost).toBeGreaterThanOrEqual(0);
              expect(transport.duration).toBeDefined();
              expect(typeof transport.duration).toBe('string');
              expect(transport.duration.length).toBeGreaterThan(0);
            });

            // Requirement 1.3: Practical information including entry procedures and dress code
            expect(temple.cultural.dressCode).toBeDefined();
            expect(temple.cultural.dressCode.men).toBeDefined();
            expect(Array.isArray(temple.cultural.dressCode.men)).toBe(true);
            expect(temple.cultural.dressCode.men.length).toBeGreaterThan(0);
            expect(temple.cultural.dressCode.women).toBeDefined();
            expect(Array.isArray(temple.cultural.dressCode.women)).toBe(true);
            expect(temple.cultural.dressCode.women.length).toBeGreaterThan(0);

            expect(temple.cultural.etiquette).toBeDefined();
            expect(Array.isArray(temple.cultural.etiquette)).toBe(true);
            expect(temple.cultural.etiquette.length).toBeGreaterThan(0);
            temple.cultural.etiquette.forEach(rule => {
              expect(typeof rule).toBe('string');
              expect(rule.length).toBeGreaterThan(0);
            });

            // Requirement 1.3: Nearby amenities
            expect(temple.practical.nearbyFood).toBeDefined();
            expect(Array.isArray(temple.practical.nearbyFood)).toBe(true);
            expect(temple.practical.nearbyFood.length).toBeGreaterThan(0);
            temple.practical.nearbyFood.forEach(food => {
              expect(food.name).toBeDefined();
              expect(typeof food.name).toBe('string');
              expect(food.name.length).toBeGreaterThan(0);
              expect(food.specialty).toBeDefined();
              expect(typeof food.specialty).toBe('string');
              expect(food.specialty.length).toBeGreaterThan(0);
              expect(food.distance).toBeDefined();
              expect(typeof food.distance).toBe('number');
              expect(food.distance).toBeGreaterThanOrEqual(0);
            });

            // Requirement 2.2: Tamil terms with pronunciations and cultural explanations
            expect(temple.name).toBeDefined();
            expect(temple.name.english).toBeDefined();
            expect(typeof temple.name.english).toBe('string');
            expect(temple.name.english.length).toBeGreaterThan(0);
            expect(temple.name.tamil).toBeDefined();
            expect(typeof temple.name.tamil).toBe('string');
            expect(temple.name.tamil.length).toBeGreaterThan(0);
            expect(temple.name.pronunciation).toBeDefined();
            expect(typeof temple.name.pronunciation).toBe('string');
            expect(temple.name.pronunciation.length).toBeGreaterThan(0);

            // Requirement 2.3: Significance of rituals, festivals, and architectural elements
            expect(temple.cultural.festivals).toBeDefined();
            expect(Array.isArray(temple.cultural.festivals)).toBe(true);
            temple.cultural.festivals.forEach(festival => {
              expect(festival.name).toBeDefined();
              expect(typeof festival.name).toBe('string');
              expect(festival.name.length).toBeGreaterThan(0);
              expect(festival.period).toBeDefined();
              expect(typeof festival.period).toBe('string');
              expect(festival.period.length).toBeGreaterThan(0);
              expect(festival.significance).toBeDefined();
              expect(typeof festival.significance).toBe('string');
              expect(festival.significance.length).toBeGreaterThan(0);
            });

            // Requirement 4.1: Special prasadam offerings unique to temple
            expect(temple.practical.prasadam).toBeDefined();
            expect(Array.isArray(temple.practical.prasadam)).toBe(true);
            expect(temple.practical.prasadam.length).toBeGreaterThan(0);
            temple.practical.prasadam.forEach(prasadam => {
              expect(prasadam.item).toBeDefined();
              expect(typeof prasadam.item).toBe('string');
              expect(prasadam.item.length).toBeGreaterThan(0);
              expect(prasadam.significance).toBeDefined();
              expect(typeof prasadam.significance).toBe('string');
              expect(prasadam.significance.length).toBeGreaterThan(0);
              expect(prasadam.availability).toBeDefined();
              expect(typeof prasadam.availability).toBe('string');
              expect(prasadam.availability.length).toBeGreaterThan(0);
            });

            // Requirement 4.3: Cultural significance and ingredients of special offerings
            // This is validated through the prasadam significance field above
            temple.practical.prasadam.forEach(prasadam => {
              // Significance should explain cultural meaning
              expect(prasadam.significance).toMatch(/\w+/); // Should contain meaningful text
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test to ensure search results maintain information completeness
     */
    it('should maintain information completeness for all search results', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 20 }),
          fc.constantFrom('english' as const, 'tamil' as const, 'both' as const),
          (query: string, language: 'english' | 'tamil' | 'both') => {
            const results = repository.searchTemples(query, language);
            
            // Every temple in search results should have complete information
            results.forEach(temple => {
              // Basic structure validation
              expect(temple.id).toBeDefined();
              expect(typeof temple.id).toBe('string');
              expect(temple.id.length).toBeGreaterThan(0);

              // Name completeness (multilingual requirement)
              expect(temple.name.english).toBeDefined();
              expect(temple.name.tamil).toBeDefined();
              expect(temple.name.pronunciation).toBeDefined();

              // Cultural information completeness
              expect(temple.cultural.etiquette.length).toBeGreaterThan(0);
              expect(temple.cultural.dressCode.men.length).toBeGreaterThan(0);
              expect(temple.cultural.dressCode.women.length).toBeGreaterThan(0);

              // Practical information completeness
              expect(temple.practical.transportation.length).toBeGreaterThan(0);
              expect(temple.practical.prasadam.length).toBeGreaterThan(0);
              expect(temple.practical.nearbyFood.length).toBeGreaterThan(0);

              // Visiting information completeness
              expect(temple.visitingInfo.timings.open).toBeDefined();
              expect(temple.visitingInfo.timings.close).toBeDefined();
              expect(temple.visitingInfo.bestTimes.length).toBeGreaterThan(0);
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test to ensure filtered results maintain information completeness
     */
    it('should maintain information completeness for filtered temple results', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('major' as const, 'historic' as const, 'local' as const),
          fc.constantFrom('easy' as const, 'moderate' as const, 'challenging' as const),
          fc.integer({ min: 0, max: 500 }),
          fc.integer({ min: 0, max: 3000 }),
          (category: 'major' | 'historic' | 'local', accessibility: 'easy' | 'moderate' | 'challenging', maxSteps: number, maxWalkingDistance: number) => {
            const results = repository.searchWithCriteria({
              category,
              accessibility,
              maxSteps,
              maxWalkingDistance
            });

            // Every filtered temple should maintain complete information
            results.forEach(temple => {
              // Verify filter criteria are met
              expect(temple.significance.category).toBe(category);
              expect(temple.visitingInfo.physicalRequirements.accessibility).toBe(accessibility);
              expect(temple.visitingInfo.physicalRequirements.steps).toBeLessThanOrEqual(maxSteps);
              expect(temple.visitingInfo.physicalRequirements.walkingDistance).toBeLessThanOrEqual(maxWalkingDistance);

              // Verify information completeness is maintained
              expect(temple.significance.deity.length).toBeGreaterThan(0);
              expect(temple.cultural.rituals.length).toBeGreaterThan(0);
              expect(temple.practical.transportation.length).toBeGreaterThan(0);
              expect(temple.practical.prasadam.length).toBeGreaterThan(0);
              expect(temple.cultural.festivals.length).toBeGreaterThan(0);
            });
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Property 12: Multilingual Search Completeness', () => {
    /**
     * **Feature: trichy-temple-guide, Property 12: Multilingual Search Completeness**
     * For any search query in Tamil or English, results should include both Tamil and English 
     * information, phonetic pronunciations for Tamil terms, and alternative local names
     */
    it('should provide complete multilingual information for Tamil searches', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('ஸ்ரீரங்கம்', 'உச்சி', 'பிள்ளையார்', 'திருவானைக்காவல்', 'கோவில்'),
          (tamilQuery: string) => {
            const results = repository.searchTemples(tamilQuery, 'tamil');
            
            // Requirement 5.1: Tamil searches should return relevant results with both Tamil and English information
            results.forEach(temple => {
              expect(temple.name.tamil).toBeDefined();
              expect(typeof temple.name.tamil).toBe('string');
              expect(temple.name.tamil.length).toBeGreaterThan(0);
              
              expect(temple.name.english).toBeDefined();
              expect(typeof temple.name.english).toBe('string');
              expect(temple.name.english.length).toBeGreaterThan(0);
              
              // Requirement 5.3: Should show phonetic pronunciations for Tamil terms
              expect(temple.name.pronunciation).toBeDefined();
              expect(typeof temple.name.pronunciation).toBe('string');
              expect(temple.name.pronunciation.length).toBeGreaterThan(0);
              
              // Verify the search actually found relevant results (Tamil name should contain query or be related)
              const tamilName = temple.name.tamil.toLowerCase();
              const queryLower = tamilQuery.toLowerCase();
              const isRelevant = tamilName.includes(queryLower) || 
                               temple.name.pronunciation.toLowerCase().includes(queryLower) ||
                               temple.significance.deity.toLowerCase().includes(queryLower);
              expect(isRelevant).toBe(true);
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should provide complete multilingual information for English searches', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('Srirangam', 'Rockfort', 'Ganesh', 'Jambukeswarar', 'Temple', 'Shiva', 'Vishnu'),
          (englishQuery: string) => {
            const results = repository.searchTemples(englishQuery, 'english');
            
            // Requirement 5.2: English searches should include Tamil equivalents and alternative local names
            results.forEach(temple => {
              expect(temple.name.english).toBeDefined();
              expect(typeof temple.name.english).toBe('string');
              expect(temple.name.english.length).toBeGreaterThan(0);
              
              expect(temple.name.tamil).toBeDefined();
              expect(typeof temple.name.tamil).toBe('string');
              expect(temple.name.tamil.length).toBeGreaterThan(0);
              
              // Requirement 5.3: Should show phonetic pronunciations for Tamil terms
              expect(temple.name.pronunciation).toBeDefined();
              expect(typeof temple.name.pronunciation).toBe('string');
              expect(temple.name.pronunciation.length).toBeGreaterThan(0);
              
              // Verify the search found relevant results
              const englishName = temple.name.english.toLowerCase();
              const deity = temple.significance.deity.toLowerCase();
              const queryLower = englishQuery.toLowerCase();
              const isRelevant = englishName.includes(queryLower) || 
                               deity.includes(queryLower) ||
                               temple.name.pronunciation.toLowerCase().includes(queryLower);
              expect(isRelevant).toBe(true);
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should provide comprehensive multilingual results for both language searches', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('Srirangam', 'ஸ்ரீரங்கம்', 'Ganesh', 'பிள்ளையார்', 'Temple', 'கோவில்'),
          (query: string) => {
            const results = repository.searchTemples(query, 'both');
            
            // Requirement 5.1 & 5.2: Both language searches should return comprehensive results
            results.forEach(temple => {
              // Should have both Tamil and English information
              expect(temple.name.english).toBeDefined();
              expect(temple.name.tamil).toBeDefined();
              expect(temple.name.pronunciation).toBeDefined();
              
              expect(typeof temple.name.english).toBe('string');
              expect(typeof temple.name.tamil).toBe('string');
              expect(typeof temple.name.pronunciation).toBe('string');
              
              expect(temple.name.english.length).toBeGreaterThan(0);
              expect(temple.name.tamil.length).toBeGreaterThan(0);
              expect(temple.name.pronunciation.length).toBeGreaterThan(0);
              
              // Requirement 5.3: Phonetic pronunciations should be provided
              // Pronunciation should contain readable English characters
              expect(temple.name.pronunciation).toMatch(/^[a-zA-Z\-\s]+$/);
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should maintain search result relevance across languages', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('Srirangam', 'Rockfort', 'Thiruvanaikaval'),
          fc.constantFrom('english' as const, 'tamil' as const, 'both' as const),
          (templeNameQuery: string, language: 'english' | 'tamil' | 'both') => {
            const results = repository.searchTemples(templeNameQuery, language);
            
            // Should find at least one relevant result for known temple names
            expect(results.length).toBeGreaterThan(0);
            
            // All results should be relevant to the search
            results.forEach(temple => {
              const englishMatch = temple.name.english.toLowerCase().includes(templeNameQuery.toLowerCase());
              const tamilMatch = temple.name.tamil.includes(templeNameQuery);
              const pronunciationMatch = temple.name.pronunciation.toLowerCase().includes(templeNameQuery.toLowerCase());
              const deityMatch = temple.significance.deity.toLowerCase().includes(templeNameQuery.toLowerCase());
              const addressMatch = temple.location.address.toLowerCase().includes(templeNameQuery.toLowerCase());
              
              const isRelevant = englishMatch || tamilMatch || pronunciationMatch || deityMatch || addressMatch;
              expect(isRelevant).toBe(true);
              
              // Requirement 5.1, 5.2, 5.3: All results should have complete multilingual information
              expect(temple.name.english.length).toBeGreaterThan(0);
              expect(temple.name.tamil.length).toBeGreaterThan(0);
              expect(temple.name.pronunciation.length).toBeGreaterThan(0);
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should handle empty and whitespace queries appropriately', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('', '   ', '\t', '\n'),
          fc.constantFrom('english' as const, 'tamil' as const, 'both' as const),
          (emptyQuery: string, language: 'english' | 'tamil' | 'both') => {
            const results = repository.searchTemples(emptyQuery, language);
            const allTemples = repository.getAllTemples();
            
            // Empty queries should return all temples
            expect(results.length).toBe(allTemples.length);
            
            // All returned temples should have complete multilingual information
            results.forEach(temple => {
              expect(temple.name.english).toBeDefined();
              expect(temple.name.tamil).toBeDefined();
              expect(temple.name.pronunciation).toBeDefined();
              
              expect(temple.name.english.length).toBeGreaterThan(0);
              expect(temple.name.tamil.length).toBeGreaterThan(0);
              expect(temple.name.pronunciation.length).toBeGreaterThan(0);
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should provide alternative local names and cultural terms in search results', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('Ucchi Pillayar', 'Shree-ran-gam', 'Thiru-va-nai-ka-val'),
          (localNameQuery: string) => {
            const results = repository.searchTemples(localNameQuery, 'both');
            
            // Should find temples using alternative local names and pronunciations
            results.forEach(temple => {
              // Requirement 5.2: Should include alternative local names in results
              const hasAlternativeName = temple.name.pronunciation.toLowerCase().includes(localNameQuery.toLowerCase()) ||
                                       temple.name.english.toLowerCase().includes(localNameQuery.toLowerCase()) ||
                                       temple.significance.deity.toLowerCase().includes(localNameQuery.toLowerCase());
              
              expect(hasAlternativeName).toBe(true);
              
              // Should maintain complete multilingual information
              expect(temple.name.english.length).toBeGreaterThan(0);
              expect(temple.name.tamil.length).toBeGreaterThan(0);
              expect(temple.name.pronunciation.length).toBeGreaterThan(0);
              
              // Pronunciation should be in readable format
              expect(temple.name.pronunciation).toMatch(/^[a-zA-Z\-\s]+$/);
            });
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});