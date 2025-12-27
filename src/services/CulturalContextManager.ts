import { CulturalContext, CulturalGuidanceRequest, CulturalGuidanceResponse } from '../models';
import { LocalDataStore } from '../data/LocalDataStore';

/**
 * Cultural Context Manager - Provides cultural education and etiquette guidance
 * Manages Tamil-English translations, festival calendars, and cultural explanations
 */
export class CulturalContextManager {
  private dataStore: LocalDataStore;
  private culturalData: CulturalContext;
  private tamilEnglishDictionary: Map<string, { english: string; pronunciation: string; usage: string; culturalNote?: string }> = new Map();
  private englishTamilDictionary: Map<string, { tamil: string; pronunciation: string; usage: string; culturalNote?: string }> = new Map();
  private festivalCalendar: Map<string, CulturalContext['festivals'][0][]> = new Map();

  constructor(dataStore: LocalDataStore) {
    this.dataStore = dataStore;
    this.culturalData = this.dataStore.getCulturalContext();
    this.initializeDictionaries();
    this.initializeFestivalCalendar();
  }

  /**
   * Initialize Tamil-English translation dictionaries
   */
  private initializeDictionaries(): void {
    this.tamilEnglishDictionary = new Map();
    this.englishTamilDictionary = new Map();

    // Load terms from cultural data
    this.culturalData.terms.forEach(term => {
      this.tamilEnglishDictionary.set(term.tamil.toLowerCase(), {
        english: term.english,
        pronunciation: term.pronunciation,
        usage: term.usage,
        culturalNote: term.culturalNote
      });

      this.englishTamilDictionary.set(term.english.toLowerCase(), {
        tamil: term.tamil,
        pronunciation: term.pronunciation,
        usage: term.usage,
        culturalNote: term.culturalNote
      });
    });

    // Add additional common temple terms
    this.addCommonTempleTerms();
  }

  /**
   * Add common temple terms to dictionaries
   */
  private addCommonTempleTerms(): void {
    const additionalTerms = [
      { tamil: "ஆரத்தி", english: "Aarti", pronunciation: "Aar-thi", usage: "Ritual of waving lighted lamps before deity" },
      { tamil: "அபிஷேகம்", english: "Abhishekam", pronunciation: "A-bhi-she-kam", usage: "Sacred bathing ceremony of deity" },
      { tamil: "மந்திரம்", english: "Mantra", pronunciation: "Man-tram", usage: "Sacred chant or prayer" },
      { tamil: "பூஜை", english: "Puja", pronunciation: "Pu-jai", usage: "Worship ritual" },
      { tamil: "சங்கு", english: "Conch", pronunciation: "Shan-ku", usage: "Sacred shell used in temple rituals" },
      { tamil: "கர்ப்பகிரகம்", english: "Sanctum Sanctorum", pronunciation: "Kar-pa-gra-ham", usage: "Innermost shrine where deity resides" },
      { tamil: "வாகனம்", english: "Vahana", pronunciation: "Va-ha-nam", usage: "Vehicle or mount of deity" },
      { tamil: "உற்சவம்", english: "Utsavam", pronunciation: "Ut-sa-vam", usage: "Festival celebration" }
    ];

    additionalTerms.forEach(term => {
      this.tamilEnglishDictionary.set(term.tamil.toLowerCase(), {
        english: term.english,
        pronunciation: term.pronunciation,
        usage: term.usage
      });

      this.englishTamilDictionary.set(term.english.toLowerCase(), {
        tamil: term.tamil,
        pronunciation: term.pronunciation,
        usage: term.usage
      });
    });
  }

  /**
   * Initialize festival calendar with crowd level predictions
   */
  private initializeFestivalCalendar(): void {
    this.festivalCalendar = new Map();

    this.culturalData.festivals.forEach(festival => {
      festival.temples.forEach(templeId => {
        if (!this.festivalCalendar.has(templeId)) {
          this.festivalCalendar.set(templeId, []);
        }
        this.festivalCalendar.get(templeId)!.push(festival);
      });
    });
  }

  /**
   * Get temple-specific etiquette guidelines
   */
  getTempleEtiquette(templeId: string): string[] {
    const temple = this.dataStore.getTempleById(templeId);
    if (!temple) {
      return this.getGeneralEtiquette();
    }

    // Combine temple-specific etiquette with general guidelines
    const generalEtiquette = this.getGeneralEtiquette();
    const templeSpecificEtiquette = temple.cultural.etiquette || [];

    // Remove duplicates and combine
    const combinedEtiquette = [...new Set([...templeSpecificEtiquette, ...generalEtiquette])];
    
    return combinedEtiquette;
  }

