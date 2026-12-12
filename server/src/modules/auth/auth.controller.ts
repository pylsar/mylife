import type { Request, Response } from 'express';
import { config } from '../../config/env.js';
import { verifyCredentials } from './auth.service.js';
import { createSession, destroySession } from './session.service.js';
import { getSessionToken, SESSION_COOKIE } from './auth.middleware.js';
import { loginSchema } from './auth.schema.js';
import type { AuthUserDto } from './auth.types.js';

/**
 * Контроллеры модуля «Аутентификация».
 */

/** Опции cookie сессии. */
function sessionCookieOptions(maxAgeSeconds?: number) {
  return {
    httpOnly: true, // недоступна для JS (защита от XSS)
    secure: config.cookieSecure, // только по HTTPS в проде
    sameSite: 'lax' as const, // базовая защита от CSRF
    path: '/',
    maxAge: maxAgeSeconds, // для выхода — 0
  };
}

/** POST /api/auth/login — вход по логину и паролю. */
export function login(req: Request, res: Response): void {
  const { login, password } = loginSchema.parse(req.body);

  if (!verifyCredentials(login, password)) {
    // Не раскрываем, что именно неверно (логин или пароль).
    res.status(401).json({ code: 'INVALID_CREDENTIALS', message: 'Неверный логин или пароль' });
    return;
  }

  const token = createSession();
  res.cookie(SESSION_COOKIE, token, sessionCookieOptions(config.sessionTtlDays * 24 * 60 * 60 * 1000));
  const user: AuthUserDto = { login };
  res.json(user);
}

/** POST /api/auth/logout — выход. */
export function logout(req: Request, res: Response): void {
  destroySession(getSessionToken(req));
  res.cookie(SESSION_COOKIE, '', sessionCookieOptions(0));
  res.status(204).end();
}

/** GET /api/auth/me — текущий пользователь (если сессия валидна). */
export function me(_req: Request, res: Response): void {
  // Роут защищён requireAuth, значит сессия валидна.
  const user: AuthUserDto = { login: config.authLogin };
  res.json(user);
}
