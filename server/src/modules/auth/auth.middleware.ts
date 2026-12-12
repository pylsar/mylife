import type { NextFunction, Request, Response } from 'express';
import { parse as parseCookie } from 'cookie';
import { HttpError } from '../../shared/http.js';
import { isSessionValid } from './session.service.js';

/**
 * Middleware аутентификации.
 *
 * Вешается на все защищённые роуты. Пропускает запрос только если в cookie
 * есть валидная (не просроченная) сессия. Иначе — 401.
 */

/** Имя cookie с токеном сессии. */
export const SESSION_COOKIE = 'mylife_session';

/** Достаёт токен сессии из заголовка Cookie. */
export function getSessionToken(req: Request): string | undefined {
  const header = req.headers.cookie;
  if (!header) return undefined;
  return parseCookie(header)[SESSION_COOKIE];
}

/**
 * Требует валидную сессию. Используется как middleware на защищённых роутах.
 */
export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  if (!isSessionValid(getSessionToken(req))) {
    next(new HttpError(401, 'UNAUTHORIZED', 'Требуется вход в систему'));
    return;
  }
  next();
}
