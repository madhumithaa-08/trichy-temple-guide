import { Temple, CulturalContext } from '../models';
import { TempleRepository } from '../repositories/TempleRepository';
import { CulturalContextManager } from './CulturalContextManager';

/**
 * Search result interface for temple searches
 */
export interface TempleSearchResult {
  temple: Temple;
  relevanceScore: number;
  matchedFields: string[];
  searchType: 'exact' | 'fuzzy' | 'phonetic';
}

/**
 * Cultural term search result interface
 */
export interface CulturalTermSearchResult {
  term: {
    tamil: string;
    english: string;
    pronunciation: string;
    usage: string;
    culturalNote?: string;
  };
  relevanceScore: number;
  matchType: 'exact' | 'partial' | 'phonetic';
}

/**
 * Search suggestion interface for fuzzy matching
 */
export interface SearchSuggestion {
  suggestion: string;
  type: 'temple' | 'cultural_term' | 'deity' | 'location';
  confidence: number;
}

/**
 * Comprehensive search options
 */
export interface SearchOptions {
  language?: 'english' | 'tamil' | 'both';
  searchType?: 'exact' | 'fuzzy' | 'phonetic' | 'all';
  fuzzyThreshold?: number;
  maxResults?: number;
  includePhonetic?: boolean;
  includeCulturalTerms?: boolean;
}

/**
 * SearchEngine - Comprehensive multilingual search with fuzzy matching and cultural term explanation
 * Implements Requirements 5.1, 5.2, 5.3, 5.4, 5.5
 */
export class SearchEngine {
  private templeRepository: TempleRepository;
  private culturalContextManager: CulturalContextManager;
  private phoneticMappings: Map<string, string[]>;
  private commonMisspellings: Map<string, string>;

  constructor(templeRepository: TempleRepository, culturalContextManager: CulturalContextManager) {
    this.templeRepository = templeRepository;
    this.culturalContextManager = culturalContextManager;
    this.phoneticMappings = new Map();
    this.commonMisspellings = new Map();
    this.initializePhoneticMappings();
    this.initializeCommonMisspellings();
  }

  /**
   * Initialize phonetic pronunciation mappings for Tamil terms
   */
  private initializePhoneticMappings(): void {
    // Common Tamil phonetic variations and pronunciations
    const phoneticMaps = [
      // Temple names and common variations
      { original: 'srirangam', variations: ['sri rangam', 'shrirangam', 'shri rangam', 'thiruvarangam'] },
      { original: 'rockfort', variations: ['rock fort', 'malaikottai', 'malaikkottai'] },
      { original: 'jambukeswarar', variations: ['jambukeswara', 'jambukeshwar', 'thiruvanaikaval'] },
      { original: 'samayapuram', variations: ['samayapuram mariamman', 'samayapuram mari'] },
      { original: 'ucchi pillayar', variations: ['uchi pillayar', 'ucchi pillaiyar', 'rockfort ganesh'] },
      
      // Deity names
      { original: 'ranganatha', variations: ['ranganathar', 'ranga', 'vishnu'] },
      { original: 'shiva', variations: ['siva', 'mahadeva', 'easwara', 'ishwara'] },
      { original: 'mariamman', variations: ['mari amman', 'mariamma', 'amman'] },
      { original: 'ganesha', variations: ['ganesh', 'ganapathi', 'pillayar', 'vinayaka'] },
      
      // Cultural terms
      { original: 'gopuram', variations: ['gopura', 'tower', 'rajagopuram'] },
      { original: 'prakaram', variations: ['prakara', 'corridor', 'circumambulation path'] },
      { original: 'sanctum', variations: ['sanctum sanctorum', 'garbhagriha', 'karbagraha'] },
      { original: 'prasadam', variations: ['prasada', 'blessed food', 'offering'] },
      { original: 'darshan', variations: ['dharshan', 'viewing', 'divine sight'] },
      { original: 'aarti', variations: ['arti', 'lamp ceremony', 'light offering'] },
      { original: 'abhishekam', variations: ['abhisheka', 'sacred bath', 'ritual bathing'] },
      { original: 'archana', variations: ['archane', 'prayer service', 'name chanting'] },
      { original: 'utsavam', variations: ['utsava', 'festival', 'celebration'] },
      { original: 'vahana', variations: ['vahan', 'vehicle', 'mount'] }
    ];

    phoneticMaps.forEach(mapping => {
      this.phoneticMappings.set(mapping.original.toLowerCase(), 
        mapping.variations.map(v => v.toLowerCase()));
      
      // Also map variations back to original
      mapping.variations.forEach(variation => {
        const existing = this.phoneticMappings.get(variation.toLowerCase()) || [];
        existing.push(mapping.original.toLowerCase());
        this.phoneticMappings.set(variation.toLowerCase(), existing);
      });
    });
  }

