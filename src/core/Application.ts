/**
 * Main Application Class
 * Integrates all components and manages application lifecycle
 */

import { AppConfig, ConfigManager, initializeConfig } from '../config/AppConfig';
import { Logger, initializeLogger, getLogger } from '../utils/Logger';
import { ErrorHandler, getErrorHandler, AppError, ErrorType, ErrorSeverity } from '../utils/ErrorHandler';
import { ArgumentProcessor, ParsedArgs, AppMode } from '../cli/ArgumentProcessor';
import { CLIInterface } from '../cli/CLIInterface';

// Import all services and repositories
import { LocalDataStore } from '../data/LocalDataStore';
import { TempleRepository } from '../repositories/TempleRepository';
import { RecommendationEngine } from '../services/RecommendationEngine';
import { SearchEngine } from '../services/SearchEngine';
import { CulturalContextManager } from '../services/CulturalContextManager';
import { VisualRecognitionEngine } from '../services/VisualRecognitionEngine';
import { TransportationManager } from '../services/TransportationManager';
import { TempleTimingManager } from '../services/TempleTimingManager';
import { CrowdManagementSystem } from '../services/CrowdManagementSystem';
import { FestivalInformationManager } from '../services/FestivalInformationManager';
import { FoodRecommendationEngine } from '../services/FoodRecommendationEngine';

/**
 * Application initialization result
 */
interface InitializationResult {
  success: boolean;
  error?: string;
  warnings: string[];
}

/**
 * Application services container
 */
interface ApplicationServices {
  dataStore: LocalDataStore;
  templeRepository: TempleRepository;
  recommendationEngine: RecommendationEngine;
  searchEngine: SearchEngine;
  culturalContextManager: CulturalContextManager;
  visualRecognitionEngine: VisualRecognitionEngine;
  transportationManager: TransportationManager;
  templeTimingManager: TempleTimingManager;
  crowdManagementSystem: CrowdManagementSystem;
  festivalInformationManager: FestivalInformationManager;
  foodRecommendationEngine: FoodRecommendationEngine;
}

/**
 * Main Application class
 */
export class Application {
  private config: AppConfig;
  private logger: Logger;
  private errorHandler: ErrorHandler;
  private argumentProcessor: ArgumentProcessor;
  private services?: ApplicationServices;
  private cliInterface?: CLIInterface;
  private isInitialized: boolean = false;
  private isRunning: boolean = false;

  constructor() {
    // Initialize core systems first
    this.argumentProcessor = new ArgumentProcessor();
    
    // These will be properly initialized in initialize()
    this.config = {} as AppConfig;
    this.logger = {} as Logger;
    this.errorHandler = {} as ErrorHandler;
  }

  /**
   * Initialize the application with configuration and services
   */
  public async initialize(configPath?: string): Promise<InitializationResult> {
    const warnings: string[] = [];

    try {
      // 1. Load configuration
      this.config = initializeConfig(configPath);
      
      // 2. Initialize logging
      this.logger = initializeLogger(this.config.logging);
      this.logger.logStartup(this.config.name, this.config.version);
      
      // 3. Initialize error handling
      this.errorHandler = getErrorHandler();
      
      // 4. Initialize services
      const servicesResult = await this.initializeServices();
      if (!servicesResult.success) {
        return {
          success: false,
          error: servicesResult.error,
          warnings: servicesResult.warnings
        };
      }
      warnings.push(...servicesResult.warnings);
      
      // 5. Initialize CLI interface with services
      if (!this.services) {
        throw new Error('Services not initialized');
      }
      
      this.cliInterface = new CLIInterface(this.services);
      
      // 6. Set up process handlers
      this.setupProcessHandlers();
      
      this.isInitialized = true;
      this.logger.info('Application initialized successfully', 'INIT');
      
      return {
        success: true,
        warnings
      };
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown initialization error';
      
      // Try to log if logger is available
      if (this.logger && this.logger.error) {
        this.logger.error('Application initialization failed', error as Error, 'INIT');
      } else {
        console.error('Application initialization failed:', errorMessage);
      }
      
      return {
        success: false,
        error: errorMessage,
        warnings
      };
    }
  }

