import { 
  Restaurant, 
  Prasadam, 
  FoodRecommendationRequest, 
  FoodRecommendationResult 
} from '../models/FoodRecommendation';
import { Temple } from '../models/Temple';

/**
 * Food and Prasadam Recommendation Engine
 * Provides culturally authentic food recommendations and prasadam information
 */
export class FoodRecommendationEngine {
  private restaurants: Restaurant[] = [];
  private prasadamDatabase: Prasadam[] = [];
  private temples: Temple[] = [];

  constructor(temples: Temple[]) {
    this.temples = temples;
    this.initializeRestaurantData();
    this.initializePrasadamData();
  }

  /**
   * Get food recommendations based on user preferences and location
   */
  public getRecommendations(request: FoodRecommendationRequest): FoodRecommendationResult {
    const filteredRestaurants = this.filterRestaurants(request);
    const filteredPrasadam = this.filterPrasadam(request);
    
    const result: FoodRecommendationResult = {
      restaurants: this.rankRestaurants(filteredRestaurants, request),
      prasadam: this.rankPrasadam(filteredPrasadam, request),
      culturalNotes: this.generateCulturalNotes(filteredRestaurants, filteredPrasadam),
      dietaryCompatibility: this.assessDietaryCompatibility(
        [...filteredRestaurants, ...filteredPrasadam], 
        request.dietaryRestrictions || []
      )
    };

    return result;
  }

  /**
   * Get prasadam information for specific temples
   */
  public getPrasadamByTemple(templeId: string): Prasadam[] {
    return this.prasadamDatabase.filter(prasadam => prasadam.templeId === templeId);
  }

  /**
   * Get restaurants near specific temples
   */
  public getRestaurantsNearTemple(templeId: string, maxDistance: number = 1000): Restaurant[] {
    return this.restaurants.filter(restaurant => {
      const distance = restaurant.location.distanceFromTemple[templeId];
      return distance !== undefined && distance <= maxDistance;
    });
  }

  /**
   * Filter restaurants based on dietary restrictions while preserving cultural authenticity
   */
  public filterByDietaryRestrictions(
    restaurants: Restaurant[], 
    restrictions: string[]
  ): Restaurant[] {
    if (!restrictions || restrictions.length === 0) {
      return restaurants;
    }

    return restaurants.filter(restaurant => {
      return restrictions.every(restriction => {
        switch (restriction.toLowerCase()) {
          case 'vegetarian':
            return restaurant.dietary.vegetarian;
          case 'vegan':
            return restaurant.dietary.vegan;
          case 'jain':
            return restaurant.dietary.jain;
          case 'gluten-free':
            return restaurant.dietary.glutenFree;
          case 'dairy-free':
            return restaurant.dietary.dairyFree;
          default:
            return !restaurant.dietary.restrictions.includes(restriction);
        }
      });
    });
  }

  /**
   * Get local favorites and hidden gems
   */
  public getLocalFavorites(): Restaurant[] {
    return this.restaurants.filter(restaurant => 
      restaurant.cultural.localFavorite || restaurant.cultural.hiddenGem
    );
  }

  private filterRestaurants(request: FoodRecommendationRequest): Restaurant[] {
    let filtered = [...this.restaurants];

    // Filter by temple proximity
    if (request.templeIds && request.templeIds.length > 0) {
      filtered = filtered.filter(restaurant =>
        request.templeIds!.some(templeId => 
          restaurant.location.nearbyTemples.includes(templeId)
        )
      );
    }

    // Filter by distance
    if (request.maxDistance && request.location) {
      filtered = filtered.filter(restaurant => {
        const distance = this.calculateDistance(
          request.location!,
          restaurant.location.coordinates
        );
        return distance <= request.maxDistance!;
      });
    }

    // Filter by dietary restrictions
    if (request.dietaryRestrictions) {
      filtered = this.filterByDietaryRestrictions(filtered, request.dietaryRestrictions);
    }

    // Filter by price range
    if (request.priceRange && request.priceRange.length > 0) {
      filtered = filtered.filter(restaurant =>
        request.priceRange!.includes(restaurant.practical.priceRange)
      );
    }

    // Filter by cuisine type
    if (request.cuisinePreference && request.cuisinePreference.length > 0) {
      filtered = filtered.filter(restaurant =>
        request.cuisinePreference!.includes(restaurant.cuisine.type)
      );
    }

    // Filter by local favorites only
    if (request.localFavoritesOnly) {
      filtered = filtered.filter(restaurant =>
        restaurant.cultural.localFavorite || restaurant.cultural.hiddenGem
      );
    }

    // Filter by authenticity level
    if (request.authenticityLevel && request.authenticityLevel.length > 0) {
      filtered = filtered.filter(restaurant =>
        request.authenticityLevel!.includes(restaurant.cuisine.authenticityLevel)
      );
    }

    return filtered;
  }