  /**
   * Initialize common misspellings and corrections
   */
  private initializeCommonMisspellings(): void {
    const misspellings = new Map([
      // Temple names
      ['srirangam', ['srirangam', 'sri rangam', 'shrirangam', 'srirangham']],
      ['rockfort', ['rock fort', 'rockford', 'rock-fort', 'malaikottai']],
      ['jambukeswarar', ['jambukeswara', 'jambukeshwar', 'jambukeswaran']],
      ['samayapuram', ['samayapuram', 'samayapram', 'samayapuran']],
      
      // Common terms
      ['temple', ['temple', 'templ', 'tempil', 'kovil', 'koil']],
      ['darshan', ['darshan', 'dharshan', 'darsan', 'dharsan']],
      ['prasadam', ['prasadam', 'prasada', 'prasadham', 'prasad']],
      ['festival', ['festival', 'festivel', 'festivl', 'utsavam']],
      ['deity', ['deity', 'diety', 'god', 'goddess', 'deivam']],
      ['prayer', ['prayer', 'pryer', 'prayar', 'puja']],
      ['ritual', ['ritual', 'rituel', 'ceremony', 'vidhi']],
      ['offering', ['offering', 'offring', 'prasadam', 'naivedyam']]
    ]);

    misspellings.forEach((corrections, correct) => {
      corrections.forEach(misspelling => {
        this.commonMisspellings.set(misspelling.toLowerCase(), correct);
      });
    });
  }

  /**
   * Comprehensive search with multilingual support and fuzzy matching
   * Implements Requirements 5.1, 5.2, 5.3, 5.4
   */
  searchTemples(query: string, options: SearchOptions = {}): TempleSearchResult[] {
    if (!query.trim()) {
      return this.templeRepository.getAllTemples().map(temple => ({
        temple,
        relevanceScore: 0.5,
        matchedFields: [],
        searchType: 'exact' as const
      }));
    }

    const {
      language = 'both',
      searchType = 'all',
      fuzzyThreshold = 0.6,
      maxResults = 50,
      includePhonetic = true
    } = options;

    const results: TempleSearchResult[] = [];
    const processedQuery = this.preprocessQuery(query);

    // 1. Exact search
    if (searchType === 'exact' || searchType === 'all') {
      const exactResults = this.performExactSearch(processedQuery, language);
      results.push(...exactResults);
    }

    // 2. Phonetic search
    if ((searchType === 'phonetic' || searchType === 'all') && includePhonetic) {
      const phoneticResults = this.performPhoneticSearch(processedQuery, language);
      results.push(...phoneticResults);
    }

    // 3. Fuzzy search
    if (searchType === 'fuzzy' || searchType === 'all') {
      const fuzzyResults = this.performFuzzySearch(processedQuery, language, fuzzyThreshold);
      results.push(...fuzzyResults);
    }

    // Remove duplicates and sort by relevance
    const uniqueResults = this.deduplicateResults(results);
    uniqueResults.sort((a, b) => b.relevanceScore - a.relevanceScore);

    return uniqueResults.slice(0, maxResults);
  }

  /**
   * Search cultural terms with explanations
   * Implements Requirement 5.5
   */
  searchCulturalTerms(query: string, options: SearchOptions = {}): CulturalTermSearchResult[] {
    if (!query.trim()) {
      return [];
    }

    const {
      language = 'both',
      fuzzyThreshold = 0.7,
      maxResults = 20
    } = options;

    const results: CulturalTermSearchResult[] = [];
    const processedQuery = this.preprocessQuery(query);

    // Search using CulturalContextManager
    const culturalTerms = this.culturalContextManager.searchCulturalTerms(processedQuery, 
      language === 'both' ? undefined : language);

    culturalTerms.forEach(term => {
      const relevanceScore = this.calculateCulturalTermRelevance(term, processedQuery);
      if (relevanceScore >= fuzzyThreshold) {
        results.push({
          term,
          relevanceScore,
          matchType: this.determineCulturalMatchType(term, processedQuery)
        });
      }
    });

    // Sort by relevance and limit results
    results.sort((a, b) => b.relevanceScore - a.relevanceScore);
    return results.slice(0, maxResults);
  }

