/**
 * Application Configuration Management
 * Handles configuration loading, validation, and environment-specific settings
 */

import * as path from 'path';
import * as fs from 'fs';

/**
 * Application configuration interface
 */
export interface AppConfig {
  // Application metadata
  name: string;
  version: string;
  description: string;

  // Data configuration
  data: {
    templeDataPath: string;
    culturalDataPath: string;
    enableDataValidation: boolean;
  };

  // Visual recognition configuration
  visualRecognition: {
    maxImageSize: number;
    supportedFormats: string[];
    ocrLanguages: string[];
    confidenceThreshold: number;
  };

  // Search configuration
  search: {
    maxResults: number;
    fuzzyMatchThreshold: number;
    enablePhoneticSearch: boolean;
  };

  // Recommendation configuration
  recommendations: {
    maxRecommendations: number;
    defaultTimeHours: number;
    routeOptimizationEnabled: boolean;
  };

  // Logging configuration
  logging: {
    level: 'debug' | 'info' | 'warn' | 'error';
    enableConsoleOutput: boolean;
    enableFileOutput: boolean;
    logFilePath?: string;
  };

  // CLI configuration
  cli: {
    promptTimeout: number;
    enableColors: boolean;
    enableProgressBars: boolean;
  };
}

/**
 * Default application configuration
 */
const DEFAULT_CONFIG: AppConfig = {
  name: 'Trichy Temple Guide',
  version: '1.0.0',
  description: 'A local cultural assistant for Trichy temple visits',

  data: {
    templeDataPath: path.join(__dirname, '../data/temple-data.json'),
    culturalDataPath: path.join(__dirname, '../data/cultural-data.json'),
    enableDataValidation: true
  },

  visualRecognition: {
    maxImageSize: 10 * 1024 * 1024, // 10MB
    supportedFormats: ['jpg', 'jpeg', 'png'],
    ocrLanguages: ['tam', 'eng'],
    confidenceThreshold: 0.7
  },

  search: {
    maxResults: 20,
    fuzzyMatchThreshold: 0.6,
    enablePhoneticSearch: true
  },

  recommendations: {
    maxRecommendations: 10,
    defaultTimeHours: 4,
    routeOptimizationEnabled: true
  },

  logging: {
    level: 'info',
    enableConsoleOutput: true,
    enableFileOutput: false
  },

  cli: {
    promptTimeout: 30000, // 30 seconds
    enableColors: true,
    enableProgressBars: true
  }
};

/**
 * Configuration manager class
 */
export class ConfigManager {
  private static instance: ConfigManager;
  private config: AppConfig;

  private constructor() {
    this.config = { ...DEFAULT_CONFIG };
  }

  /**
   * Get singleton instance of ConfigManager
   */
  public static getInstance(): ConfigManager {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager();
    }
    return ConfigManager.instance;
  }

  /**
   * Load configuration from file or environment variables
   */
  public loadConfig(configPath?: string): AppConfig {
    try {
      // Load from file if provided
      if (configPath && fs.existsSync(configPath)) {
        const fileConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
        this.config = this.mergeConfig(this.config, fileConfig);
      }

      // Override with environment variables
      this.loadEnvironmentVariables();

      // Validate configuration
      this.validateConfig();

      return this.config;
    } catch (error) {
      console.warn('Failed to load configuration, using defaults:', error instanceof Error ? error.message : 'Unknown error');
      return this.config;
    }
  }

  /**
   * Get current configuration
   */
  public getConfig(): AppConfig {
    return { ...this.config };
  }

  /**
   * Update configuration at runtime
   */
  public updateConfig(updates: Partial<AppConfig>): void {
    this.config = this.mergeConfig(this.config, updates);
    this.validateConfig();
  }

  /**
   * Load configuration from environment variables
   */
  private loadEnvironmentVariables(): void {
    // Logging level
    if (process.env.LOG_LEVEL) {
      const level = process.env.LOG_LEVEL.toLowerCase();
      if (['debug', 'info', 'warn', 'error'].includes(level)) {
        this.config.logging.level = level as 'debug' | 'info' | 'warn' | 'error';
      }
    }

    // Enable file logging
    if (process.env.ENABLE_FILE_LOGGING === 'true') {
      this.config.logging.enableFileOutput = true;
      this.config.logging.logFilePath = process.env.LOG_FILE_PATH || 'temple-guide.log';
    }

    // Data paths
    if (process.env.TEMPLE_DATA_PATH) {
      this.config.data.templeDataPath = process.env.TEMPLE_DATA_PATH;
    }

    if (process.env.CULTURAL_DATA_PATH) {
      this.config.data.culturalDataPath = process.env.CULTURAL_DATA_PATH;
    }

    // Visual recognition settings
    if (process.env.MAX_IMAGE_SIZE) {
      const size = parseInt(process.env.MAX_IMAGE_SIZE);
      if (!isNaN(size) && size > 0) {
        this.config.visualRecognition.maxImageSize = size;
      }
    }

    // CLI settings
    if (process.env.DISABLE_COLORS === 'true') {
      this.config.cli.enableColors = false;
    }
  }

  /**
   * Merge configuration objects deeply
   */
  private mergeConfig(base: any, override: any): any {
    const result = { ...base };
    
    for (const key in override) {
      if (override.hasOwnProperty(key)) {
        if (typeof override[key] === 'object' && override[key] !== null && !Array.isArray(override[key])) {
          result[key] = this.mergeConfig(result[key] || {}, override[key]);
        } else {
          result[key] = override[key];
        }
      }
    }
    
    return result;
  }

  /**
   * Validate configuration values
   */
  private validateConfig(): void {
    // Validate logging level
    if (!['debug', 'info', 'warn', 'error'].includes(this.config.logging.level)) {
      throw new Error(`Invalid logging level: ${this.config.logging.level}`);
    }

    // Validate image size
    if (this.config.visualRecognition.maxImageSize <= 0) {
      throw new Error('Max image size must be positive');
    }

    // Validate supported formats
    if (!Array.isArray(this.config.visualRecognition.supportedFormats) || 
        this.config.visualRecognition.supportedFormats.length === 0) {
      throw new Error('Supported formats must be a non-empty array');
    }

    // Validate search configuration
    if (this.config.search.maxResults <= 0) {
      throw new Error('Max results must be positive');
    }

    if (this.config.search.fuzzyMatchThreshold < 0 || this.config.search.fuzzyMatchThreshold > 1) {
      throw new Error('Fuzzy match threshold must be between 0 and 1');
    }

    // Validate recommendation configuration
    if (this.config.recommendations.maxRecommendations <= 0) {
      throw new Error('Max recommendations must be positive');
    }

    if (this.config.recommendations.defaultTimeHours <= 0) {
      throw new Error('Default time hours must be positive');
    }
  }
}

/**
 * Get application configuration instance
 */
export function getAppConfig(): AppConfig {
  return ConfigManager.getInstance().getConfig();
}

/**
 * Initialize configuration with optional config file path
 */
export function initializeConfig(configPath?: string): AppConfig {
  return ConfigManager.getInstance().loadConfig(configPath);
}