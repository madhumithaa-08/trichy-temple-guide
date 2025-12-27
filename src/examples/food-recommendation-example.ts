import { FoodRecommendationEngine } from '../services/FoodRecommendationEngine';
import { LocalDataStore } from '../data/LocalDataStore';

/**
 * Example demonstrating the Food Recommendation Engine functionality
 */
export function demonstrateFoodRecommendations() {
  // Initialize data store and load temple data
  const dataStore = new LocalDataStore();
  const temples = dataStore.getAllTemples();
  
  // Create food recommendation engine
  const foodEngine = new FoodRecommendationEngine(temples);
  
  console.log('=== Trichy Temple Food Recommendation System ===\n');
  
  // Example 1: Get vegetarian restaurants near Srirangam Temple
  console.log('1. Vegetarian restaurants near Srirangam Temple:');
  const vegetarianRecommendations = foodEngine.getRecommendations({
    templeIds: ['srirangam'],
    dietaryRestrictions: ['vegetarian'],
    includeRestaurants: true,
    includePrasadam: false
  });
  
  vegetarianRecommendations.restaurants.forEach(restaurant => {
    console.log(`   - ${restaurant.name.english} (${restaurant.cuisine.type})`);
    console.log(`     Specialties: ${restaurant.cuisine.specialties.join(', ')}`);
    console.log(`     Price: ${restaurant.practical.priceRange}, Cost: ₹${restaurant.practical.averageMealCost}`);
    console.log('');
  });
  
  // Example 2: Get prasadam information for all temples
  console.log('2. Sacred Prasadam offerings:');
  const prasadamRecommendations = foodEngine.getRecommendations({
    includePrasadam: true,
    includeRestaurants: false
  });
  
  prasadamRecommendations.prasadam.forEach(prasadam => {
    console.log(`   - ${prasadam.name.english} (${prasadam.name.tamil})`);
    console.log(`     Temple: ${prasadam.templeId}`);
    console.log(`     Significance: ${prasadam.description.culturalSignificance}`);
    console.log(`     Availability: ${prasadam.availability.schedule}`);
    console.log('');
  });
  
  // Example 3: Get local favorites and hidden gems
  console.log('3. Local favorites and hidden gems:');
  const localFavorites = foodEngine.getLocalFavorites();
  
  localFavorites.forEach(restaurant => {
    console.log(`   - ${restaurant.name.english}`);
    console.log(`     Type: ${restaurant.cultural.localFavorite ? 'Local Favorite' : 'Hidden Gem'}`);
    console.log(`     Cultural significance: ${restaurant.cultural.culturalSignificance}`);
    console.log('');
  });
  
  // Example 4: Comprehensive recommendation with cultural notes
  console.log('4. Complete food experience near Rock Fort Temple:');
  const completeRecommendations = foodEngine.getRecommendations({
    templeIds: ['rockfort'],
    includeRestaurants: true,
    includePrasadam: true,
    localFavoritesOnly: false,
    maxDistance: 1000
  });
  
  console.log('   Restaurants:');
  completeRecommendations.restaurants.forEach(restaurant => {
    console.log(`     - ${restaurant.name.english}: ${restaurant.cuisine.specialties.join(', ')}`);
  });
  
  console.log('\n   Prasadam:');
  completeRecommendations.prasadam.forEach(prasadam => {
    console.log(`     - ${prasadam.name.english}: ${prasadam.description.spiritualMeaning}`);
  });
  
  console.log('\n   Cultural Notes:');
  completeRecommendations.culturalNotes.forEach(note => {
    console.log(`     • ${note}`);
  });
  
  // Example 5: Dietary restriction filtering
  console.log('\n5. Vegan-friendly options:');
  const veganRecommendations = foodEngine.getRecommendations({
    dietaryRestrictions: ['vegan'],
    includeRestaurants: true,
    includePrasadam: true
  });
  
  console.log(`   Found ${veganRecommendations.restaurants.length} vegan restaurants`);
  console.log(`   Found ${veganRecommendations.prasadam.length} vegan prasadam options`);
  console.log(`   Dietary compatibility: ${veganRecommendations.dietaryCompatibility.fullyCompatible ? 'Fully compatible' : 'Partially compatible'}`);
}

// Run the demonstration if this file is executed directly
if (require.main === module) {
  demonstrateFoodRecommendations();
}