  /**
   * Get search suggestions for partial or misspelled queries
   * Implements Requirement 5.4
   */
  getSearchSuggestions(query: string, maxSuggestions: number = 5): SearchSuggestion[] {
    if (!query.trim()) {
      return [];
    }

    const suggestions: SearchSuggestion[] = [];
    const processedQuery = this.preprocessQuery(query);

    // 1. Check for common misspellings
    const correctedQuery = this.commonMisspellings.get(processedQuery);
    if (correctedQuery && correctedQuery !== processedQuery) {
      suggestions.push({
        suggestion: correctedQuery,
        type: 'temple',
        confidence: 0.9
      });
    }

    // 2. Phonetic suggestions
    const phoneticVariations = this.phoneticMappings.get(processedQuery) || [];
    phoneticVariations.forEach(variation => {
      if (variation !== processedQuery) {
        suggestions.push({
          suggestion: variation,
          type: 'temple',
          confidence: 0.8
        });
      }
    });

    // 3. Partial matches from temple names
    const temples = this.templeRepository.getAllTemples();
    temples.forEach(temple => {
      const similarity = this.calculateStringSimilarity(
        temple.name.english.toLowerCase(), processedQuery);
      if (similarity > 0.5 && similarity < 0.9) {
        suggestions.push({
          suggestion: temple.name.english,
          type: 'temple',
          confidence: similarity
        });
      }

      // Check Tamil names too
      const tamilSimilarity = this.calculateStringSimilarity(
        temple.name.tamil.toLowerCase(), processedQuery);
      if (tamilSimilarity > 0.5 && tamilSimilarity < 0.9) {
        suggestions.push({
          suggestion: temple.name.tamil,
          type: 'temple',
          confidence: tamilSimilarity
        });
      }

      // Check deity names
      const deitySimilarity = this.calculateStringSimilarity(
        temple.significance.deity.toLowerCase(), processedQuery);
      if (deitySimilarity > 0.5 && deitySimilarity < 0.9) {
        suggestions.push({
          suggestion: temple.significance.deity,
          type: 'deity',
          confidence: deitySimilarity
        });
      }
    });

    // 4. Cultural term suggestions
    const culturalTerms = this.culturalContextManager.searchCulturalTerms(processedQuery);
    culturalTerms.forEach(term => {
      const englishSimilarity = this.calculateStringSimilarity(
        term.english.toLowerCase(), processedQuery);
      const tamilSimilarity = this.calculateStringSimilarity(
        term.tamil.toLowerCase(), processedQuery);
      
      if (englishSimilarity > 0.5 && englishSimilarity < 0.9) {
        suggestions.push({
          suggestion: term.english,
          type: 'cultural_term',
          confidence: englishSimilarity
        });
      }
      
      if (tamilSimilarity > 0.5 && tamilSimilarity < 0.9) {
        suggestions.push({
          suggestion: term.tamil,
          type: 'cultural_term',
          confidence: tamilSimilarity
        });
      }
    });

    // Remove duplicates and sort by confidence
    const uniqueSuggestions = suggestions.filter((suggestion, index, self) =>
      index === self.findIndex(s => s.suggestion === suggestion.suggestion)
    );

    uniqueSuggestions.sort((a, b) => b.confidence - a.confidence);
    return uniqueSuggestions.slice(0, maxSuggestions);
  }

  /**
   * Get cultural explanation for a term with usage examples
   * Implements Requirement 5.5
   */
  getCulturalExplanation(term: string): {
    explanation: string;
    pronunciation?: string;
    usage: string;
    culturalContext: string;
    relatedTerms: string[];
    examples: string[];
    found: boolean;
  } {
    // First try direct translation
    const tamilTranslation = this.culturalContextManager.translateTerm(term, 'tamil');
    const englishTranslation = this.culturalContextManager.translateTerm(term, 'english');

    if (tamilTranslation.found) {
      return {
        explanation: `"${term}" translates to "${tamilTranslation.translation}" in Tamil`,
        pronunciation: tamilTranslation.pronunciation,
        usage: tamilTranslation.usage,
        culturalContext: tamilTranslation.culturalNote || 'Traditional Hindu temple practice',
        relatedTerms: this.getRelatedTerms(term),
        examples: this.getUsageExamples(term),
        found: true
      };
    }

    if (englishTranslation.found) {
      return {
        explanation: `"${term}" is "${englishTranslation.translation}" in Tamil`,
        pronunciation: englishTranslation.pronunciation,
        usage: englishTranslation.usage,
        culturalContext: englishTranslation.culturalNote || 'Traditional Hindu temple practice',
        relatedTerms: this.getRelatedTerms(term),
        examples: this.getUsageExamples(term),
        found: true
      };
    }

    // Try cultural explanation
    const culturalExplanation = this.culturalContextManager.getCulturalExplanation(term);
    if (culturalExplanation.found) {
      return {
        explanation: culturalExplanation.explanation,
        usage: culturalExplanation.explanation,
        culturalContext: culturalExplanation.culturalContext,
        relatedTerms: culturalExplanation.relatedTerms,
        examples: this.getUsageExamples(term),
        found: true
      };
    }

    return {
      explanation: '',
      usage: '',
      culturalContext: '',
      relatedTerms: [],
      examples: [],
      found: false
    };
  }