  /**
   * Run the application with command-line arguments
   */
  public async run(args: string[] = process.argv.slice(2)): Promise<number> {
    try {
      if (!this.isInitialized) {
        const initResult = await this.initialize();
        if (!initResult.success) {
          console.error('Failed to initialize application:', initResult.error);
          return 1;
        }
        
        // Show warnings if any
        if (initResult.warnings.length > 0) {
          initResult.warnings.forEach(warning => {
            console.warn('Warning:', warning);
          });
        }
      }

      // Parse command-line arguments
      let parsedArgs: ParsedArgs;
      try {
        parsedArgs = this.argumentProcessor.parseArgs(args);
      } catch (error) {
        console.error('Error parsing arguments:', error instanceof Error ? error.message : 'Unknown error');
        console.log('\nUse --help for usage information.');
        return 1;
      }

      // Validate arguments
      const validationErrors = this.argumentProcessor.validateArgs(parsedArgs);
      if (validationErrors.length > 0) {
        validationErrors.forEach(error => console.error('Error:', error));
        return 1;
      }

      // Determine application mode
      const mode = this.argumentProcessor.determineMode(parsedArgs);
      this.logger.logUserAction('Application started', { mode, args: parsedArgs });

      // Run based on mode
      this.isRunning = true;
      const exitCode = await this.runMode(mode, parsedArgs);
      this.isRunning = false;

      return exitCode;

    } catch (error) {
      const errorMessage = await this.errorHandler.handleError(error as Error, 'APPLICATION_RUN');
      console.error('Application error:', errorMessage.userMessage);
      this.logger.error('Unhandled application error', error as Error, 'APPLICATION_RUN');
      return 1;
    }
  }

  /**
   * Gracefully shutdown the application
   */
  public async shutdown(): Promise<void> {
    if (!this.isInitialized) return;

    this.logger.logShutdown(this.config.name);
    
    try {
      // Stop CLI interface if running
      if (this.cliInterface && this.isRunning) {
        this.cliInterface.stop();
      }

      // Cleanup services if needed
      // (Most services don't require explicit cleanup, but this is where it would go)

      // Remove process handlers to prevent memory leaks
      process.removeAllListeners('SIGINT');
      process.removeAllListeners('SIGTERM');
      process.removeAllListeners('uncaughtException');
      process.removeAllListeners('unhandledRejection');

      this.isRunning = false;
      this.logger.info('Application shutdown completed', 'SHUTDOWN');
      
    } catch (error) {
      this.logger.error('Error during shutdown', error as Error, 'SHUTDOWN');
    }
  }

  /**
   * Get application configuration
   */
  public getConfig(): AppConfig {
    return this.config;
  }

  /**
   * Get application services (for testing or advanced usage)
   */
  public getServices(): ApplicationServices | undefined {
    return this.services;
  }

  /**
   * Initialize all application services
   */
  private async initializeServices(): Promise<InitializationResult> {
    const warnings: string[] = [];

    try {
      this.logger.info('Initializing application services', 'INIT');

      // 1. Initialize data store
      const dataStore = new LocalDataStore();
      
      // 2. Initialize temple repository
      const templeRepository = new TempleRepository();
      
      // Validate that we have temple data
      const temples = templeRepository.getAllTemples();
      if (temples.length === 0) {
        warnings.push('No temple data found. Some features may be limited.');
      }

      // 3. Initialize cultural context manager
      const culturalContextManager = new CulturalContextManager(dataStore);

      // 4. Initialize timing and crowd management
      const templeTimingManager = new TempleTimingManager();
      const crowdManagementSystem = new CrowdManagementSystem(templeTimingManager);

      // 5. Initialize recommendation engine
      const recommendationEngine = new RecommendationEngine(templeRepository);

      // 6. Initialize search engine
      const searchEngine = new SearchEngine(templeRepository, culturalContextManager);

      // 7. Initialize visual recognition engine
      const visualRecognitionEngine = new VisualRecognitionEngine();

      // 8. Initialize transportation manager
      const transportationManager = new TransportationManager();

      // 9. Initialize festival information manager
      const festivalInformationManager = new FestivalInformationManager(
        templeTimingManager,
        crowdManagementSystem
      );

      // 10. Initialize food recommendation engine
      const foodRecommendationEngine = new FoodRecommendationEngine(temples);

      // Store services
      this.services = {
        dataStore,
        templeRepository,
        recommendationEngine,
        searchEngine,
        culturalContextManager,
        visualRecognitionEngine,
        transportationManager,
        templeTimingManager,
        crowdManagementSystem,
        festivalInformationManager,
        foodRecommendationEngine
      };

      this.logger.info('All services initialized successfully', 'INIT');

      return {
        success: true,
        warnings
      };

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown service initialization error';
      this.logger.error('Service initialization failed', error as Error, 'INIT');
      
      return {
        success: false,
        error: errorMessage,
        warnings
      };
    }
  }

