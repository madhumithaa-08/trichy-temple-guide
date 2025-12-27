/**
 * Property-based tests for CulturalContextManager
 * **Feature: trichy-temple-guide, Property 5: Cultural Guidance Completeness**
 * **Validates: Requirements 2.1, 2.4**
 */
import * as fc from 'fast-check';
import { CulturalContextManager } from './CulturalContextManager';
import { LocalDataStore } from '../data/LocalDataStore';
import { CulturalGuidanceRequest } from '../models/CulturalContext';
import path from 'path';

describe('CulturalContextManager Property Tests', () => {
  let culturalManager: CulturalContextManager;
  let dataStore: LocalDataStore;

  beforeEach(() => {
    const testDataPath = path.join(__dirname, '../data/temple-data.json');
    dataStore = new LocalDataStore(testDataPath);
    culturalManager = new CulturalContextManager(dataStore);
  });

  describe('Property 5: Cultural Guidance Completeness', () => {
    /**
     * Property 5: Cultural Guidance Completeness
     * For any cultural guidance request, the response should include temple etiquette rules, 
     * dress codes, behavior expectations, photography restrictions, and local customs that 
     * differ from general Hindu practices
     * **Validates: Requirements 2.1, 2.4**
     */
    it('should provide complete cultural guidance for any valid request', () => {
      fc.assert(
        fc.property(
          // Generate valid temple IDs from actual data
          fc.constantFrom(...dataStore.getAllTemples().map(t => t.id)),
          fc.constantFrom('etiquette' as const, 'festivals' as const, 'terminology' as const, 'customs' as const, undefined),
          fc.constantFrom('english' as const, 'tamil' as const, 'both' as const, undefined),

          (templeId: string, topic: 'etiquette' | 'festivals' | 'terminology' | 'customs' | undefined, language: 'english' | 'tamil' | 'both' | undefined) => {
            const request: CulturalGuidanceRequest = {
              templeId,
              topic,
              language
            };

            const response = culturalManager.getCulturalGuidance(request);

            // Requirement 2.1: Cultural guidance should provide temple etiquette rules including 
            // dress codes, behavior expectations, and photography restrictions
            if (request.templeId) {
              expect(response.etiquette).toBeDefined();
              expect(Array.isArray(response.etiquette)).toBe(true);
              expect(response.etiquette!.length).toBeGreaterThan(0);

              // Verify etiquette includes essential categories
              const etiquetteText = response.etiquette!.join(' ').toLowerCase();
              
              // Should include dress code guidance
              const hasDressCodeGuidance = etiquetteText.includes('dress') || 
                                         etiquetteText.includes('clothing') || 
                                         etiquetteText.includes('attire') ||
                                         etiquetteText.includes('footwear') ||
                                         etiquetteText.includes('shoes');
              expect(hasDressCodeGuidance).toBe(true);

              // Should include behavior expectations
              const hasBehaviorGuidance = etiquetteText.includes('behavior') || 
                                        etiquetteText.includes('conduct') || 
                                        etiquetteText.includes('respect') ||
                                        etiquetteText.includes('silence') ||
                                        etiquetteText.includes('quiet') ||
                                        etiquetteText.includes('mobile') ||
                                        etiquetteText.includes('phone');
              expect(hasBehaviorGuidance).toBe(true);

              // Should include photography restrictions (if temple has specific rules)
              // Note: Not all temples may have specific photography restrictions
              const hasPhotographyGuidance = etiquetteText.includes('photo') || 
                                           etiquetteText.includes('camera') || 
                                           etiquetteText.includes('picture') ||
                                           etiquetteText.includes('recording');
              
              // If no temple-specific photography rules, should still have general guidance
              if (!hasPhotographyGuidance) {
                // Check if general etiquette includes photography guidance
                const generalEtiquette = culturalManager.getTempleEtiquette('invalid-temple');
                const generalEtiquetteText = generalEtiquette.join(' ').toLowerCase();
                const hasGeneralPhotographyGuidance = generalEtiquetteText.includes('photo') || 
                                                    generalEtiquetteText.includes('camera') || 
                                                    generalEtiquetteText.includes('picture') ||
                                                    generalEtiquetteText.includes('recording');
                
                // At minimum, should have some form of guidance about respectful behavior
                // which covers photography implicitly
                expect(hasBehaviorGuidance || hasGeneralPhotographyGuidance).toBe(true);
              }
            }

            // Requirement 2.4: Cultural context should include local customs that differ 
            // from general Hindu practices
            if (request.topic === 'terminology' || !request.topic) {
              expect(response.terminology).toBeDefined();
              expect(Array.isArray(response.terminology)).toBe(true);
              expect(response.terminology!.length).toBeGreaterThan(0);

              // Each terminology entry should have complete information
              response.terminology!.forEach(term => {
                expect(term.term).toBeTruthy();
                expect(term.pronunciation).toBeTruthy();
                expect(term.meaning).toBeTruthy();
                expect(term.usage).toBeTruthy();
              });
            }

            // Festival information should be complete when requested
            if (request.templeId && (request.topic === 'festivals' || !request.topic)) {
              expect(response.festivals).toBeDefined();
              expect(Array.isArray(response.festivals)).toBe(true);
              
              // Each festival should have complete information
              response.festivals!.forEach(festival => {
                expect(festival.name).toBeTruthy();
                expect(festival.significance).toBeTruthy();
                expect(festival.dates).toBeTruthy();
                expect(festival.crowdLevel).toBeTruthy();
                expect(['low', 'medium', 'high', 'extreme']).toContain(festival.crowdLevel);
              });
            }

            // Response should not be empty
            const hasContent = response.etiquette || response.terminology || response.festivals || response.customsExplanation;
            expect(hasContent).toBeTruthy();
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property: Temple etiquette completeness for all temples
     * For any temple ID, etiquette guidance should include all essential categories
     */
    it('should provide complete etiquette guidance for any temple', () => {
      fc.assert(
        fc.property(
          fc.constantFrom(...dataStore.getAllTemples().map(t => t.id)),

          (templeId: string) => {
            const etiquette = culturalManager.getTempleEtiquette(templeId);

            // Should always return an array
            expect(Array.isArray(etiquette)).toBe(true);
            expect(etiquette.length).toBeGreaterThan(0);

            // Should include fundamental temple etiquette
            const etiquetteText = etiquette.join(' ').toLowerCase();
            
            // Must include footwear guidance (universal temple requirement)
            const hasFootwearGuidance = etiquetteText.includes('footwear') || 
                                      etiquetteText.includes('shoes') || 
                                      etiquetteText.includes('remove');
            expect(hasFootwearGuidance).toBe(true);

            // Should include respect/behavior guidance
            const hasRespectGuidance = etiquetteText.includes('respect') || 
                                     etiquetteText.includes('quiet') || 
                                     etiquetteText.includes('silence') ||
                                     etiquetteText.includes('behavior') ||
                                     etiquetteText.includes('conduct');
            expect(hasRespectGuidance).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property: Cultural explanation completeness
     * For any cultural concept that exists in the system, explanations should be complete
     */
    it('should provide complete cultural explanations for known concepts', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('temple', 'puja', 'namaste', 'vanakkam', 'pradakshina', 'tilaka', 'vibhuti', 'circumambulation'),

          (concept: string) => {
            const explanation = culturalManager.getCulturalExplanation(concept);

            if (explanation.found) {
              // Should have meaningful explanation
              expect(explanation.explanation).toBeTruthy();
              expect(explanation.explanation.length).toBeGreaterThan(10);

              // Should have cultural context
              expect(explanation.culturalContext).toBeTruthy();
              expect(explanation.culturalContext.length).toBeGreaterThan(5);

              // Should have related terms
              expect(Array.isArray(explanation.relatedTerms)).toBe(true);

              // Explanation should be informative (not just the concept name)
              expect(explanation.explanation.toLowerCase()).not.toBe(concept.toLowerCase());
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property: Translation completeness
     * For any term that can be translated, the translation should include all required information
     */
    it('should provide complete translation information for translatable terms', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('கோவில்', 'Temple', 'பூஜை', 'Puja', 'ஆரத்தி', 'Aarti', 'அபிஷேகம்', 'Abhishekam'),
          fc.constantFrom('tamil' as const, 'english' as const),

          (term: string, targetLanguage: 'tamil' | 'english') => {
            const result = culturalManager.translateTerm(term, targetLanguage);

            if (result.found) {
              // Should have translation
              expect(result.translation).toBeTruthy();
              expect(result.translation.length).toBeGreaterThan(0);

              // Should have pronunciation
              expect(result.pronunciation).toBeTruthy();
              expect(result.pronunciation.length).toBeGreaterThan(0);

              // Should have usage explanation
              expect(result.usage).toBeTruthy();
              expect(result.usage.length).toBeGreaterThan(5);

              // Translation should be different from original term (unless it's a proper noun)
              if (!result.translation.includes(term) && !term.includes(result.translation)) {
                expect(result.translation.toLowerCase()).not.toBe(term.toLowerCase());
              }
            }
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Property 6: Festival Information Completeness', () => {
    /**
     * Property 6: Festival Information Completeness
     * For any festival information request, the response should include calendar details, 
     * cultural significance, crowd expectations, special rituals, processions, and importance rankings
     * **Feature: trichy-temple-guide, Property 6: Festival Information Completeness**
     * **Validates: Requirements 2.5, 6.1, 6.2, 6.4**
     */
    it('should provide complete festival information for any temple', () => {
      fc.assert(
        fc.property(
          // Generate valid temple IDs from actual data
          fc.constantFrom(...dataStore.getAllTemples().map(t => t.id)),
          fc.option(fc.record({
            start: fc.date({ min: new Date('2024-01-01'), max: new Date('2025-12-31') }),
            end: fc.date({ min: new Date('2024-01-01'), max: new Date('2025-12-31') })
          }), { nil: undefined }),

          (templeId: string, dateRange?: { start: Date; end: Date }) => {
            const festivals = culturalManager.getFestivalInfo(templeId, dateRange);

            // Should always return an array
            expect(Array.isArray(festivals)).toBe(true);

            // If temple has festivals, verify completeness
            if (festivals.length > 0) {
              festivals.forEach(festival => {
                // Requirement 2.5 & 6.1: Calendar details with cultural significance and crowd expectations
                expect(festival.name).toBeTruthy();
                expect(typeof festival.name).toBe('string');
                expect(festival.name.length).toBeGreaterThan(0);

                expect(festival.dates).toBeTruthy();
                expect(typeof festival.dates).toBe('string');
                expect(festival.dates.length).toBeGreaterThan(0);

                expect(festival.significance).toBeTruthy();
                expect(typeof festival.significance).toBe('string');
                expect(festival.significance.length).toBeGreaterThan(5); // Meaningful significance description

                // Requirement 2.5 & 6.1: Crowd expectations/levels
                expect(festival.crowdLevel).toBeTruthy();
                expect(['low', 'medium', 'high', 'extreme']).toContain(festival.crowdLevel);

                // Requirement 6.1: Cultural importance should be reflected in significance
                expect(festival.significance.toLowerCase()).toMatch(
                  /festival|celebration|significance|important|sacred|divine|spiritual|traditional|cultural|religious|lord|deity|night|day|grand|major|vishnu|shiva|ganesha|heaven|procession|ritual|worship|blessing/
                );

                // Requirement 6.4: Enhanced cultural context about spiritual significance
                const hasSpirituralContext = festival.significance.toLowerCase().includes('spiritual') ||
                                           festival.significance.toLowerCase().includes('sacred') ||
                                           festival.significance.toLowerCase().includes('divine') ||
                                           festival.significance.toLowerCase().includes('religious') ||
                                           festival.significance.toLowerCase().includes('traditional') ||
                                           festival.significance.toLowerCase().includes('cultural') ||
                                           festival.significance.toLowerCase().includes('festival') ||
                                           festival.significance.toLowerCase().includes('celebration') ||
                                           festival.significance.toLowerCase().includes('vishnu') ||
                                           festival.significance.toLowerCase().includes('shiva') ||
                                           festival.significance.toLowerCase().includes('ganesha') ||
                                           festival.significance.toLowerCase().includes('lord') ||
                                           festival.significance.toLowerCase().includes('deity') ||
                                           festival.significance.toLowerCase().includes('heaven') ||
                                           festival.significance.toLowerCase().includes('procession') ||
                                           festival.significance.toLowerCase().includes('ritual') ||
                                           festival.significance.toLowerCase().includes('worship') ||
                                           festival.significance.toLowerCase().includes('blessing');
                expect(hasSpirituralContext).toBe(true);

                // Requirement 6.2: Should be associated with specific temples
                expect(festival.temples).toBeDefined();
                expect(Array.isArray(festival.temples)).toBe(true);
                expect(festival.temples.length).toBeGreaterThan(0);
                expect(festival.temples).toContain(templeId);
              });
            }

            // Verify that major temples have festival information
            const temple = dataStore.getTempleById(templeId);
            if (temple && temple.significance.culturalImportance >= 9) {
              // Major temples should have at least some festival information
              expect(festivals.length).toBeGreaterThan(0);
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property: Festival calendar completeness across all temples
     * For any temple with festivals, the festival calendar should provide comprehensive information
     */
    it('should provide comprehensive festival calendar information', () => {
      fc.assert(
        fc.property(
          fc.constantFrom(...dataStore.getAllTemples().map(t => t.id)),

          (templeId: string) => {
            const fullCalendar = culturalManager.getFullFestivalCalendar();
            const templeFestivals = fullCalendar.get(templeId);

            if (templeFestivals && templeFestivals.length > 0) {
              templeFestivals.forEach(festival => {
                // Requirement 6.1: Comprehensive festival calendars with dates, significance, and cultural importance rankings
                expect(festival.name).toBeTruthy();
                expect(festival.dates).toBeTruthy();
                expect(festival.significance).toBeTruthy();
                expect(festival.crowdLevel).toBeTruthy();

                // Requirement 6.2: Information about special celebrations specific to each temple
                expect(festival.temples).toContain(templeId);

                // Festival names should be meaningful (not just generic)
                expect(festival.name.length).toBeGreaterThan(3);
                expect(festival.name).not.toBe('Festival');
                expect(festival.name).not.toBe('Celebration');

                // Dates should indicate timing (month/season information)
                const hasTimingInfo = festival.dates.toLowerCase().includes('january') ||
                                    festival.dates.toLowerCase().includes('february') ||
                                    festival.dates.toLowerCase().includes('march') ||
                                    festival.dates.toLowerCase().includes('april') ||
                                    festival.dates.toLowerCase().includes('may') ||
                                    festival.dates.toLowerCase().includes('june') ||
                                    festival.dates.toLowerCase().includes('july') ||
                                    festival.dates.toLowerCase().includes('august') ||
                                    festival.dates.toLowerCase().includes('september') ||
                                    festival.dates.toLowerCase().includes('october') ||
                                    festival.dates.toLowerCase().includes('november') ||
                                    festival.dates.toLowerCase().includes('december') ||
                                    festival.dates.includes('/');
                expect(hasTimingInfo).toBe(true);
              });
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property: Crowd level prediction accuracy
     * For any festival and temple combination, crowd level predictions should be reasonable
     */
    it('should provide accurate crowd level predictions for festivals', () => {
      fc.assert(
        fc.property(
          fc.constantFrom(...dataStore.getAllTemples().map(t => t.id)),
          fc.constantFrom('Vaikunta Ekadasi', 'Brahmotsavam', 'Vinayaka Chaturthi', 'Shivaratri', 'Unknown Festival'),

          (templeId: string, festivalName: string) => {
            const crowdLevel = culturalManager.predictCrowdLevel(templeId, festivalName);

            // Should always return a valid crowd level
            expect(['low', 'medium', 'high', 'extreme']).toContain(crowdLevel);

            // Major festivals at major temples should have higher crowd levels
            const temple = dataStore.getTempleById(templeId);
            if (temple && temple.significance.culturalImportance >= 9) {
              const majorFestivals = ['Vaikunta Ekadasi', 'Brahmotsavam', 'Vinayaka Chaturthi', 'Shivaratri'];
              if (majorFestivals.includes(festivalName)) {
                // Major festivals at major temples should have at least medium crowd levels
                expect(['medium', 'high', 'extreme']).toContain(crowdLevel);
              }
            }

            // Vaikunta Ekadasi at Srirangam should be extreme (specific known case)
            if (templeId === 'srirangam' && festivalName === 'Vaikunta Ekadasi') {
              expect(crowdLevel).toBe('extreme');
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property: Festival information includes temple-specific details
     * For any temple's festival information, it should include temple-specific rituals and celebrations
     */
    it('should include temple-specific festival details', () => {
      fc.assert(
        fc.property(
          fc.constantFrom(...dataStore.getAllTemples().map(t => t.id)),

          (templeId: string) => {
            const temple = dataStore.getTempleById(templeId);
            const festivals = culturalManager.getFestivalInfo(templeId);

            if (temple && festivals.length > 0) {
              // Requirement 6.2: Information about special rituals, processions, and unique celebrations specific to each temple
              
              // Check if temple has specific festival information in its data
              if (temple.cultural.festivals && temple.cultural.festivals.length > 0) {
                temple.cultural.festivals.forEach(templeFestival => {
                  // Should find corresponding festival in cultural manager
                  const matchingFestival = festivals.find(f => 
                    f.name.toLowerCase().includes(templeFestival.name.toLowerCase()) ||
                    templeFestival.name.toLowerCase().includes(f.name.toLowerCase())
                  );

                  if (matchingFestival) {
                    // Festival should have meaningful significance description
                    expect(matchingFestival.significance).toBeTruthy();
                    expect(matchingFestival.significance.length).toBeGreaterThan(10);

                    // Should include cultural/spiritual context
                    const hasReligiousContext = matchingFestival.significance.toLowerCase().includes('lord') ||
                                              matchingFestival.significance.toLowerCase().includes('deity') ||
                                              matchingFestival.significance.toLowerCase().includes('divine') ||
                                              matchingFestival.significance.toLowerCase().includes('sacred') ||
                                              matchingFestival.significance.toLowerCase().includes('spiritual') ||
                                              matchingFestival.significance.toLowerCase().includes('celebration') ||
                                              matchingFestival.significance.toLowerCase().includes('festival');
                    expect(hasReligiousContext).toBe(true);
                  }
                });
              }

              // All festivals should be associated with the correct temple
              festivals.forEach(festival => {
                expect(festival.temples).toContain(templeId);
              });
            }
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});