  /**
   * Get phonetic pronunciation for Tamil terms
   * Implements Requirements 5.2, 5.3
   */
  getPhoneticPronunciation(term: string): {
    pronunciation: string;
    alternativePronunciations: string[];
    found: boolean;
  } {
    const translation = this.culturalContextManager.translateTerm(term, 'english');
    if (translation.found) {
      return {
        pronunciation: translation.pronunciation,
        alternativePronunciations: this.phoneticMappings.get(term.toLowerCase()) || [],
        found: true
      };
    }

    const reverseTranslation = this.culturalContextManager.translateTerm(term, 'tamil');
    if (reverseTranslation.found) {
      return {
        pronunciation: reverseTranslation.pronunciation,
        alternativePronunciations: this.phoneticMappings.get(term.toLowerCase()) || [],
        found: true
      };
    }

    return {
      pronunciation: '',
      alternativePronunciations: [],
      found: false
    };
  }

  // Private helper methods

  private preprocessQuery(query: string): string {
    return query.toLowerCase().trim().replace(/[^\w\s]/g, '');
  }

  private performExactSearch(query: string, language: 'english' | 'tamil' | 'both'): TempleSearchResult[] {
    const temples = this.templeRepository.searchTemples(query, language);
    return temples.map(temple => ({
      temple,
      relevanceScore: 1.0,
      matchedFields: this.getMatchedFields(temple, query),
      searchType: 'exact' as const
    }));
  }

  private performPhoneticSearch(query: string, language: 'english' | 'tamil' | 'both'): TempleSearchResult[] {
    const results: TempleSearchResult[] = [];
    const phoneticVariations = this.phoneticMappings.get(query) || [];
    
    phoneticVariations.forEach(variation => {
      const temples = this.templeRepository.searchTemples(variation, language);
      temples.forEach(temple => {
        results.push({
          temple,
          relevanceScore: 0.8,
          matchedFields: this.getMatchedFields(temple, variation),
          searchType: 'phonetic' as const
        });
      });
    });

    return results;
  }

  private performFuzzySearch(query: string, language: 'english' | 'tamil' | 'both', threshold: number): TempleSearchResult[] {
    const temples = this.templeRepository.fuzzySearch(query, threshold);
    return temples.map(temple => ({
      temple,
      relevanceScore: this.calculateTempleRelevance(temple, query),
      matchedFields: this.getMatchedFields(temple, query),
      searchType: 'fuzzy' as const
    }));
  }

  private calculateTempleRelevance(temple: Temple, query: string): number {
    const searchFields = [
      { text: temple.name.english.toLowerCase(), weight: 1.0 },
      { text: temple.name.tamil.toLowerCase(), weight: 1.0 },
      { text: temple.name.pronunciation.toLowerCase(), weight: 0.9 },
      { text: temple.significance.deity.toLowerCase(), weight: 0.8 },
      { text: temple.location.address.toLowerCase(), weight: 0.6 }
    ];

    let maxScore = 0;
    searchFields.forEach(field => {
      const similarity = this.calculateStringSimilarity(field.text, query);
      const weightedScore = similarity * field.weight;
      maxScore = Math.max(maxScore, weightedScore);
    });

    return maxScore;
  }

  private calculateCulturalTermRelevance(term: any, query: string): number {
    const englishSimilarity = this.calculateStringSimilarity(term.english.toLowerCase(), query);
    const tamilSimilarity = this.calculateStringSimilarity(term.tamil.toLowerCase(), query);
    const pronunciationSimilarity = this.calculateStringSimilarity(term.pronunciation.toLowerCase(), query);

    return Math.max(englishSimilarity, tamilSimilarity, pronunciationSimilarity);
  }

  private determineCulturalMatchType(term: any, query: string): 'exact' | 'partial' | 'phonetic' {
    if (term.english.toLowerCase() === query || term.tamil.toLowerCase() === query) {
      return 'exact';
    }
    if (term.pronunciation.toLowerCase().includes(query) || query.includes(term.pronunciation.toLowerCase())) {
      return 'phonetic';
    }
    return 'partial';
  }

  private calculateStringSimilarity(str1: string, str2: string): number {
    if (str1 === str2) return 1.0;
    if (str1.includes(str2) || str2.includes(str1)) return 0.8;

    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;

    if (longer.length === 0) return 1.0;

    const editDistance = this.calculateLevenshteinDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
  }