  /**
   * Run application in specific mode
   */
  private async runMode(mode: AppMode, parsedArgs: ParsedArgs): Promise<number> {
    switch (mode) {
      case AppMode.HELP:
        return this.runHelpMode(parsedArgs);
        
      case AppMode.VERSION:
        return this.runVersionMode();
        
      case AppMode.COMMAND:
        return await this.runCommandMode(parsedArgs);
        
      case AppMode.BATCH:
        return await this.runBatchMode(parsedArgs);
        
      case AppMode.INTERACTIVE:
      default:
        return await this.runInteractiveMode();
    }
  }

  /**
   * Run help mode
   */
  private runHelpMode(parsedArgs: ParsedArgs): number {
    if (parsedArgs.command) {
      console.log(this.argumentProcessor.generateCommandHelp(parsedArgs.command));
    } else {
      console.log(this.argumentProcessor.generateHelp(this.config));
    }
    return 0;
  }

  /**
   * Run version mode
   */
  private runVersionMode(): number {
    console.log(`${this.config.name} v${this.config.version}`);
    console.log(this.config.description);
    return 0;
  }

  /**
   * Run command mode (single command execution)
   */
  private async runCommandMode(parsedArgs: ParsedArgs): Promise<number> {
    if (!parsedArgs.command || !this.cliInterface) {
      console.error('No command specified');
      return 1;
    }

    try {
      // Execute the command through CLI interface
      // This is a simplified approach - in a full implementation,
      // you might want to create a separate command executor
      const commandString = this.buildCommandString(parsedArgs);
      this.cliInterface.processCommand(commandString);
      return 0;
      
    } catch (error) {
      const errorMessage = await this.errorHandler.handleError(error as Error, 'COMMAND_MODE');
      console.error('Command execution failed:', errorMessage.userMessage);
      return 1;
    }
  }

  /**
   * Run batch mode (multiple commands from file or stdin)
   */
  private async runBatchMode(parsedArgs: ParsedArgs): Promise<number> {
    console.log('Batch mode not yet implemented');
    return 1;
  }

  /**
   * Run interactive mode (CLI interface)
   */
  private async runInteractiveMode(): Promise<number> {
    if (!this.cliInterface) {
      console.error('CLI interface not initialized');
      return 1;
    }

    try {
      this.cliInterface.start();
      
      // In test environment, return immediately
      if (process.env.NODE_ENV === 'test') {
        return 0;
      }
      
      // Wait for CLI to finish (this would be handled by the CLI interface)
      return new Promise<number>((resolve) => {
        // The CLI interface handles its own lifecycle
        // This is a placeholder for proper async handling
        process.on('exit', () => resolve(0));
      });
      
    } catch (error) {
      const errorMessage = await this.errorHandler.handleError(error as Error, 'INTERACTIVE_MODE');
      console.error('Interactive mode failed:', errorMessage.userMessage);
      return 1;
    }
  }

  /**
   * Build command string from parsed arguments
   */
  private buildCommandString(parsedArgs: ParsedArgs): string {
    let command = parsedArgs.command || '';
    
    // Add positional arguments first
    if (parsedArgs.positional.length > 0) {
      command += ' ' + parsedArgs.positional.join(' ');
    }
    
    // Add specific options based on command
    if (parsedArgs.command === 'search' && parsedArgs.options.query) {
      command = `search ${parsedArgs.options.query}`;
    } else if (parsedArgs.command === 'temple' && parsedArgs.options.id) {
      command = `temple ${parsedArgs.options.id}`;
    } else if (parsedArgs.command === 'cultural' && parsedArgs.options.term) {
      command = `cultural ${parsedArgs.options.term}`;
    } else if (parsedArgs.command === 'analyze-image' && parsedArgs.options.file) {
      command = `image ${parsedArgs.options.file}`;
    } else if (parsedArgs.command === 'recommend') {
      command = 'recommend';
    } else if (parsedArgs.command === 'route' && parsedArgs.options.temples) {
      command = `route ${parsedArgs.options.temples}`;
    }
    
    return command.trim();
  }

  /**
   * Set up process event handlers
   */
  private setupProcessHandlers(): void {
    // Handle graceful shutdown
    process.on('SIGINT', () => {
      this.logger.info('Received SIGINT, shutting down gracefully', 'PROCESS');
      this.shutdown().then(() => {
        process.exit(0);
      });
    });

    process.on('SIGTERM', () => {
      this.logger.info('Received SIGTERM, shutting down gracefully', 'PROCESS');
      this.shutdown().then(() => {
        process.exit(0);
      });
    });

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      this.logger.error('Uncaught exception', error, 'PROCESS');
      console.error('Uncaught exception:', error.message);
      this.shutdown().then(() => {
        process.exit(1);
      });
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      const error = reason instanceof Error ? reason : new Error(String(reason));
      this.logger.error('Unhandled promise rejection', error, 'PROCESS');
      console.error('Unhandled promise rejection:', error.message);
    });
  }
}