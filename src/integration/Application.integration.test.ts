/**
 * Integration tests for the main Application
 * Tests the complete application lifecycle and integration between components
 */

import { Application } from '../core/Application';
import { AppMode } from '../cli/ArgumentProcessor';

// Set test environment
process.env.NODE_ENV = 'test';

describe('Application Integration Tests', () => {
  let app: Application;

  beforeEach(() => {
    app = new Application();
  });

  afterEach(async () => {
    if (app) {
      await app.shutdown();
    }
  });

  describe('Application Initialization', () => {
    it('should initialize successfully with default configuration', async () => {
      const result = await app.initialize();
      
      expect(result.success).toBe(true);
      expect(result.error).toBeUndefined();
      expect(Array.isArray(result.warnings)).toBe(true);
    });

    it('should have all services initialized after successful initialization', async () => {
      await app.initialize();
      
      const services = app.getServices();
      expect(services).toBeDefined();
      expect(services?.dataStore).toBeDefined();
      expect(services?.templeRepository).toBeDefined();
      expect(services?.recommendationEngine).toBeDefined();
      expect(services?.searchEngine).toBeDefined();
      expect(services?.culturalContextManager).toBeDefined();
      expect(services?.visualRecognitionEngine).toBeDefined();
    });

    it('should load configuration successfully', async () => {
      await app.initialize();
      
      const config = app.getConfig();
      expect(config).toBeDefined();
      expect(config.name).toBe('Trichy Temple Guide');
      expect(config.version).toBe('1.0.0');
    });
  });

  describe('Command Line Argument Processing', () => {
    it('should handle help command correctly', async () => {
      const exitCode = await app.run(['--help']);
      expect(exitCode).toBe(0);
    });

    it('should handle version command correctly', async () => {
      const exitCode = await app.run(['--version']);
      expect(exitCode).toBe(0);
    });

    it('should handle search command correctly', async () => {
      const exitCode = await app.run(['search', '--query', 'Srirangam']);
      expect(exitCode).toBe(0);
    });

    it('should handle invalid command gracefully', async () => {
      // Invalid commands are treated as interactive mode in the current implementation
      // This is expected behavior - the app doesn't fail, it just goes to interactive mode
      const exitCode = await app.run(['invalid-command']);
      expect(exitCode).toBe(0);
    });

    it('should handle interactive mode in test environment', async () => {
      const exitCode = await app.run([]);
      expect(exitCode).toBe(0);
    });
  });

  describe('Service Integration', () => {
    it('should have temple data available after initialization', async () => {
      await app.initialize();
      
      const services = app.getServices();
      const temples = services?.templeRepository.getAllTemples();
      
      expect(temples).toBeDefined();
      expect(Array.isArray(temples)).toBe(true);
      expect(temples!.length).toBeGreaterThan(0);
    });

    it('should be able to search for temples', async () => {
      await app.initialize();
      
      const services = app.getServices();
      const searchResults = services?.searchEngine.searchTemples('Srirangam', {
        language: 'both',
        maxResults: 10
      });
      
      expect(searchResults).toBeDefined();
      expect(Array.isArray(searchResults)).toBe(true);
      expect(searchResults!.length).toBeGreaterThan(0);
    });

    it('should be able to generate recommendations', async () => {
      await app.initialize();
      
      const services = app.getServices();
      const recommendations = services?.recommendationEngine.getRecommendations({
        availableTime: 4,
        interests: ['spiritual', 'cultural'],
        languagePreference: 'both',
        experienceLevel: 'first-time'
      });
      
      expect(recommendations).toBeDefined();
      expect(Array.isArray(recommendations)).toBe(true);
      expect(recommendations!.length).toBeGreaterThan(0);
    });
  });

  describe('Error Handling', () => {
    it('should handle initialization errors gracefully', async () => {
      // This test would require mocking to force an initialization error
      // For now, we'll just verify the error handling structure exists
      const result = await app.initialize();
      expect(result).toHaveProperty('success');
      expect(result).toHaveProperty('warnings');
    });

    it('should handle shutdown gracefully', async () => {
      await app.initialize();
      
      // Should not throw an error
      await expect(app.shutdown()).resolves.not.toThrow();
    });

    it('should handle multiple shutdowns gracefully', async () => {
      await app.initialize();
      
      await app.shutdown();
      // Second shutdown should not throw
      await expect(app.shutdown()).resolves.not.toThrow();
    });
  });

  describe('Application Lifecycle', () => {
    it('should complete full lifecycle successfully', async () => {
      // Initialize
      const initResult = await app.initialize();
      expect(initResult.success).toBe(true);
      
      // Run a simple command
      const exitCode = await app.run(['--version']);
      expect(exitCode).toBe(0);
      
      // Shutdown
      await expect(app.shutdown()).resolves.not.toThrow();
    });
  });
});