  /**
   * Get general temple etiquette rules
   */
  private getGeneralEtiquette(): string[] {
    const generalRules: string[] = [];
    
    this.culturalData.etiquette.forEach(category => {
      generalRules.push(...category.rules);
    });

    return generalRules;
  }

  /**
   * Translate terms between Tamil and English with pronunciation
   */
  translateTerm(term: string, targetLanguage: 'tamil' | 'english'): { 
    translation: string; 
    pronunciation: string; 
    usage: string; 
    culturalNote?: string;
    found: boolean;
  } {
    const normalizedTerm = term.toLowerCase().trim();

    if (targetLanguage === 'english') {
      const result = this.tamilEnglishDictionary.get(normalizedTerm);
      if (result) {
        return {
          translation: result.english,
          pronunciation: result.pronunciation,
          usage: result.usage,
          culturalNote: result.culturalNote,
          found: true
        };
      }
    } else {
      const result = this.englishTamilDictionary.get(normalizedTerm);
      if (result) {
        return {
          translation: result.tamil,
          pronunciation: result.pronunciation,
          usage: result.usage,
          culturalNote: result.culturalNote,
          found: true
        };
      }
    }

    return {
      translation: '',
      pronunciation: '',
      usage: '',
      found: false
    };
  }

  /**
   * Get festival information for a temple with crowd level predictions
   */
  getFestivalInfo(templeId: string, dateRange?: { start: Date; end: Date }): CulturalContext['festivals'] {
    const templeFestivals = this.festivalCalendar.get(templeId) || [];
    
    if (!dateRange) {
      return templeFestivals;
    }

    // Filter festivals by date range (simplified - in real implementation would parse actual dates)
    return templeFestivals.filter(festival => {
      // For now, return all festivals as date parsing would require more complex logic
      // In a real implementation, this would parse the festival.dates string and compare with dateRange
      return true;
    });
  }

  /**
   * Get cultural explanation for concepts and practices
   */
  getCulturalExplanation(concept: string): {
    explanation: string;
    culturalContext: string;
    relatedTerms: string[];
    found: boolean;
  } {
    const normalizedConcept = concept.toLowerCase().trim();
    
    // Check if it's a known term in our dictionary
    const tamilTranslation = this.translateTerm(concept, 'tamil');
    const englishTranslation = this.translateTerm(concept, 'english');

    if (tamilTranslation.found) {
      return {
        explanation: tamilTranslation.usage,
        culturalContext: tamilTranslation.culturalNote || 'Traditional Hindu temple practice',
        relatedTerms: this.getRelatedTerms(concept),
        found: true
      };
    }

    if (englishTranslation.found) {
      return {
        explanation: englishTranslation.usage,
        culturalContext: englishTranslation.culturalNote || 'Traditional Hindu temple practice',
        relatedTerms: this.getRelatedTerms(concept),
        found: true
      };
    }

    // Provide explanations for common cultural concepts not in dictionary
    const culturalExplanations = this.getCommonCulturalExplanations();
    const explanation = culturalExplanations.get(normalizedConcept);

    if (explanation) {
      return {
        explanation: explanation.description,
        culturalContext: explanation.context,
        relatedTerms: explanation.relatedTerms,
        found: true
      };
    }

    return {
      explanation: '',
      culturalContext: '',
      relatedTerms: [],
      found: false
    };
  }

  /**
   * Get related terms for a given concept
   */
  private getRelatedTerms(concept: string): string[] {
    const relatedTermsMap = new Map([
      ['temple', ['gopuram', 'prakaram', 'sanctum', 'deity']],
      ['கோவில்', ['கோபுரம்', 'பிரகாரம்', 'கர்ப்பகிரகம்', 'தெய்வம்']],
      ['puja', ['aarti', 'abhishekam', 'archana', 'prasadam']],
      ['பூஜை', ['ஆரத்தி', 'அபிஷேகம்', 'அர்ச்சனை', 'பிரசாதம்']],
      ['festival', ['utsavam', 'brahmotsavam', 'procession']],
      ['உற்சவம்', ['பிரம்மோற்சவம்', 'ஊர்வலம்', 'திருவிழா']]
    ]);

    return relatedTermsMap.get(concept.toLowerCase()) || [];
  }