  private calculateLevenshteinDistance(str1: string, str2: string): number {
    const matrix = Array(str2.length + 1).fill(null).map(() => 
      Array(str1.length + 1).fill(null)
    );

    for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;

    for (let j = 1; j <= str2.length; j++) {
      for (let i = 1; i <= str1.length; i++) {
        const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1,
          matrix[j - 1][i] + 1,
          matrix[j - 1][i - 1] + indicator
        );
      }
    }

    return matrix[str2.length][str1.length];
  }

  private getMatchedFields(temple: Temple, query: string): string[] {
    const matchedFields: string[] = [];
    const lowerQuery = query.toLowerCase();

    if (temple.name.english.toLowerCase().includes(lowerQuery)) {
      matchedFields.push('name.english');
    }
    if (temple.name.tamil.toLowerCase().includes(lowerQuery)) {
      matchedFields.push('name.tamil');
    }
    if (temple.name.pronunciation.toLowerCase().includes(lowerQuery)) {
      matchedFields.push('name.pronunciation');
    }
    if (temple.significance.deity.toLowerCase().includes(lowerQuery)) {
      matchedFields.push('significance.deity');
    }
    if (temple.location.address.toLowerCase().includes(lowerQuery)) {
      matchedFields.push('location.address');
    }

    return matchedFields;
  }

  private deduplicateResults(results: TempleSearchResult[]): TempleSearchResult[] {
    const seen = new Set<string>();
    return results.filter(result => {
      if (seen.has(result.temple.id)) {
        return false;
      }
      seen.add(result.temple.id);
      return true;
    });
  }

  private getRelatedTerms(term: string): string[] {
    const relatedTermsMap = new Map([
      ['temple', ['gopuram', 'prakaram', 'sanctum', 'deity', 'kovil']],
      ['கோவில்', ['கோபுரம்', 'பிரகாரம்', 'கர்ப்பகிரகம்', 'தெய்வம்']],
      ['puja', ['aarti', 'abhishekam', 'archana', 'prasadam', 'worship']],
      ['பூஜை', ['ஆரத்தி', 'அபிஷேகம்', 'அர்ச்சனை', 'பிரசாதம்']],
      ['festival', ['utsavam', 'brahmotsavam', 'procession', 'celebration']],
      ['உற்சவம்', ['பிரம்மோற்சவம்', 'ஊர்வலம்', 'திருவிழா']],
      ['deity', ['god', 'goddess', 'divine', 'sacred', 'deivam']],
      ['darshan', ['viewing', 'divine sight', 'blessing', 'sacred viewing']],
      ['prasadam', ['blessed food', 'offering', 'sacred food', 'divine gift']],
      ['gopuram', ['tower', 'temple tower', 'entrance tower', 'rajagopuram']],
      ['sanctum', ['garbhagriha', 'inner shrine', 'holy of holies', 'karbagraha']]
    ]);

    return relatedTermsMap.get(term.toLowerCase()) || [];
  }

  private getUsageExamples(term: string): string[] {
    const examplesMap = new Map([
      ['temple', [
        'We visited the ancient temple at Srirangam',
        'The temple opens at 6 AM for morning prayers',
        'This temple is famous for its beautiful gopuram'
      ]],
      ['puja', [
        'The evening puja begins at 6 PM',
        'Devotees participate in the daily puja ceremony',
        'Special puja is performed during festivals'
      ]],
      ['darshan', [
        'We had a wonderful darshan of the deity',
        'The temple offers darshan from morning till evening',
        'Special darshan is available during festivals'
      ]],
      ['prasadam', [
        'The temple distributes prasadam after each puja',
        'We received sweet prasadam from the priest',
        'The prasadam here is famous throughout the region'
      ]],
      ['festival', [
        'The annual festival attracts thousands of devotees',
        'During the festival, the temple stays open all night',
        'The festival procession is a spectacular sight'
      ]],
      ['gopuram', [
        'The temple gopuram is visible from far away',
        'The gopuram is decorated with intricate sculptures',
        'This gopuram is one of the tallest in South India'
      ]],
      ['sanctum', [
        'Only priests are allowed inside the sanctum',
        'The deity resides in the inner sanctum',
        'The sanctum is the most sacred part of the temple'
      ]]
    ]);

    return examplesMap.get(term.toLowerCase()) || [
      `The term "${term}" is commonly used in temple contexts`,
      `You might hear "${term}" during your temple visit`,
      `"${term}" is an important concept in Hindu temple traditions`
    ];
  }
}