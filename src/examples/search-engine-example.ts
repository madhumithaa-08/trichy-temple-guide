import { SearchEngine } from '../services/SearchEngine';
import { TempleRepository } from '../repositories/TempleRepository';
import { CulturalContextManager } from '../services/CulturalContextManager';
import { LocalDataStore } from '../data/LocalDataStore';

/**
 * Example demonstrating the SearchEngine functionality
 * This shows how to use the comprehensive search and fuzzy matching system
 */
export function demonstrateSearchEngine(): void {
  console.log('=== Trichy Temple Guide - Search Engine Demo ===\n');

  // Initialize components
  const dataStore = new LocalDataStore();
  const templeRepository = new TempleRepository(dataStore);
  const culturalContextManager = new CulturalContextManager(dataStore);
  const searchEngine = new SearchEngine(templeRepository, culturalContextManager);

  // 1. Basic temple search
  console.log('1. Basic Temple Search:');
  const basicResults = searchEngine.searchTemples('Srirangam');
  console.log(`Found ${basicResults.length} temples for "Srirangam"`);
  if (basicResults.length > 0) {
    console.log(`- ${basicResults[0].temple.name.english} (${basicResults[0].temple.name.tamil})`);
    console.log(`  Pronunciation: ${basicResults[0].temple.name.pronunciation}`);
    console.log(`  Relevance: ${basicResults[0].relevanceScore}`);
    console.log(`  Search Type: ${basicResults[0].searchType}`);
  }
  console.log();

  // 2. Multilingual search
  console.log('2. Multilingual Search (Tamil):');
  const tamilResults = searchEngine.searchTemples('கோவில்', { language: 'tamil' });
  console.log(`Found ${tamilResults.length} temples for "கோவில்" (temple in Tamil)`);
  if (tamilResults.length > 0) {
    console.log(`- ${tamilResults[0].temple.name.english} (${tamilResults[0].temple.name.tamil})`);
  }
  console.log();

  // 3. Fuzzy search for misspellings
  console.log('3. Fuzzy Search (handling misspellings):');
  const fuzzyResults = searchEngine.searchTemples('Srirang', { searchType: 'fuzzy' });
  console.log(`Found ${fuzzyResults.length} temples for misspelled "Srirang"`);
  if (fuzzyResults.length > 0) {
    console.log(`- ${fuzzyResults[0].temple.name.english} (relevance: ${fuzzyResults[0].relevanceScore.toFixed(2)})`);
  }
  console.log();

  // 4. Phonetic search
  console.log('4. Phonetic Search (alternative pronunciations):');
  const phoneticResults = searchEngine.searchTemples('sri rangam', { searchType: 'phonetic' });
  console.log(`Found ${phoneticResults.length} temples for phonetic "sri rangam"`);
  if (phoneticResults.length > 0) {
    console.log(`- ${phoneticResults[0].temple.name.english}`);
  }
  console.log();

  // 5. Cultural term search
  console.log('5. Cultural Term Search:');
  const culturalResults = searchEngine.searchCulturalTerms('temple');
  console.log(`Found ${culturalResults.length} cultural terms for "temple"`);
  if (culturalResults.length > 0) {
    const term = culturalResults[0].term;
    console.log(`- ${term.english} (${term.tamil})`);
    console.log(`  Pronunciation: ${term.pronunciation}`);
    console.log(`  Usage: ${term.usage}`);
  }
  console.log();

  // 6. Search suggestions
  console.log('6. Search Suggestions (for partial queries):');
  const suggestions = searchEngine.getSearchSuggestions('templ', 3);
  console.log(`Suggestions for "templ":`);
  suggestions.forEach((suggestion, index) => {
    console.log(`  ${index + 1}. ${suggestion.suggestion} (${suggestion.type}, confidence: ${suggestion.confidence.toFixed(2)})`);
  });
  console.log();

  // 7. Cultural explanation
  console.log('7. Cultural Explanation:');
  const explanation = searchEngine.getCulturalExplanation('darshan');
  if (explanation.found) {
    console.log(`Term: "darshan"`);
    console.log(`Explanation: ${explanation.explanation}`);
    console.log(`Cultural Context: ${explanation.culturalContext}`);
    console.log(`Related Terms: ${explanation.relatedTerms.join(', ')}`);
    console.log(`Usage Examples:`);
    explanation.examples.slice(0, 2).forEach((example, index) => {
      console.log(`  ${index + 1}. ${example}`);
    });
  } else {
    console.log('No explanation found for "darshan"');
  }
  console.log();

  // 8. Phonetic pronunciation
  console.log('8. Phonetic Pronunciation:');
  const pronunciation = searchEngine.getPhoneticPronunciation('prasadam');
  if (pronunciation.found) {
    console.log(`Term: "prasadam"`);
    console.log(`Pronunciation: ${pronunciation.pronunciation}`);
    if (pronunciation.alternativePronunciations.length > 0) {
      console.log(`Alternative pronunciations: ${pronunciation.alternativePronunciations.join(', ')}`);
    }
  } else {
    console.log('No pronunciation found for "prasadam"');
  }
  console.log();

  // 9. Advanced search with options
  console.log('9. Advanced Search with Options:');
  const advancedResults = searchEngine.searchTemples('ganesha', {
    language: 'both',
    searchType: 'all',
    maxResults: 2,
    includePhonetic: true
  });
  console.log(`Advanced search for "ganesha" (max 2 results):`);
  advancedResults.forEach((result, index) => {
    console.log(`  ${index + 1}. ${result.temple.name.english}`);
    console.log(`     Deity: ${result.temple.significance.deity}`);
    console.log(`     Matched fields: ${result.matchedFields.join(', ')}`);
    console.log(`     Search type: ${result.searchType}`);
  });

  console.log('\n=== Search Engine Demo Complete ===');
}

// Run the demo if this file is executed directly
if (require.main === module) {
  demonstrateSearchEngine();
}