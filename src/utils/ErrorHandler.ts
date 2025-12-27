/**
 * Comprehensive Error Handling System
 * Provides structured error handling, recovery strategies, and user-friendly error messages
 */

import { getLogger } from './Logger';

/**
 * Application error types
 */
export enum ErrorType {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  DATA_ERROR = 'DATA_ERROR',
  NETWORK_ERROR = 'NETWORK_ERROR',
  FILE_ERROR = 'FILE_ERROR',
  PROCESSING_ERROR = 'PROCESSING_ERROR',
  USER_INPUT_ERROR = 'USER_INPUT_ERROR',
  SYSTEM_ERROR = 'SYSTEM_ERROR',
  CONFIGURATION_ERROR = 'CONFIGURATION_ERROR'
}

/**
 * Application error severity levels
 */
export enum ErrorSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

/**
 * Structured application error
 */
export class AppError extends Error {
  public readonly type: ErrorType;
  public readonly severity: ErrorSeverity;
  public readonly context?: string;
  public readonly metadata?: Record<string, any>;
  public readonly userMessage: string;
  public readonly recoverable: boolean;
  public readonly timestamp: Date;

  constructor(
    message: string,
    type: ErrorType,
    severity: ErrorSeverity = ErrorSeverity.MEDIUM,
    options: {
      context?: string;
      metadata?: Record<string, any>;
      userMessage?: string;
      recoverable?: boolean;
      cause?: Error;
    } = {}
  ) {
    super(message);
    this.name = 'AppError';
    this.type = type;
    this.severity = severity;
    this.context = options.context;
    this.metadata = options.metadata;
    this.userMessage = options.userMessage || this.generateUserMessage();
    this.recoverable = options.recoverable ?? true;
    this.timestamp = new Date();

    // Maintain proper stack trace
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AppError);
    }

    // Chain the cause if provided
    if (options.cause) {
      this.stack += `\nCaused by: ${options.cause.stack}`;
    }
  }

  /**
   * Generate user-friendly error message based on error type
   */
  private generateUserMessage(): string {
    switch (this.type) {
      case ErrorType.VALIDATION_ERROR:
        return 'Please check your input and try again.';
      case ErrorType.DATA_ERROR:
        return 'There was an issue with the temple data. Please try again later.';
      case ErrorType.NETWORK_ERROR:
        return 'Network connection issue. Please check your internet connection.';
      case ErrorType.FILE_ERROR:
        return 'File operation failed. Please check the file path and permissions.';
      case ErrorType.PROCESSING_ERROR:
        return 'Processing failed. Please try again with different input.';
      case ErrorType.USER_INPUT_ERROR:
        return 'Invalid input provided. Please check the format and try again.';
      case ErrorType.SYSTEM_ERROR:
        return 'System error occurred. Please try again later.';
      case ErrorType.CONFIGURATION_ERROR:
        return 'Configuration error. Please check the application settings.';
      default:
        return 'An unexpected error occurred. Please try again.';
    }
  }

  /**
   * Convert error to JSON for logging
   */
  public toJSON(): Record<string, any> {
    return {
      name: this.name,
      message: this.message,
      type: this.type,
      severity: this.severity,
      context: this.context,
      metadata: this.metadata,
      userMessage: this.userMessage,
      recoverable: this.recoverable,
      timestamp: this.timestamp.toISOString(),
      stack: this.stack
    };
  }
}

/**
 * Error recovery strategies
 */
export interface RecoveryStrategy {
  canRecover(error: AppError): boolean;
  recover(error: AppError): Promise<any> | any;
  getRecoveryMessage(): string;
}

/**
 * Default recovery strategy for data errors
 */
export class DataErrorRecovery implements RecoveryStrategy {
  canRecover(error: AppError): boolean {
    return error.type === ErrorType.DATA_ERROR && error.recoverable;
  }

  recover(error: AppError): any {
    // Return empty data structures as fallback
    if (error.context?.includes('temple')) {
      return [];
    }
    if (error.context?.includes('cultural')) {
      return { terms: [], etiquette: [], festivals: [] };
    }
    return null;
  }

  getRecoveryMessage(): string {
    return 'Using fallback data. Some features may be limited.';
  }
}

/**
 * File error recovery strategy
 */
export class FileErrorRecovery implements RecoveryStrategy {
  canRecover(error: AppError): boolean {
    return error.type === ErrorType.FILE_ERROR && error.recoverable;
  }

  recover(error: AppError): any {
    // Suggest alternative file paths or create default files
    return null;
  }

  getRecoveryMessage(): string {
    return 'File operation failed. Please check the file path and try again.';
  }
}

/**
 * Central error handler
 */
export class ErrorHandler {
  private static instance: ErrorHandler;
  private recoveryStrategies: RecoveryStrategy[] = [];
  private logger = getLogger();

  private constructor() {
    // Register default recovery strategies
    this.recoveryStrategies.push(new DataErrorRecovery());
    this.recoveryStrategies.push(new FileErrorRecovery());
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): ErrorHandler {
    if (!ErrorHandler.instance) {
      ErrorHandler.instance = new ErrorHandler();
    }
    return ErrorHandler.instance;
  }