  private filterPrasadam(request: FoodRecommendationRequest): Prasadam[] {
    if (!request.includePrasadam) {
      return [];
    }

    let filtered = [...this.prasadamDatabase];

    // Filter by temple
    if (request.templeIds && request.templeIds.length > 0) {
      filtered = filtered.filter(prasadam =>
        request.templeIds!.includes(prasadam.templeId)
      );
    }

    // Filter by dietary restrictions
    if (request.dietaryRestrictions) {
      filtered = filtered.filter(prasadam => {
        return request.dietaryRestrictions!.every(restriction => {
          switch (restriction.toLowerCase()) {
            case 'vegetarian':
              return prasadam.dietary.vegetarian;
            case 'vegan':
              return prasadam.dietary.vegan;
            case 'gluten-free':
              return prasadam.dietary.glutenFree;
            case 'dairy-free':
              return prasadam.dietary.dairyFree;
            default:
              return !prasadam.dietary.allergens.includes(restriction);
          }
        });
      });
    }

    return filtered;
  }

  private rankRestaurants(restaurants: Restaurant[], request: FoodRecommendationRequest): Restaurant[] {
    return restaurants.sort((a, b) => {
      let scoreA = 0;
      let scoreB = 0;

      // Prioritize local favorites and hidden gems
      if (a.cultural.localFavorite) scoreA += 3;
      if (a.cultural.hiddenGem) scoreA += 2;
      if (b.cultural.localFavorite) scoreB += 3;
      if (b.cultural.hiddenGem) scoreB += 2;

      // Prioritize authentic cuisine
      if (a.cuisine.authenticityLevel === 'authentic') scoreA += 2;
      if (b.cuisine.authenticityLevel === 'authentic') scoreB += 2;

      // Prioritize temple food and traditional cuisine
      if (a.cuisine.type === 'temple-food') scoreA += 3;
      if (a.cuisine.type === 'traditional') scoreA += 2;
      if (b.cuisine.type === 'temple-food') scoreB += 3;
      if (b.cuisine.type === 'traditional') scoreB += 2;

      // Prioritize proximity to temples if temple IDs provided
      if (request.templeIds && request.templeIds.length > 0) {
        const avgDistanceA = this.getAverageDistanceToTemples(a, request.templeIds);
        const avgDistanceB = this.getAverageDistanceToTemples(b, request.templeIds);
        
        if (avgDistanceA < avgDistanceB) scoreA += 1;
        if (avgDistanceB < avgDistanceA) scoreB += 1;
      }

      return scoreB - scoreA;
    });
  }

  private rankPrasadam(prasadam: Prasadam[], request: FoodRecommendationRequest): Prasadam[] {
    return prasadam.sort((a, b) => {
      let scoreA = 0;
      let scoreB = 0;

      // Prioritize by availability
      if (a.availability.quantity === 'abundant') scoreA += 2;
      if (a.availability.quantity === 'limited') scoreA += 1;
      if (b.availability.quantity === 'abundant') scoreB += 2;
      if (b.availability.quantity === 'limited') scoreB += 1;

      // Prioritize by cultural significance length (more detailed = higher priority)
      scoreA += Math.min(a.description.culturalSignificance.length / 100, 2);
      scoreB += Math.min(b.description.culturalSignificance.length / 100, 2);

      return scoreB - scoreA;
    });
  }

