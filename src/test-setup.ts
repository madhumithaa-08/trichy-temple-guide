/**
 * Jest test setup configuration
 * This file is run before each test suite
 */

// Configure fast-check for property-based testing
import fc from 'fast-check';

// Set default number of runs for property tests to 100 as specified in design
fc.configureGlobal({
  numRuns: 100,
  verbose: false,
});

// Global test timeout
jest.setTimeout(10000);

// Mock console methods in tests to reduce noise
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};