  /**
   * Handle error with logging and recovery attempts
   */
  public async handleError(error: Error | AppError, context?: string): Promise<{
    handled: boolean;
    recovered: boolean;
    recoveryData?: any;
    userMessage: string;
  }> {
    // Convert to AppError if needed
    const appError = error instanceof AppError ? error : this.convertToAppError(error, context);

    // Log the error
    this.logError(appError);

    // Attempt recovery
    const recoveryResult = await this.attemptRecovery(appError);

    return {
      handled: true,
      recovered: recoveryResult.recovered,
      recoveryData: recoveryResult.data,
      userMessage: recoveryResult.recovered ? recoveryResult.message : appError.userMessage
    };
  }

  /**
   * Handle error synchronously (for CLI display)
   */
  public handleErrorSync(error: Error | AppError, context?: string): string {
    const appError = error instanceof AppError ? error : this.convertToAppError(error, context);
    this.logError(appError);
    return appError.userMessage;
  }

  /**
   * Register custom recovery strategy
   */
  public registerRecoveryStrategy(strategy: RecoveryStrategy): void {
    this.recoveryStrategies.push(strategy);
  }

  /**
   * Convert generic error to AppError
   */
  private convertToAppError(error: Error, context?: string): AppError {
    // Determine error type based on error message and context
    let errorType = ErrorType.SYSTEM_ERROR;
    let severity = ErrorSeverity.MEDIUM;

    if (error.message.includes('ENOENT') || error.message.includes('file not found')) {
      errorType = ErrorType.FILE_ERROR;
    } else if (error.message.includes('validation') || error.message.includes('invalid')) {
      errorType = ErrorType.VALIDATION_ERROR;
    } else if (error.message.includes('network') || error.message.includes('connection')) {
      errorType = ErrorType.NETWORK_ERROR;
      severity = ErrorSeverity.HIGH;
    } else if (error.message.includes('processing') || error.message.includes('parse')) {
      errorType = ErrorType.PROCESSING_ERROR;
    }

    return new AppError(
      error.message,
      errorType,
      severity,
      {
        context,
        cause: error,
        metadata: { originalErrorName: error.name }
      }
    );
  }

  /**
   * Log error with appropriate level
   */
  private logError(error: AppError): void {
    const logContext = error.context || 'ERROR_HANDLER';
    
    switch (error.severity) {
      case ErrorSeverity.LOW:
        this.logger.debug(error.message, logContext, error.toJSON());
        break;
      case ErrorSeverity.MEDIUM:
        this.logger.warn(error.message, logContext, error.toJSON());
        break;
      case ErrorSeverity.HIGH:
        this.logger.error(error.message, error, logContext, error.toJSON());
        break;
      case ErrorSeverity.CRITICAL:
        this.logger.error(`CRITICAL ERROR: ${error.message}`, error, logContext, error.toJSON());
        break;
    }
  }

  /**
   * Attempt error recovery using registered strategies
   */
  private async attemptRecovery(error: AppError): Promise<{
    recovered: boolean;
    data?: any;
    message: string;
  }> {
    if (!error.recoverable) {
      return {
        recovered: false,
        message: error.userMessage
      };
    }

    for (const strategy of this.recoveryStrategies) {
      if (strategy.canRecover(error)) {
        try {
          const recoveryData = await strategy.recover(error);
          this.logger.info(`Error recovery successful using ${strategy.constructor.name}`, 'RECOVERY');
          
          return {
            recovered: true,
            data: recoveryData,
            message: strategy.getRecoveryMessage()
          };
        } catch (recoveryError) {
          this.logger.warn(`Recovery strategy ${strategy.constructor.name} failed`, 'RECOVERY', {
            originalError: error.message,
            recoveryError: recoveryError instanceof Error ? recoveryError.message : 'Unknown error'
          });
        }
      }
    }

    return {
      recovered: false,
      message: error.userMessage
    };
  }
}

/**
 * Global error handler instance
 */
export function getErrorHandler(): ErrorHandler {
  return ErrorHandler.getInstance();
}

/**
 * Convenience function to create validation errors
 */
export function createValidationError(message: string, context?: string, metadata?: Record<string, any>): AppError {
  return new AppError(message, ErrorType.VALIDATION_ERROR, ErrorSeverity.LOW, {
    context,
    metadata,
    userMessage: `Validation failed: ${message}`
  });
}

/**
 * Convenience function to create data errors
 */
export function createDataError(message: string, context?: string, metadata?: Record<string, any>): AppError {
  return new AppError(message, ErrorType.DATA_ERROR, ErrorSeverity.MEDIUM, {
    context,
    metadata,
    recoverable: true
  });
}

/**
 * Convenience function to create file errors
 */
export function createFileError(message: string, filePath: string, context?: string): AppError {
  return new AppError(message, ErrorType.FILE_ERROR, ErrorSeverity.MEDIUM, {
    context,
    metadata: { filePath },
    userMessage: `File operation failed: ${message}`
  });
}

/**
 * Convenience function to create processing errors
 */
export function createProcessingError(message: string, context?: string, metadata?: Record<string, any>): AppError {
  return new AppError(message, ErrorType.PROCESSING_ERROR, ErrorSeverity.MEDIUM, {
    context,
    metadata,
    recoverable: true
  });
}