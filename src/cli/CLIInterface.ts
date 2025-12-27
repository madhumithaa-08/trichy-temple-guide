import * as readline from 'readline';
import * as fs from 'fs';
import * as path from 'path';
import { Temple, UserPreferences, ImageProcessingRequest, RouteConstraints } from '../models';
import { RecommendationEngine } from '../services/RecommendationEngine';
import { SearchEngine, TempleSearchResult, CulturalTermSearchResult } from '../services/SearchEngine';
import { CulturalContextManager } from '../services/CulturalContextManager';
import { VisualRecognitionEngine } from '../services/VisualRecognitionEngine';
import { TempleRepository } from '../repositories/TempleRepository';
import { LocalDataStore } from '../data/LocalDataStore';

/**
 * CLI Command interface for command routing
 */
interface CLICommand {
  name: string;
  description: string;
  handler: (args: string[]) => Promise<void> | void;
}

/**
 * Application services interface for dependency injection
 */
interface ApplicationServices {
  dataStore: LocalDataStore;
  templeRepository: TempleRepository;
  recommendationEngine: RecommendationEngine;
  searchEngine: SearchEngine;
  culturalContextManager: CulturalContextManager;
  visualRecognitionEngine: VisualRecognitionEngine;
}

/**
 * CLI Interface - Handles user interaction and command processing
 * Implements comprehensive temple guide functionality through command-line interface
 */
export class CLIInterface {
  private rl: readline.Interface;
  private services: ApplicationServices;
  private commands: Map<string, CLICommand>;
  private currentUserPreferences?: UserPreferences;
  private isRunning: boolean = false;

  constructor(services?: ApplicationServices) {
    // Only create readline interface if not in test environment
    if (process.env.NODE_ENV !== 'test') {
      this.rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
        prompt: 'temple-guide> '
      });
      
