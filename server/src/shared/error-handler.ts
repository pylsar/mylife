import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { HttpError, type ApiError } from './http.js';

/**
 * Обработчик «не найдено» — вызывается, если ни один роут не совпал.
 */
export function notFoundHandler(_req: Request, res: Response): void {
  const body: ApiError = { code: 'NOT_FOUND', message: 'Ресурс не найден' };
  res.status(404).json(body);
}

/**
 * Глобальный обработчик ошибок.
 *
 * Приводит любые исключения к единому формату ApiError:
 *  - HttpError     -> свои status/code/details;
 *  - ZodError      -> 400 с деталями валидации;
 *  - прочее        -> 500 Internal Server Error.
 */
export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (error instanceof HttpError) {
    const body: ApiError = { code: error.code, message: error.message, details: error.details };
    res.status(error.status).json(body);
    return;
  }

  if (error instanceof ZodError) {
    const body: ApiError = {
      code: 'VALIDATION_ERROR',
      message: 'Ошибка валидации данных',
      details: error.issues,
    };
    res.status(400).json(body);
    return;
  }

  console.error('[error]', error);
  const body: ApiError = { code: 'INTERNAL_ERROR', message: 'Внутренняя ошибка сервера' };
  res.status(500).json(body);
}
