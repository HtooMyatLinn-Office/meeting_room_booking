import { StatusCodes } from 'http-status-codes';
import { ErrorCode } from './errorCodes';

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: ErrorCode;
  readonly details?: unknown;
  readonly isOperational: boolean;

  constructor(
    message: string,
    options: {
      statusCode?: number;
      code?: ErrorCode;
      details?: unknown;
      isOperational?: boolean;
    } = {},
  ) {
    super(message);
    this.name = 'AppError';
    this.statusCode = options.statusCode ?? StatusCodes.BAD_REQUEST;
    this.code = options.code ?? ErrorCode.VALIDATION_ERROR;
    this.details = options.details;
    this.isOperational = options.isOperational ?? true;
    Error.captureStackTrace?.(this, this.constructor);
  }

  static unauthorized(message = 'Authentication required'): AppError {
    return new AppError(message, {
      statusCode: StatusCodes.UNAUTHORIZED,
      code: ErrorCode.UNAUTHORIZED,
    });
  }

  static forbidden(message = 'You do not have permission to perform this action'): AppError {
    return new AppError(message, {
      statusCode: StatusCodes.FORBIDDEN,
      code: ErrorCode.FORBIDDEN,
    });
  }

  static notFound(message = 'Resource not found'): AppError {
    return new AppError(message, {
      statusCode: StatusCodes.NOT_FOUND,
      code: ErrorCode.NOT_FOUND,
    });
  }

  static validation(message: string, details?: unknown): AppError {
    return new AppError(message, {
      statusCode: StatusCodes.BAD_REQUEST,
      code: ErrorCode.VALIDATION_ERROR,
      details,
    });
  }

  static conflict(message: string, details?: unknown): AppError {
    return new AppError(message, {
      statusCode: StatusCodes.CONFLICT,
      code: ErrorCode.CONFLICT,
      details,
    });
  }

  static bookingOverlap(message: string, details?: unknown): AppError {
    return new AppError(message, {
      statusCode: StatusCodes.CONFLICT,
      code: ErrorCode.BOOKING_OVERLAP,
      details,
    });
  }
}