      // Set up readline event handlers
      this.setupReadlineHandlers();
    } else {
      // Create a mock readline interface for tests
      this.rl = {
        close: () => {},
        prompt: () => {},
        question: (question: string, callback: (answer: string) => void) => {
          callback('');
        }
      } as any;
    }

    // Use provided services or create default ones
    if (services) {
      this.services = services;
    } else {
      // Fallback to creating services (for standalone usage)
      const dataStore = new LocalDataStore();
      const templeRepository = new TempleRepository();
      const culturalContextManager = new CulturalContextManager(dataStore);
      
      this.services = {
        dataStore,
        templeRepository,
        recommendationEngine: new RecommendationEngine(templeRepository),
        searchEngine: new SearchEngine(templeRepository, culturalContextManager),
        culturalContextManager,
        visualRecognitionEngine: new VisualRecognitionEngine()
      };
    }

    // Initialize commands
    this.commands = new Map();
    this.initializeCommands();
  }

  /**
   * Initialize available CLI commands
   */
  private initializeCommands(): void {
    const commands: CLICommand[] = [
      {
        name: 'help',
        description: 'Show available commands and usage information',
        handler: () => this.showHelp()
      },
      {
        name: 'search',
        description: 'Search for temples by name, deity, or location (usage: search <query>)',
        handler: (args) => this.handleSearch(args)
      },
      {
        name: 'recommend',
        description: 'Get personalized temple recommendations (usage: recommend)',
        handler: () => this.handleRecommendations()
      },
      {
        name: 'temple',
        description: 'Get detailed information about a specific temple (usage: temple <temple-id>)',
        handler: (args) => this.handleTempleInfo(args)
      },
      {
        name: 'cultural',
        description: 'Get cultural explanation for a term (usage: cultural <term>)',
        handler: (args) => this.handleCulturalExplanation(args)
      },
      {
        name: 'image',
        description: 'Analyze temple image for cultural information (usage: image <path>)',
        handler: (args) => this.handleImageAnalysis(args)
      },
      {
        name: 'preferences',
        description: 'Set your preferences for recommendations (usage: preferences)',
        handler: () => this.handleSetPreferences()
      },
      {
        name: 'route',
        description: 'Plan optimal temple visiting route (usage: route)',
        handler: () => this.handleRoutePlanning()
      },
      {
        name: 'list',
        description: 'List all available temples (usage: list [category])',
        handler: (args) => this.handleListTemples(args)
      },
      {
        name: 'festival',
        description: 'Get festival information for temples (usage: festival [temple-id])',
        handler: (args) => this.handleFestivalInfo(args)
      },
      {
        name: 'exit',
        description: 'Exit the temple guide application',
        handler: () => this.handleExit()
      }
    ];

    commands.forEach(cmd => {
      this.commands.set(cmd.name, cmd);
    });
  }

  /**
   * Set up readline event handlers
   */
  private setupReadlineHandlers(): void {
    this.rl.on('line', (input) => {
      this.processCommand(input.trim());
    });

    this.rl.on('close', () => {
      this.handleExit();
    });

    // Handle Ctrl+C gracefully
    this.rl.on('SIGINT', () => {
      console.log('\nUse "exit" command to quit gracefully.');
      this.rl.prompt();
    });
  }

  /**
   * Display welcome message and available commands
   */
  displayWelcome(): void {
    console.log('\n' + '='.repeat(60));
    console.log('🕉️  WELCOME TO TRICHY TEMPLE GUIDE  🕉️');
    console.log('='.repeat(60));
    console.log('Your local cultural assistant for Tiruchirappalli temples');
    console.log('');
    console.log('✨ Features:');
    console.log('  • Personalized temple recommendations');
    console.log('  • Cultural context and etiquette guidance');
    console.log('  • Multilingual search (Tamil & English)');
    console.log('  • Image analysis for temple photos');
    console.log('  • Route planning and transportation info');
    console.log('  • Festival calendars and timing details');
    console.log('');
    console.log('💡 Type "help" to see all available commands');
    console.log('💡 Type "preferences" to set your preferences first');
    console.log('💡 Type "search <temple name>" to find temples');
    console.log('💡 Type "exit" to quit');
    console.log('='.repeat(60));
    console.log('');
  }

  /**
   * Parse and route user commands
   */
  processCommand(input: string): void {
    if (!input) {
      this.rl.prompt();
      return;
    }

    const parts = input.split(' ');
    const commandName = parts[0].toLowerCase();
    const args = parts.slice(1);

    const command = this.commands.get(commandName);
    if (command) {
      try {
        const result = command.handler(args);
        if (result instanceof Promise) {
          result
            .then(() => this.rl.prompt())
            .catch((error) => {
              console.error('❌ Error:', error.message);
              this.rl.prompt();
            });
        } else {
          this.rl.prompt();
        }
      } catch (error) {
        console.error('❌ Error:', error instanceof Error ? error.message : 'Unknown error');
        this.rl.prompt();
      }
    } else {
      console.log(`❌ Unknown command: "${commandName}". Type "help" for available commands.`);
      this.rl.prompt();
    }
  }

  /**
   * Format and display temple information
   */
  displayTempleInfo(temple: Temple): void {
    console.log('\n' + '─'.repeat(50));
    console.log(`🏛️  ${temple.name.english}`);
    console.log(`தமிழ்: ${temple.name.tamil} (${temple.name.pronunciation})`);
    console.log('─'.repeat(50));
    
    // Basic Information
    console.log(`📍 Location: ${temple.location.address}`);
    console.log(`🙏 Deity: ${temple.significance.deity}`);
    console.log(`⭐ Category: ${temple.significance.category.toUpperCase()}`);
    console.log(`🌟 Cultural Importance: ${temple.significance.culturalImportance}/10`);
    
    // Special Features
    if (temple.significance.specialFeatures.length > 0) {
      console.log(`✨ Special Features: ${temple.significance.specialFeatures.join(', ')}`);
    }

    // Visiting Information
    console.log('\n📅 VISITING INFORMATION:');
    console.log(`⏰ Timings: ${temple.visitingInfo.timings.open} - ${temple.visitingInfo.timings.close}`);
    if (temple.visitingInfo.timings.breaks) {
      console.log(`   Breaks: ${temple.visitingInfo.timings.breaks.join(', ')}`);
    }
    console.log(`🕐 Best Times: ${temple.visitingInfo.bestTimes.join(', ')}`);
    console.log(`🚶 Physical Requirements:`);
    console.log(`   Steps: ${temple.visitingInfo.physicalRequirements.steps}`);
    console.log(`   Walking Distance: ${temple.visitingInfo.physicalRequirements.walkingDistance}m`);
    console.log(`   Accessibility: ${temple.visitingInfo.physicalRequirements.accessibility}`);

    // Cultural Information
    console.log('\n🎭 CULTURAL GUIDANCE:');
    console.log('👔 Dress Code:');
    console.log(`   Men: ${temple.cultural.dressCode.men.join(', ')}`);
    console.log(`   Women: ${temple.cultural.dressCode.women.join(', ')}`);
    
    if (temple.cultural.etiquette.length > 0) {
      console.log('📜 Etiquette:');
      temple.cultural.etiquette.forEach((rule, index) => {
        console.log(`   ${index + 1}. ${rule}`);
      });
    }

    // Rituals
    if (temple.cultural.rituals.length > 0) {
      console.log('🕯️  Daily Rituals:');
      temple.cultural.rituals.forEach(ritual => {
        console.log(`   ${ritual.time}: ${ritual.name} - ${ritual.significance}`);
      });
    }

    // Festivals
    if (temple.cultural.festivals.length > 0) {
      console.log('🎉 Major Festivals:');
      temple.cultural.festivals.forEach(festival => {
        console.log(`   ${festival.name} (${festival.period}): ${festival.significance}`);
      });
    }

    // Transportation
    console.log('\n🚌 TRANSPORTATION:');
    temple.practical.transportation.forEach(transport => {
      console.log(`   ${transport.mode}: ₹${transport.cost} (${transport.duration})`);
    });

    // Prasadam
    if (temple.practical.prasadam.length > 0) {
      console.log('🍯 Prasadam:');
      temple.practical.prasadam.forEach(prasadam => {
        console.log(`   ${prasadam.item}: ${prasadam.significance} (${prasadam.availability})`);
      });
    }

    // Nearby Food
    if (temple.practical.nearbyFood.length > 0) {
      console.log('🍽️  Nearby Food:');
      temple.practical.nearbyFood.forEach(food => {
        console.log(`   ${food.name}: ${food.specialty} (${food.distance}m away)`);
      });
    }

    console.log('─'.repeat(50) + '\n');
  }

  /**
   * Display ranked temple recommendations
   */
  displayRecommendations(temples: Temple[]): void {
    if (temples.length === 0) {
      console.log('❌ No temple recommendations found. Try adjusting your preferences.');
      return;
    }

    console.log('\n🌟 PERSONALIZED TEMPLE RECOMMENDATIONS:');
    console.log('═'.repeat(60));
    
    temples.forEach((temple, index) => {
      console.log(`${index + 1}. 🏛️  ${temple.name.english}`);
      console.log(`   தமிழ்: ${temple.name.tamil}`);
      console.log(`   🙏 Deity: ${temple.significance.deity}`);
      console.log(`   ⭐ Category: ${temple.significance.category}`);
      console.log(`   🌟 Cultural Importance: ${temple.significance.culturalImportance}/10`);
      console.log(`   📍 Distance: ${temple.location.distanceFromJunction}km from junction`);
      console.log(`   🚶 Accessibility: ${temple.visitingInfo.physicalRequirements.accessibility}`);
      
      if (temple.significance.specialFeatures.length > 0) {
        console.log(`   ✨ Features: ${temple.significance.specialFeatures.slice(0, 2).join(', ')}`);
      }
      
      console.log('   ' + '─'.repeat(50));
    });

    console.log('\n💡 Use "temple <number>" to get detailed information about a specific temple');
    console.log('💡 Use "route" to plan an optimal visiting sequence');
    console.log('═'.repeat(60) + '\n');
  }

  /**
   * Handle image upload and processing requests
   */
  async processImageUpload(imagePath: string): Promise<void> {
    console.log(`🖼️  Processing image: ${imagePath}`);
    
    try {
      // Validate image path
      if (!fs.existsSync(imagePath)) {
        throw new Error(`Image file not found: ${imagePath}`);
      }

      const analysis = await this.services.visualRecognitionEngine.analyzeTempleImage(imagePath);
      
      console.log('\n📸 IMAGE ANALYSIS RESULTS:');
      console.log('═'.repeat(50));
      
      // Display detected elements
      if (analysis.detectedElements.length > 0) {
        console.log('🔍 Detected Elements:');
        analysis.detectedElements.forEach((element, index) => {
          console.log(`\n${index + 1}. ${element.type.toUpperCase()}: ${element.description}`);
          console.log(`   Confidence: ${(element.confidence * 100).toFixed(1)}%`);
          if (element.culturalSignificance) {
            console.log(`   Cultural Significance: ${element.culturalSignificance}`);
          }
        });
      }

      // Display Tamil text if found
      if (analysis.tamilText && analysis.tamilText.length > 0) {
        console.log('\n📝 Tamil Text Found:');
        analysis.tamilText.forEach((text, index) => {
          console.log(`\n${index + 1}. Original: ${text.extractedText}`);
          console.log(`   Translation: ${text.translation}`);
          console.log(`   Pronunciation: ${text.transliteration}`);
          console.log(`   Context: ${text.context}`);
        });
      }

      // Display temple identification if found
      if (analysis.templeIdentification) {
        console.log('\n🏛️  Temple Identification:');
        console.log(`   Temple: ${analysis.templeIdentification.templeId}`);
        console.log(`   Confidence: ${(analysis.templeIdentification.confidence * 100).toFixed(1)}%`);
        console.log(`   Matching Features: ${analysis.templeIdentification.matchingFeatures.join(', ')}`);
      }

      console.log('═'.repeat(50) + '\n');
      
    } catch (error) {
      throw new Error(`Image processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Start the CLI interface
   */
  start(): void {
    this.isRunning = true;
    this.displayWelcome();
    
    // Don't start interactive mode in test environment
    if (process.env.NODE_ENV !== 'test') {
      this.rl.prompt();
    }
  }

  /**
   * Stop the CLI interface
   */
  stop(): void {
    this.isRunning = false;
    if (this.rl) {
      this.rl.close();
    }
  }

  // Command Handlers

  private showHelp(): void {
    console.log('\n📚 AVAILABLE COMMANDS:');
    console.log('═'.repeat(60));
    
    this.commands.forEach((command, name) => {
      console.log(`${name.padEnd(12)} - ${command.description}`);
    });
    
    console.log('\n💡 EXAMPLES:');
    console.log('  search srirangam          - Search for Srirangam temple');
    console.log('  temple 1                  - Get details for temple #1');
    console.log('  cultural gopuram          - Learn about gopuram');
    console.log('  image /path/to/photo.jpg  - Analyze temple photo');
    console.log('  preferences               - Set your preferences');
    console.log('═'.repeat(60) + '\n');
  }

  private async handleSearch(args: string[]): Promise<void> {
    if (args.length === 0) {
      console.log('❌ Please provide a search term. Usage: search <query>');
      return;
    }

    const query = args.join(' ');
    console.log(`🔍 Searching for: "${query}"`);
    
    try {
      const results = this.services.searchEngine.searchTemples(query, {
        language: this.currentUserPreferences?.languagePreference || 'both',
        maxResults: 10
      });

      if (results.length === 0) {
        console.log('❌ No temples found. Try different search terms.');
        
        // Provide suggestions
        const suggestions = this.services.searchEngine.getSearchSuggestions(query);
        if (suggestions.length > 0) {
          console.log('\n💡 Did you mean:');
          suggestions.forEach((suggestion, index) => {
            console.log(`  ${index + 1}. ${suggestion.suggestion} (${suggestion.type})`);
          });
        }
        return;
      }

      console.log(`\n✅ Found ${results.length} temple(s):`);
      console.log('─'.repeat(50));
      
      results.forEach((result, index) => {
        const temple = result.temple;
        console.log(`${index + 1}. ${temple.name.english} (${temple.name.tamil})`);
        console.log(`   🙏 ${temple.significance.deity} | ⭐ ${temple.significance.category}`);
        console.log(`   📍 ${temple.location.address}`);
        console.log(`   🎯 Match: ${result.searchType} (${(result.relevanceScore * 100).toFixed(0)}%)`);
        console.log('   ' + '─'.repeat(40));
      });
      
      console.log('\n💡 Use "temple <number>" for detailed information');
      
    } catch (error) {
      throw new Error(`Search failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async handleRecommendations(): Promise<void> {
    if (!this.currentUserPreferences) {
      console.log('❌ Please set your preferences first using the "preferences" command.');
      return;
    }

    console.log('🤔 Generating personalized recommendations...');
    
    try {
      const recommendations = this.services.recommendationEngine.getRecommendations(this.currentUserPreferences);
      this.displayRecommendations(recommendations);
    } catch (error) {
      throw new Error(`Failed to generate recommendations: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async handleTempleInfo(args: string[]): Promise<void> {
    if (args.length === 0) {
      console.log('❌ Please provide a temple ID or number. Usage: temple <id>');
      return;
    }

    const templeId = args[0];
    
    try {
      // Try to get temple by ID first
      let temple = this.services.templeRepository.getTempleById(templeId);
      
      // If not found by ID, try to parse as number from recent search/recommendations
      if (!temple) {
        const templeNumber = parseInt(templeId);
        if (!isNaN(templeNumber)) {
          const allTemples = this.services.templeRepository.getAllTemples();
          if (templeNumber > 0 && templeNumber <= allTemples.length) {
            temple = allTemples[templeNumber - 1];
          }
        }
      }

      if (!temple) {
        console.log(`❌ Temple not found: "${templeId}". Use "search" or "list" to find temples.`);
        return;
      }

      this.displayTempleInfo(temple);
      
    } catch (error) {
      throw new Error(`Failed to get temple information: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async handleCulturalExplanation(args: string[]): Promise<void> {
    if (args.length === 0) {
      console.log('❌ Please provide a cultural term. Usage: cultural <term>');
      return;
    }

    const term = args.join(' ');
    console.log(`📚 Looking up cultural explanation for: "${term}"`);
    
    try {
      const explanation = this.services.searchEngine.getCulturalExplanation(term);
      
      if (!explanation.found) {
        console.log(`❌ No cultural explanation found for "${term}".`);
        
        // Try to find similar terms
        const culturalResults = this.services.searchEngine.searchCulturalTerms(term);
        if (culturalResults.length > 0) {
          console.log('\n💡 Similar terms found:');
          culturalResults.slice(0, 5).forEach((result, index) => {
            console.log(`  ${index + 1}. ${result.term.english} (${result.term.tamil})`);
          });
        }
        return;
      }

      console.log('\n📖 CULTURAL EXPLANATION:');
      console.log('═'.repeat(50));
      console.log(`Term: ${term}`);
      if (explanation.pronunciation) {
        console.log(`Pronunciation: ${explanation.pronunciation}`);
      }
      console.log(`\nExplanation: ${explanation.explanation}`);
      console.log(`\nUsage: ${explanation.usage}`);
      console.log(`\nCultural Context: ${explanation.culturalContext}`);
      
      if (explanation.relatedTerms.length > 0) {
        console.log(`\nRelated Terms: ${explanation.relatedTerms.join(', ')}`);
      }
      
      if (explanation.examples.length > 0) {
        console.log('\nExamples:');
        explanation.examples.forEach((example, index) => {
          console.log(`  ${index + 1}. ${example}`);
        });
      }
      
      console.log('═'.repeat(50) + '\n');
      
    } catch (error) {
      throw new Error(`Failed to get cultural explanation: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async handleImageAnalysis(args: string[]): Promise<void> {
    if (args.length === 0) {
      console.log('❌ Please provide an image path. Usage: image <path>');
      return;
    }

    const imagePath = args.join(' ');
    await this.processImageUpload(imagePath);
  }

  private async handleSetPreferences(): Promise<void> {
    console.log('\n⚙️  SET YOUR PREFERENCES:');
    console.log('═'.repeat(40));
    
    try {
      const interestOptions = ['spiritual', 'architectural', 'historical', 'cultural'] as const;
      const selectedInterests = await this.promptMultipleChoice(
        'Select your interests (comma-separated numbers)',
        [...interestOptions],
        [0, 3]
      );

      const preferences: UserPreferences = {
        availableTime: await this.promptNumber('Available time for temple visits (hours)', 1, 12, 4),
        interests: selectedInterests as ('spiritual' | 'architectural' | 'historical' | 'cultural')[],
        languagePreference: await this.promptChoice(
          'Language preference',
          ['english', 'tamil', 'both'],
          'both'
        ) as 'english' | 'tamil' | 'both',
        experienceLevel: await this.promptChoice(
          'Experience level',
          ['first-time', 'familiar', 'local'],
          'first-time'
        ) as 'first-time' | 'familiar' | 'local'
      };

      // Optional mobility constraints
      const hasMobilityConstraints = await this.promptYesNo('Do you have mobility constraints?', false);
      if (hasMobilityConstraints) {
        preferences.mobilityConstraints = {
          maxSteps: await this.promptNumber('Maximum steps you can climb', 0, 1000, 100),
          maxWalkingDistance: await this.promptNumber('Maximum walking distance (meters)', 0, 2000, 500)
        };
      }

      // Optional dietary restrictions
      const hasDietaryRestrictions = await this.promptYesNo('Do you have dietary restrictions?', false);
      if (hasDietaryRestrictions) {
        const restrictions = await this.promptInput('Enter dietary restrictions (comma-separated)');
        preferences.dietaryRestrictions = restrictions.split(',').map(r => r.trim()).filter(r => r);
      }

      this.currentUserPreferences = preferences;
      
      console.log('\n✅ Preferences saved successfully!');
      console.log('💡 Use "recommend" to get personalized temple suggestions');
      
    } catch (error) {
      throw new Error(`Failed to set preferences: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async handleRoutePlanning(): Promise<void> {
    if (!this.currentUserPreferences) {
      console.log('❌ Please set your preferences first using the "preferences" command.');
      return;
    }

    console.log('🗺️  ROUTE PLANNING:');
    console.log('═'.repeat(40));
    
    try {
      // Get temples for route planning
      const recommendations = this.services.recommendationEngine.getRecommendations(this.currentUserPreferences);
      
      if (recommendations.length < 2) {
        console.log('❌ Need at least 2 temples for route planning. Try adjusting your preferences.');
        return;
      }

      // Get route constraints
      const constraints: RouteConstraints = {
        avoidCrowds: await this.promptYesNo('Avoid crowded times?', true),
        timeOfDay: await this.promptChoice(
          'Preferred time of day',
          ['morning', 'afternoon', 'evening'],
          'morning'
        ) as 'morning' | 'afternoon' | 'evening'
      };

      console.log('\n🤔 Planning optimal route...');
      
      const optimizedRoute = this.services.recommendationEngine.planTempleRoute(recommendations, constraints);
      
      console.log('\n🗺️  OPTIMIZED TEMPLE ROUTE:');
      console.log('═'.repeat(50));
      
      let totalTime = 0;
      optimizedRoute.forEach((temple, index) => {
        const visitTime = temple.significance.category === 'major' ? 1.5 : 1.0;
        totalTime += visitTime;
        
        console.log(`${index + 1}. ${temple.name.english}`);
        console.log(`   🕐 Estimated visit time: ${visitTime} hours`);
        console.log(`   ⏰ Best time: ${temple.visitingInfo.bestTimes.join(', ')}`);
        console.log(`   📍 ${temple.location.address}`);
        
        if (index < optimizedRoute.length - 1) {
          console.log('   ⬇️  Travel to next temple');
        }
        console.log('   ' + '─'.repeat(40));
      });
      
      console.log(`\n⏱️  Total estimated time: ${totalTime.toFixed(1)} hours`);
      console.log('💡 Use "temple <number>" for detailed information about each temple');
      console.log('═'.repeat(50) + '\n');
      
    } catch (error) {
      throw new Error(`Route planning failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async handleListTemples(args: string[]): Promise<void> {
    const category = args[0] as Temple['significance']['category'] | undefined;
    
    try {
      let temples = this.services.templeRepository.getAllTemples();
      
      if (category && ['major', 'historic', 'local'].includes(category)) {
        temples = temples.filter(temple => temple.significance.category === category);
        console.log(`\n📋 ${category.toUpperCase()} TEMPLES:`);
      } else {
        console.log('\n📋 ALL TEMPLES:');
      }
      
      console.log('═'.repeat(60));
      
      temples.forEach((temple, index) => {
        console.log(`${index + 1}. ${temple.name.english} (${temple.name.tamil})`);
        console.log(`   🙏 ${temple.significance.deity} | ⭐ ${temple.significance.category}`);
        console.log(`   🌟 Cultural Importance: ${temple.significance.culturalImportance}/10`);
        console.log('   ' + '─'.repeat(50));
      });
      
      console.log(`\nTotal: ${temples.length} temple(s)`);
      console.log('💡 Use "temple <number>" for detailed information');
      console.log('═'.repeat(60) + '\n');
      
    } catch (error) {
      throw new Error(`Failed to list temples: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async handleFestivalInfo(args: string[]): Promise<void> {
    try {
      if (args.length === 0) {
        // Show general festival information
        console.log('\n🎉 TEMPLE FESTIVALS IN TRICHY:');
        console.log('═'.repeat(50));
        
        const temples = this.services.templeRepository.getAllTemples();
        temples.forEach(temple => {
          if (temple.cultural.festivals.length > 0) {
            console.log(`\n🏛️  ${temple.name.english}:`);
            temple.cultural.festivals.forEach(festival => {
              console.log(`   ${festival.name} (${festival.period})`);
              console.log(`   ${festival.significance}`);
            });
          }
        });
        
        console.log('═'.repeat(50) + '\n');
      } else {
        // Show festival info for specific temple
        const templeId = args[0];
        const temple = this.services.templeRepository.getTempleById(templeId) || 
                      this.services.templeRepository.getAllTemples()[parseInt(templeId) - 1];
        
        if (!temple) {
          console.log(`❌ Temple not found: "${templeId}"`);
          return;
        }
        
        console.log(`\n🎉 FESTIVALS AT ${temple.name.english.toUpperCase()}:`);
        console.log('═'.repeat(50));
        
        if (temple.cultural.festivals.length === 0) {
          console.log('No major festivals recorded for this temple.');
        } else {
          temple.cultural.festivals.forEach((festival, index) => {
            console.log(`${index + 1}. ${festival.name}`);
            console.log(`   Period: ${festival.period}`);
            console.log(`   Significance: ${festival.significance}`);
            console.log('   ' + '─'.repeat(40));
          });
        }
        
        console.log('═'.repeat(50) + '\n');
      }
    } catch (error) {
      throw new Error(`Failed to get festival information: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private handleExit(): void {
    console.log('\n🙏 Thank you for using Trichy Temple Guide!');
    console.log('May your temple visits be blessed and enlightening.');
    console.log('வணக்கம்! (Vanakkam!)');
    this.stop();
    
    // Only exit if we're not in a test environment
    if (process.env.NODE_ENV !== 'test') {
      process.exit(0);
    }
  }

  // Helper methods for user input

  private promptInput(question: string): Promise<string> {
    return new Promise((resolve) => {
      this.rl.question(`${question}: `, (answer) => {
        resolve(answer.trim());
      });
    });
  }

  private async promptNumber(question: string, min: number, max: number, defaultValue: number): Promise<number> {
    const answer = await this.promptInput(`${question} (${min}-${max}, default: ${defaultValue})`);
    if (!answer) return defaultValue;
    
    const num = parseInt(answer);
    if (isNaN(num) || num < min || num > max) {
      console.log(`❌ Please enter a number between ${min} and ${max}`);
      return this.promptNumber(question, min, max, defaultValue);
    }
    return num;
  }

  private async promptChoice(question: string, choices: string[], defaultChoice: string): Promise<string> {
    const choiceList = choices.map((choice, index) => `${index + 1}. ${choice}`).join(', ');
    const answer = await this.promptInput(`${question} (${choiceList}, default: ${defaultChoice})`);
    
    if (!answer) return defaultChoice;
    
    const choiceIndex = parseInt(answer) - 1;
    if (choiceIndex >= 0 && choiceIndex < choices.length) {
      return choices[choiceIndex];
    }
    
    const directMatch = choices.find(choice => choice.toLowerCase() === answer.toLowerCase());
    if (directMatch) return directMatch;
    
    console.log(`❌ Invalid choice. Please select from: ${choices.join(', ')}`);
    return this.promptChoice(question, choices, defaultChoice);
  }

  private async promptMultipleChoice(question: string, choices: string[], defaultIndices: number[]): Promise<string[]> {
    const choiceList = choices.map((choice, index) => `${index + 1}. ${choice}`).join(', ');
    const defaultChoices = defaultIndices.map(i => choices[i]).join(', ');
    
    const answer = await this.promptInput(`${question} (${choiceList}, default: ${defaultChoices})`);
    
    if (!answer) return defaultIndices.map(i => choices[i]);
    
    const selectedIndices = answer.split(',').map(s => parseInt(s.trim()) - 1);
    const validSelections = selectedIndices.filter(i => i >= 0 && i < choices.length);
    
    if (validSelections.length === 0) {
      console.log(`❌ Invalid selections. Please choose from: ${choiceList}`);
      return this.promptMultipleChoice(question, choices, defaultIndices);
    }
    
    return validSelections.map(i => choices[i]);
  }

  private async promptYesNo(question: string, defaultValue: boolean): Promise<boolean> {
    const defaultText = defaultValue ? 'Y/n' : 'y/N';
    const answer = await this.promptInput(`${question} (${defaultText})`);
    
    if (!answer) return defaultValue;
    
    const lowerAnswer = answer.toLowerCase();
    if (lowerAnswer === 'y' || lowerAnswer === 'yes') return true;
    if (lowerAnswer === 'n' || lowerAnswer === 'no') return false;
    
    console.log('❌ Please answer yes (y) or no (n)');
    return this.promptYesNo(question, defaultValue);
  }
}