/**
 * Main entry point for the Trichy Temple Guide application
 */

// Export all public interfaces and types
export * from './models';
export * from './services';
export * from './repositories';
export * from './cli';
export * from './data';
export * from './config/AppConfig';
export * from './utils/Logger';
export * from './utils/ErrorHandler';
export * from './core/Application';

import { Application } from './core/Application';

/**
 * Application entry point
 * Initializes and runs the Trichy Temple Guide application
 */
export async function main(): Promise<number> {
  const app = new Application();
  
  try {
    // Run the application with command-line arguments
    const exitCode = await app.run();
    
    // Graceful shutdown
    await app.shutdown();
    
    return exitCode;
  } catch (error) {
    console.error('Fatal application error:', error instanceof Error ? error.message : 'Unknown error');
    
    // Attempt graceful shutdown even on error
    try {
      await app.shutdown();
    } catch (shutdownError) {
      console.error('Error during shutdown:', shutdownError instanceof Error ? shutdownError.message : 'Unknown error');
    }
    
    return 1;
  }
}

// Call main function if this file is run directly
if (require.main === module) {
  main().then(exitCode => {
    process.exit(exitCode);
  }).catch(error => {
    console.error('Unhandled error in main:', error);
    process.exit(1);
  });
}