  /**
   * Get common cultural explanations not in the main dictionary
   */
  private getCommonCulturalExplanations(): Map<string, { description: string; context: string; relatedTerms: string[] }> {
    return new Map([
      ['namaste', {
        description: 'Traditional Indian greeting with palms pressed together',
        context: 'Shows respect and acknowledges the divine in others',
        relatedTerms: ['vanakkam', 'greeting', 'respect']
      }],
      ['vanakkam', {
        description: 'Tamil greeting meaning "I bow to you"',
        context: 'Traditional Tamil way of showing respect and humility',
        relatedTerms: ['namaste', 'greeting', 'tamil culture']
      }],
      ['circumambulation', {
        description: 'Walking clockwise around the temple or deity',
        context: 'Shows devotion and respect, following the path of the sun',
        relatedTerms: ['pradakshina', 'devotion', 'ritual']
      }],
      ['pradakshina', {
        description: 'Clockwise circumambulation around sacred objects or deities',
        context: 'Ancient Vedic practice symbolizing cosmic order and devotion',
        relatedTerms: ['circumambulation', 'devotion', 'ritual']
      }],
      ['tilaka', {
        description: 'Sacred marks applied to forehead using sandalwood, ash, or vermillion',
        context: 'Identifies devotional tradition and invokes divine protection',
        relatedTerms: ['vibhuti', 'kumkum', 'sacred marks']
      }],
      ['vibhuti', {
        description: 'Sacred ash applied to forehead, especially by Shiva devotees',
        context: 'Represents purity, destruction of ego, and divine blessing',
        relatedTerms: ['tilaka', 'sacred ash', 'shiva']
      }]
    ]);
  }

  /**
   * Get comprehensive cultural guidance for a temple visit
   */
  getCulturalGuidance(request: CulturalGuidanceRequest): CulturalGuidanceResponse {
    const response: CulturalGuidanceResponse = {};

    if (request.templeId) {
      response.etiquette = this.getTempleEtiquette(request.templeId);
      
      const festivals = this.getFestivalInfo(request.templeId);
      response.festivals = festivals.map(f => ({
        name: f.name,
        significance: f.significance,
        dates: f.dates,
        crowdLevel: f.crowdLevel
      }));
    }

    if (request.topic === 'terminology' || !request.topic) {
      // Provide common terminology
      response.terminology = this.culturalData.terms.slice(0, 10).map(term => ({
        term: term.english,
        pronunciation: term.pronunciation,
        meaning: term.tamil,
        usage: term.usage
      }));
    }

    return response;
  }

  /**
   * Predict crowd levels for festivals
   */
  predictCrowdLevel(templeId: string, festivalName: string): 'low' | 'medium' | 'high' | 'extreme' {
    const festivals = this.getFestivalInfo(templeId);
    const festival = festivals.find(f => f.name.toLowerCase().includes(festivalName.toLowerCase()));
    
    if (festival) {
      return festival.crowdLevel;
    }

    // Default prediction based on temple importance
    const temple = this.dataStore.getTempleById(templeId);
    if (temple && temple.significance.culturalImportance >= 9) {
      return 'high';
    }

    return 'medium';
  }

  /**
   * Get festival calendar for all temples
   */
  getFullFestivalCalendar(): Map<string, CulturalContext['festivals'][0][]> {
    return new Map(this.festivalCalendar);
  }

  /**
   * Search cultural terms by partial match
   */
  searchCulturalTerms(query: string, language?: 'tamil' | 'english'): Array<{
    tamil: string;
    english: string;
    pronunciation: string;
    usage: string;
    culturalNote?: string;
  }> {
    const normalizedQuery = query.toLowerCase().trim();
    const results: Array<{
      tamil: string;
      english: string;
      pronunciation: string;
      usage: string;
      culturalNote?: string;
    }> = [];

    this.culturalData.terms.forEach(term => {
      const matchesTamil = term.tamil.toLowerCase().includes(normalizedQuery);
      const matchesEnglish = term.english.toLowerCase().includes(normalizedQuery);
      const matchesPronunciation = term.pronunciation.toLowerCase().includes(normalizedQuery);

      if (matchesTamil || matchesEnglish || matchesPronunciation) {
        if (!language || 
            (language === 'tamil' && matchesTamil) || 
            (language === 'english' && (matchesEnglish || matchesPronunciation))) {
          results.push(term);
        }
      }
    });

    return results;
  }
}