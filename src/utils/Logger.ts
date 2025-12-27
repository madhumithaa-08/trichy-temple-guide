/**
 * Comprehensive Logging System
 * Provides structured logging with multiple output targets and log levels
 */

import * as fs from 'fs';
import * as path from 'path';
import { AppConfig } from '../config/AppConfig';

/**
 * Log levels in order of severity
 */
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3
}

/**
 * Log entry interface
 */
export interface LogEntry {
  timestamp: Date;
  level: LogLevel;
  message: string;
  context?: string;
  metadata?: Record<string, any>;
  error?: Error;
}

/**
 * Logger class with configurable output targets
 */
export class Logger {
  private static instance: Logger;
  private config: AppConfig['logging'];
  private logFilePath?: string;

  private constructor(config: AppConfig['logging']) {
    this.config = config;
    this.logFilePath = config.logFilePath;
    
    // Ensure log directory exists if file logging is enabled
    if (config.enableFileOutput && this.logFilePath) {
      const logDir = path.dirname(this.logFilePath);
      if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
      }
    }
  }

  /**
   * Initialize logger with configuration
   */
  public static initialize(config: AppConfig['logging']): Logger {
    Logger.instance = new Logger(config);
    return Logger.instance;
  }

  /**
   * Get logger instance
   */
  public static getInstance(): Logger {
    if (!Logger.instance) {
      throw new Error('Logger not initialized. Call Logger.initialize() first.');
    }
    return Logger.instance;
  }

  /**
   * Log debug message
   */
  public debug(message: string, context?: string, metadata?: Record<string, any>): void {
    this.log(LogLevel.DEBUG, message, context, metadata);
  }

  /**
   * Log info message
   */
  public info(message: string, context?: string, metadata?: Record<string, any>): void {
    this.log(LogLevel.INFO, message, context, metadata);
  }

  /**
   * Log warning message
   */
  public warn(message: string, context?: string, metadata?: Record<string, any>): void {
    this.log(LogLevel.WARN, message, context, metadata);
  }

  /**
   * Log error message
   */
  public error(message: string, error?: Error, context?: string, metadata?: Record<string, any>): void {
    this.log(LogLevel.ERROR, message, context, metadata, error);
  }

  /**
   * Log application startup
   */
  public logStartup(appName: string, version: string): void {
    this.info(`Starting ${appName} v${version}`, 'STARTUP');
  }

  /**
   * Log application shutdown
   */
  public logShutdown(appName: string): void {
    this.info(`Shutting down ${appName}`, 'SHUTDOWN');
  }

  /**
   * Log user action
   */
  public logUserAction(action: string, details?: Record<string, any>): void {
    this.info(`User action: ${action}`, 'USER_ACTION', details);
  }

  /**
   * Log performance metrics
   */
  public logPerformance(operation: string, duration: number, metadata?: Record<string, any>): void {
    this.info(`Performance: ${operation} completed in ${duration}ms`, 'PERFORMANCE', {
      operation,
      duration,
      ...metadata
    });
  }

  /**
   * Core logging method
   */
  private log(level: LogLevel, message: string, context?: string, metadata?: Record<string, any>, error?: Error): void {
    // Check if log level meets threshold
    const configLevel = this.getLogLevelFromString(this.config.level);
    if (level < configLevel) {
      return;
    }

    const logEntry: LogEntry = {
      timestamp: new Date(),
      level,
      message,
      context,
      metadata,
      error
    };

    // Output to console if enabled
    if (this.config.enableConsoleOutput) {
      this.writeToConsole(logEntry);
    }

    // Output to file if enabled
    if (this.config.enableFileOutput && this.logFilePath) {
      this.writeToFile(logEntry);
    }
  }

  /**
   * Write log entry to console with formatting
   */
  private writeToConsole(entry: LogEntry): void {
    const timestamp = entry.timestamp.toISOString();
    const levelStr = LogLevel[entry.level].padEnd(5);
    const context = entry.context ? `[${entry.context}] ` : '';
    const message = `${timestamp} ${levelStr} ${context}${entry.message}`;

    // Add color coding based on level
    switch (entry.level) {
      case LogLevel.DEBUG:
        console.log(`\x1b[36m${message}\x1b[0m`); // Cyan
        break;
      case LogLevel.INFO:
        console.log(`\x1b[32m${message}\x1b[0m`); // Green
        break;
      case LogLevel.WARN:
        console.warn(`\x1b[33m${message}\x1b[0m`); // Yellow
        break;
      case LogLevel.ERROR:
        console.error(`\x1b[31m${message}\x1b[0m`); // Red
        break;
    }

    // Log metadata if present
    if (entry.metadata) {
      console.log(`\x1b[90m  Metadata: ${JSON.stringify(entry.metadata, null, 2)}\x1b[0m`);
    }

    // Log error details if present
    if (entry.error) {
      console.error(`\x1b[31m  Error: ${entry.error.message}\x1b[0m`);
      if (entry.error.stack) {
        console.error(`\x1b[90m  Stack: ${entry.error.stack}\x1b[0m`);
      }
    }
  }

  /**
   * Write log entry to file
   */
  private writeToFile(entry: LogEntry): void {
    if (!this.logFilePath) return;

    try {
      const logLine = this.formatLogEntry(entry);
      fs.appendFileSync(this.logFilePath, logLine + '\n', 'utf8');
    } catch (error) {
      // Fallback to console if file writing fails
      console.error('Failed to write to log file:', error);
    }
  }

  /**
   * Format log entry for file output
   */
  private formatLogEntry(entry: LogEntry): string {
    const timestamp = entry.timestamp.toISOString();
    const level = LogLevel[entry.level];
    const context = entry.context ? `[${entry.context}] ` : '';
    
    let logLine = `${timestamp} ${level} ${context}${entry.message}`;
    
    if (entry.metadata) {
      logLine += ` | Metadata: ${JSON.stringify(entry.metadata)}`;
    }
    
    if (entry.error) {
      logLine += ` | Error: ${entry.error.message}`;
      if (entry.error.stack) {
        logLine += ` | Stack: ${entry.error.stack.replace(/\n/g, ' ')}`;
      }
    }
    
    return logLine;
  }

  /**
   * Convert string log level to enum
   */
  private getLogLevelFromString(level: string): LogLevel {
    switch (level.toLowerCase()) {
      case 'debug': return LogLevel.DEBUG;
      case 'info': return LogLevel.INFO;
      case 'warn': return LogLevel.WARN;
      case 'error': return LogLevel.ERROR;
      default: return LogLevel.INFO;
    }
  }
}

/**
 * Global logger instance getter
 */
export function getLogger(): Logger {
  return Logger.getInstance();
}

/**
 * Initialize logger with configuration
 */
export function initializeLogger(config: AppConfig['logging']): Logger {
  return Logger.initialize(config);
}