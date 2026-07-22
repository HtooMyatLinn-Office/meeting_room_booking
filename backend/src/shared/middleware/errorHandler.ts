import type { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { ZodError } from 'zod';
import { AppError } from '../errors/AppError';
import { ErrorCode } from '../errors/errorCodes';
import type { ApiErrorResponse } from '../types/api';

function buildErrorResponse(code: string, message: string, details?: unknown): ApiErrorResponse {
  return {
    success: false,
    error: details === undefined ? { code, message } : { code, message, details },
  };
}

function zodMessage(err: ZodError): string {
  const flattened = err.flatten();
  const fieldMessages = Object.entries(flattened.fieldErrors).flatMap(([field, messages]) =>
    (messages ?? []).map((message) => `${field}: ${message}`),
  );
  const all = [...flattened.formErrors, ...fieldMessages];
  if (all.length === 0) {
    return 'Validation failed. Please check your input.';
  }
  if (all.length === 1) {
    return all[0] ?? 'Validation failed. Please check your input.';
  }
  return `Validation failed: ${all.join('; ')}`;
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json(buildErrorResponse(err.code, err.message, err.details));
    return;
  }

  if (err instanceof ZodError) {
    res
      .status(StatusCodes.BAD_REQUEST)
      .json(buildErrorResponse(ErrorCode.VALIDATION_ERROR, zodMessage(err), err.flatten()));
    return;
  }

  console.error('[unhandled]', err);
  res
    .status(StatusCodes.INTERNAL_SERVER_ERROR)
    .json(buildErrorResponse(ErrorCode.INTERNAL_ERROR, 'Internal server error'));
}