  private generateCulturalNotes(restaurants: Restaurant[], prasadam: Prasadam[]): string[] {
    const notes: string[] = [];

    // Add notes about temple food culture
    if (restaurants.some(r => r.cuisine.type === 'temple-food')) {
      notes.push("Temple food is prepared following strict purity guidelines and is considered spiritually blessed.");
    }

    // Add notes about prasadam significance
    if (prasadam.length > 0) {
      notes.push("Prasadam is food that has been offered to the deity and is considered sacred. It should be consumed with reverence.");
    }

    // Add notes about local dining customs
    if (restaurants.some(r => r.cultural.localFavorite)) {
      notes.push("Local favorites often serve traditional recipes passed down through generations and offer authentic Trichy flavors.");
    }

    // Add notes about vegetarian culture
    if (restaurants.every(r => r.dietary.vegetarian)) {
      notes.push("Trichy has a strong vegetarian culture, especially around temple areas. Most restaurants near temples serve only vegetarian food.");
    }

    return notes;
  }

  private assessDietaryCompatibility(
    items: (Restaurant | Prasadam)[], 
    restrictions: string[]
  ): FoodRecommendationResult['dietaryCompatibility'] {
    if (restrictions.length === 0) {
      return {
        fullyCompatible: true,
        partiallyCompatible: [],
        incompatible: []
      };
    }

    const compatible: string[] = [];
    const partiallyCompatible: string[] = [];
    const incompatible: string[] = [];

    items.forEach(item => {
      const itemName = this.getItemName(item);
      const meetsAllRestrictions = restrictions.every(restriction => {
        return this.checkDietaryRestriction(item, restriction);
      });

      if (meetsAllRestrictions) {
        compatible.push(itemName);
      } else {
        const metRestrictions = restrictions.filter(restriction => {
          return this.checkDietaryRestriction(item, restriction);
        });

        if (metRestrictions.length > 0) {
          partiallyCompatible.push(itemName);
        } else {
          incompatible.push(itemName);
        }
      }
    });

    return {
      fullyCompatible: compatible.length === items.length,
      partiallyCompatible,
      incompatible
    };
  }

  private getItemName(item: Restaurant | Prasadam): string {
    if ('cuisine' in item) {
      // It's a Restaurant
      return item.name.english;
    } else {
      // It's a Prasadam
      return item.name.english;
    }
  }

  private checkDietaryRestriction(item: Restaurant | Prasadam, restriction: string): boolean {
    switch (restriction.toLowerCase()) {
      case 'vegetarian':
        return item.dietary.vegetarian;
      case 'vegan':
        return item.dietary.vegan;
      case 'gluten-free':
        return item.dietary.glutenFree;
      case 'dairy-free':
        return item.dietary.dairyFree;
      default:
        if ('cuisine' in item) {
          // It's a Restaurant
          return !item.dietary.restrictions.includes(restriction);
        } else {
          // It's a Prasadam
          return !item.dietary.allergens.includes(restriction);
        }
    }
  }

