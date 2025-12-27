import { Temple, TempleSearchCriteria } from '../models';
import { LocalDataStore } from '../data/LocalDataStore';

/**
 * Temple Repository - Manages temple data and search operations
 */
export class TempleRepository {
  private dataStore: LocalDataStore;
  private temples: Temple[];

  constructor(dataStore?: LocalDataStore) {
    this.dataStore = dataStore || new LocalDataStore();
    this.temples = [];
    this.loadData();
  }

  /**
   * Initialize repository by loading data
   */
  private loadData(): void {
    try {
      if (!this.dataStore.validateDataIntegrity()) {
        throw new Error('Data integrity validation failed');
      }
      this.temples = this.dataStore.loadTempleData();
    } catch (error) {
      console.error('Failed to load temple data:', error);
      this.temples = [];
    }
  }

  /**
   * Get all temples in the database
   */
  getAllTemples(): Temple[] {
    return [...this.temples];
  }

  /**
   * Get a specific temple by ID
   */
  getTempleById(id: string): Temple | null {
    const temple = this.temples.find(t => t.id === id);
    return temple ? { ...temple } : null;
  }

  /**
   * Search temples with multilingual support
   */
  searchTemples(query: string, language: 'english' | 'tamil' | 'both' = 'both'): Temple[] {
    if (!query.trim()) {
      return this.getAllTemples();
    }

    const searchQuery = query.toLowerCase().trim();
    
    return this.temples.filter(temple => {
      // For intelligent cross-language search, always check both languages
      // but prioritize the specified language preference
      const englishMatch = this.matchesEnglishSearch(temple, searchQuery);
      const tamilMatch = this.matchesTamilSearch(temple, searchQuery);
      
      if (language === 'english') {
        // Prefer English matches, but also include Tamil matches for cross-language support
        return englishMatch || tamilMatch;
      } else if (language === 'tamil') {
        // Prefer Tamil matches, but also include English matches for cross-language support
        return tamilMatch || englishMatch;
      } else {
        // 'both' - include any match
        return englishMatch || tamilMatch;
      }
    });
  }

  /**
   * Filter temples by category or significance
   */
  getTemplesByCategory(category: Temple['significance']['category']): Temple[] {
    return this.temples.filter(temple => temple.significance.category === category);
  }

  /**
   * Advanced search with multiple criteria
   */
  searchWithCriteria(criteria: TempleSearchCriteria): Temple[] {
    let results = this.getAllTemples();

    // Apply text search if query provided
    if (criteria.query) {
      results = this.searchTemples(criteria.query, criteria.language);
    }

    // Filter by category
    if (criteria.category) {
      results = results.filter(temple => temple.significance.category === criteria.category);
    }

    // Filter by accessibility
    if (criteria.accessibility) {
      results = results.filter(temple => 
        temple.visitingInfo.physicalRequirements.accessibility === criteria.accessibility
      );
    }

    // Filter by maximum steps
    if (criteria.maxSteps !== undefined) {
      results = results.filter(temple => 
        temple.visitingInfo.physicalRequirements.steps <= criteria.maxSteps!
      );
    }

    // Filter by maximum walking distance
    if (criteria.maxWalkingDistance !== undefined) {
      results = results.filter(temple => 
        temple.visitingInfo.physicalRequirements.walkingDistance <= criteria.maxWalkingDistance!
      );
    }

    return results;
  }

  /**
   * Fuzzy search for partial matches and misspellings
   */
  fuzzySearch(query: string, threshold: number = 0.6): Temple[] {
    if (!query.trim()) {
      return this.getAllTemples();
    }

    const searchQuery = query.toLowerCase().trim();
    const results: { temple: Temple; score: number }[] = [];

    for (const temple of this.temples) {
      const score = this.calculateFuzzyScore(temple, searchQuery);
      if (score >= threshold) {
        results.push({ temple, score });
      }
    }

    // Sort by relevance score (highest first)
    results.sort((a, b) => b.score - a.score);
    return results.map(result => result.temple);
  }

  /**
   * Get temples within a certain distance from Junction
   */
  getTemplesByDistance(maxDistance: number): Temple[] {
    return this.temples.filter(temple => 
      temple.location.distanceFromJunction <= maxDistance
    );
  }

  /**
   * Get temples by cultural importance level
   */
  getTemplesByCulturalImportance(minImportance: number): Temple[] {
    return this.temples.filter(temple => 
      temple.significance.culturalImportance >= minImportance
    );
  }

  /**
   * Check if temple matches English search terms
   */
  private matchesEnglishSearch(temple: Temple, query: string): boolean {
    const searchFields = [
      temple.name.english.toLowerCase(),
      temple.name.pronunciation.toLowerCase(),
      temple.significance.deity.toLowerCase(),
      temple.location.address.toLowerCase(),
      ...temple.significance.specialFeatures.map(f => f.toLowerCase()),
      ...temple.cultural.festivals.map(f => f.name.toLowerCase()),
      ...temple.practical.prasadam.map(p => p.item.toLowerCase())
    ];

    // Also include Tamil name for cross-language search capability
    const crossLanguageFields = [
      temple.name.tamil.toLowerCase()
    ];

    return searchFields.some(field => field.includes(query)) ||
           crossLanguageFields.some(field => field.includes(query));
  }

  /**
   * Check if temple matches Tamil search terms
   */
  private matchesTamilSearch(temple: Temple, query: string): boolean {
    const tamilFields = [
      temple.name.tamil.toLowerCase(),
      temple.name.pronunciation.toLowerCase()
    ];

    // Also check if the query might be an English term that corresponds to Tamil content
    // This enables cross-language search capability
    const crossLanguageFields = [
      temple.name.english.toLowerCase(),
      temple.significance.deity.toLowerCase()
    ];

    return tamilFields.some(field => field.includes(query)) ||
           crossLanguageFields.some(field => field.includes(query));
  }

  /**
   * Calculate fuzzy matching score for a temple
   */
  private calculateFuzzyScore(temple: Temple, query: string): number {
    const searchFields = [
      { text: temple.name.english.toLowerCase(), weight: 1.0 },
      { text: temple.name.tamil.toLowerCase(), weight: 1.0 },
      { text: temple.name.pronunciation.toLowerCase(), weight: 0.8 },
      { text: temple.significance.deity.toLowerCase(), weight: 0.7 },
      { text: temple.location.address.toLowerCase(), weight: 0.5 }
    ];

    let maxScore = 0;

    for (const field of searchFields) {
      const similarity = this.calculateStringSimilarity(field.text, query);
      const weightedScore = similarity * field.weight;
      maxScore = Math.max(maxScore, weightedScore);
    }

    return maxScore;
  }

  /**
   * Calculate string similarity using simple character matching
   */
  private calculateStringSimilarity(str1: string, str2: string): number {
    if (str1 === str2) return 1.0;
    if (str1.includes(str2) || str2.includes(str1)) return 0.8;

    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;

    if (longer.length === 0) return 1.0;

    const editDistance = this.calculateLevenshteinDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
  }

  /**
   * Calculate Levenshtein distance between two strings
   */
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
          matrix[j][i - 1] + 1,     // deletion
          matrix[j - 1][i] + 1,     // insertion
          matrix[j - 1][i - 1] + indicator // substitution
        );
      }
    }

    return matrix[str2.length][str1.length];
  }
}