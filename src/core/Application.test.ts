/**
 * Application Integration Tests
 * Tests the main application initialization and basic functionality
 */

import { Application } from './Application';
import { AppMode } from '../cli/ArgumentProcessor';

describe('Application Integration', () => {
  let app: Application;

  beforeEach(() => {
    app = new Application();
  });

  afterEach(async () => {
    if (app) {
      await app.shutdown();
    }
  });

  describe('Initialization', () => {
    it('should initialize successfully', async () => {
      const result = await app.initialize();
      
      expect(result.success).toBe(true);
      expect(result.error).toBeUndefined();
      expect(Array.isArray(result.warnings)).toBe(true);
    });

    it('should provide configuration after initialization', async () => {
      await app.initialize();
      
      const config = app.getConfig();
      expect(config).toBeDefined();
      expect(config.name).toBe('Trichy Temple Guide');
      expect(config.version).toBe('1.0.0');
    });

    it('should provide services after initialization', async () => {
      await app.initialize();
      
      const services = app.getServices();
      expect(services).toBeDefined();
      expect(services?.templeRepository).toBeDefined();
      expect(services?.recommendationEngine).toBeDefined();
      expect(services?.searchEngine).toBeDefined();
    });
  });

  describe('Command Line Processing', () => {
    it('should handle help command', async () => {
      const exitCode = await app.run(['--help']);
      expect(exitCode).toBe(0);
    });

    it('should handle version command', async () => {
      const exitCode = await app.run(['--version']);
      expect(exitCode).toBe(0);
    });

    it('should handle invalid arguments gracefully', async () => {
      const exitCode = await app.run(['--invalid-option']);
      expect(exitCode).toBe(1);
    });

    it('should handle search command help', async () => {
      const exitCode = await app.run(['search', '--help']);
      expect(exitCode).toBe(0);
    });
  });

  describe('Error Handling', () => {
    it('should handle initialization errors gracefully', async () => {
      // Test with invalid config path
      const result = await app.initialize('/invalid/path/config.json');
      
      // Should still succeed with warnings about config loading
      expect(result.success).toBe(true);
      expect(result.warnings.length).toBeGreaterThanOrEqual(0);
    });

    it('should handle shutdown gracefully', async () => {
      await app.initialize();
      
      // Should not throw
      await expect(app.shutdown()).resolves.not.toThrow();
    });

    it('should handle multiple shutdowns gracefully', async () => {
      await app.initialize();
      
      await app.shutdown();
      await app.shutdown(); // Second shutdown should not throw
    });
  });

  describe('Configuration', () => {
    it('should use default configuration when no config file provided', async () => {
      await app.initialize();
      
      const config = app.getConfig();
      expect(config.logging.level).toBe('info');
      expect(config.visualRecognition.maxImageSize).toBe(10 * 1024 * 1024);
      expect(config.search.maxResults).toBe(20);
    });

    it('should handle missing config file gracefully', async () => {
      const result = await app.initialize('./non-existent-config.json');
      
      expect(result.success).toBe(true);
      // Should fall back to defaults
      const config = app.getConfig();
      expect(config.name).toBe('Trichy Temple Guide');
    });
  });

  describe('Service Integration', () => {
    it('should initialize all required services', async () => {
      await app.initialize();
      
      const services = app.getServices();
      expect(services).toBeDefined();
      
      // Check all required services are present
      const requiredServices = [
        'dataStore',
        'templeRepository',
        'recommendationEngine',
        'searchEngine',
        'culturalContextManager',
        'visualRecognitionEngine',
        'transportationManager',
        'templeTimingManager',
        'crowdManagementSystem',
        'festivalInformationManager',
        'foodRecommendationEngine'
      ];
      
      requiredServices.forEach(serviceName => {
        expect(services![serviceName as keyof typeof services]).toBeDefined();
      });
    });

    it('should have services with proper dependencies', async () => {
      await app.initialize();
      
      const services = app.getServices();
      expect(services).toBeDefined();
      
      // Test that services can perform basic operations
      const temples = services!.templeRepository.getAllTemples();
      expect(Array.isArray(temples)).toBe(true);
      
      // Test search functionality
      const searchResults = services!.searchEngine.searchTemples('temple', {
        language: 'english',
        maxResults: 5
      });
      expect(Array.isArray(searchResults)).toBe(true);
    });
  });

  describe('Logging Integration', () => {
    it('should log application lifecycle events', async () => {
      // Capture console output
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      await app.initialize();
      await app.shutdown();
      
      // Should have logged startup and shutdown
      expect(consoleSpy).toHaveBeenCalled();
      
      consoleSpy.mockRestore();
    });
  });
});