  private calculateDistance(
    point1: { lat: number; lng: number },
    point2: { lat: number; lng: number }
  ): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = point1.lat * Math.PI / 180;
    const φ2 = point2.lat * Math.PI / 180;
    const Δφ = (point2.lat - point1.lat) * Math.PI / 180;
    const Δλ = (point2.lng - point1.lng) * Math.PI / 180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c;
  }

  private getAverageDistanceToTemples(restaurant: Restaurant, templeIds: string[]): number {
    const distances = templeIds
      .map(id => restaurant.location.distanceFromTemple[id])
      .filter(distance => distance !== undefined);
    
    return distances.length > 0 
      ? distances.reduce((sum, distance) => sum + distance, 0) / distances.length
      : Infinity;
  }

  private initializeRestaurantData(): void {
    // Sample restaurant data for Trichy temples
    this.restaurants = [
      {
        id: 'rest_001',
        name: {
          english: 'Srirangam Temple Canteen',
          tamil: 'ஸ்ரீரங்கம் கோவில் உணவகம்',
          pronunciation: 'Srirangam Kovil Unavagam'
        },
        location: {
          address: 'Inside Srirangam Temple Complex, Trichy',
          coordinates: { lat: 10.8505, lng: 78.6915 },
          nearbyTemples: ['srirangam'],
          distanceFromTemple: { 'srirangam': 50 }
        },
        cuisine: {
          type: 'temple-food',
          specialties: ['Temple Meals', 'Curd Rice', 'Sambar', 'Rasam'],
          authenticityLevel: 'authentic'
        },
        practical: {
          priceRange: 'budget',
          timings: { open: '06:00', close: '20:00', breaks: ['14:00-16:00'] },
          averageMealCost: 50,
          paymentMethods: ['cash']
        },
        cultural: {
          localFavorite: true,
          hiddenGem: false,
          culturalSignificance: 'Serves traditional temple meals prepared according to ancient recipes',
          recommendedBy: 'locals'
        },
        dietary: {
          vegetarian: true,
          vegan: false,
          jain: true,
          glutenFree: false,
          dairyFree: false,
          restrictions: []
        }
      },
      {
        id: 'rest_002',
        name: {
          english: 'Annapoorna Mess',
          tamil: 'அன்னபூர்ணா மெஸ்',
          pronunciation: 'Annapoorna Mess'
        },
        location: {
          address: 'Near Rock Fort Temple, Trichy',
          coordinates: { lat: 10.8155, lng: 78.6848 },
          nearbyTemples: ['rockfort'],
          distanceFromTemple: { 'rockfort': 200 }
        },
        cuisine: {
          type: 'traditional',
          specialties: ['Banana Leaf Meals', 'Mutton Curry', 'Fish Curry', 'Biryani'],
          authenticityLevel: 'authentic'
        },
        practical: {
          priceRange: 'budget',
          timings: { open: '11:00', close: '22:00' },
          averageMealCost: 80,
          paymentMethods: ['cash', 'upi']
        },
        cultural: {
          localFavorite: true,
          hiddenGem: true,
          culturalSignificance: 'Famous for traditional Trichy-style cooking since 1960s',
          recommendedBy: 'locals'
        },
        dietary: {
          vegetarian: false,
          vegan: false,
          jain: false,
          glutenFree: false,
          dairyFree: false,
          restrictions: []
        }
      },
      {
        id: 'rest_003',
        name: {
          english: 'Vasantha Bhavan',
          tamil: 'வசந்த பவன்',
          pronunciation: 'Vasantha Bhavan'
        },
        location: {
          address: 'Thillai Nagar, Trichy',
          coordinates: { lat: 10.8067, lng: 78.6889 },
          nearbyTemples: ['srirangam', 'rockfort'],
          distanceFromTemple: { 'srirangam': 800, 'rockfort': 600 }
        },
        cuisine: {
          type: 'vegetarian',
          specialties: ['Dosa', 'Idli', 'Vada', 'Filter Coffee', 'Sweets'],
          authenticityLevel: 'authentic'
        },
        practical: {
          priceRange: 'moderate',
          timings: { open: '06:00', close: '22:30' },
          averageMealCost: 120,
          paymentMethods: ['cash', 'card', 'upi']
        },
        cultural: {
          localFavorite: true,
          hiddenGem: false,
          culturalSignificance: 'Popular chain known for consistent South Indian breakfast',
          recommendedBy: 'both'
        },
        dietary: {
          vegetarian: true,
          vegan: true,
          jain: true,
          glutenFree: true,
          dairyFree: false,
          restrictions: []
        }
      }
    ];
  }

  private initializePrasadamData(): void {
    // Sample prasadam data for Trichy temples
    this.prasadamDatabase = [
      {
        id: 'prasadam_001',
        name: {
          english: 'Srirangam Puliyodarai',
          tamil: 'ஸ்ரீரங்கம் புளியோதரை',
          pronunciation: 'Srirangam Puliyodarai'
        },
        templeId: 'srirangam',
        description: {
          ingredients: ['Rice', 'Tamarind', 'Turmeric', 'Sesame Oil', 'Curry Leaves', 'Mustard Seeds'],
          preparation: 'Cooked rice mixed with tamarind paste and traditional spices',
          culturalSignificance: 'This tangy rice preparation is Lord Ranganatha\'s favorite offering',
          spiritualMeaning: 'Represents the balance of flavors in life and divine grace'
        },
        availability: {
          schedule: 'Daily after morning and evening poojas',
          specialOccasions: ['Vaikunta Ekadashi', 'Brahmotsavam'],
          festivals: ['Panguni Uthiram', 'Chithirai Festival'],
          quantity: 'abundant'
        },
        dietary: {
          vegetarian: true,
          vegan: true,
          glutenFree: true,
          dairyFree: true,
          allergens: ['sesame']
        },
        cultural: {
          deityAssociation: 'Lord Ranganatha',
          ritualContext: 'Offered during daily poojas and special occasions',
          historicalBackground: 'Recipe dates back to the Chola period',
          localTradition: 'Devotees often take this prasadam home for family members'
        }
      },
      {
        id: 'prasadam_002',
        name: {
          english: 'Rock Fort Temple Laddu',
          tamil: 'மலைக்கோட்டை லட்டு',
          pronunciation: 'Malaikottai Laddu'
        },
        templeId: 'rockfort',
        description: {
          ingredients: ['Gram Flour', 'Ghee', 'Sugar', 'Cardamom', 'Cashews', 'Raisins'],
          preparation: 'Roasted gram flour mixed with ghee and sugar, shaped into balls',
          culturalSignificance: 'Special offering to Lord Ganesha at the Rock Fort Temple',
          spiritualMeaning: 'Sweetness represents the joy of devotion and divine blessings'
        },
        availability: {
          schedule: 'Available after all poojas',
          specialOccasions: ['Vinayaka Chaturthi', 'Sankashti Chaturthi'],
          festivals: ['Ganesha Festival'],
          quantity: 'limited'
        },
        dietary: {
          vegetarian: true,
          vegan: false,
          glutenFree: true,
          dairyFree: false,
          allergens: ['dairy', 'nuts']
        },
        cultural: {
          deityAssociation: 'Lord Ganesha',
          ritualContext: 'Distributed after Ganesha pooja',
          historicalBackground: 'Traditional recipe maintained by temple priests',
          localTradition: 'Considered especially auspicious for new beginnings'
        }
      },
      {
        id: 'prasadam_003',
        name: {
          english: 'Jambukeswarar Temple Panchamirtham',
          tamil: 'ஜம்புகேஸ்வரர் பஞ்சாமிர்தம்',
          pronunciation: 'Jambukeswarar Panchamirtham'
        },
        templeId: 'thiruvanaikaval',
        description: {
          ingredients: ['Banana', 'Jaggery', 'Ghee', 'Honey', 'Milk'],
          preparation: 'Five sacred ingredients mixed together to create divine nectar',
          culturalSignificance: 'Represents the five elements and divine essence',
          spiritualMeaning: 'Purifies the body and soul, brings divine grace'
        },
        availability: {
          schedule: 'During special poojas only',
          specialOccasions: ['Maha Shivaratri', 'Pradosham'],
          festivals: ['Arudra Darshan'],
          quantity: 'on-request'
        },
        dietary: {
          vegetarian: true,
          vegan: false,
          glutenFree: true,
          dairyFree: false,
          allergens: ['dairy']
        },
        cultural: {
          deityAssociation: 'Lord Shiva',
          ritualContext: 'Offered during abhishekam ceremonies',
          historicalBackground: 'Ancient Vedic preparation mentioned in scriptures',
          localTradition: 'Believed to have healing properties'
        }
      }
    ];
  }
}