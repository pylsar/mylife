import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import { db } from '../../db/index.js';
import { config } from '../../config/env.js';
import type { SessionRow } from './auth.types.js';

/**
 * Сервис сессий.
 *
 * Браузер получает случайный токен в httpOnly-cookie. В базе хранится
 * только его SHA-256 хеш — по украденной базе восстановить токен нельзя.
 */

/** Длительность сессии в секундах. */
const SESSION_TTL_SECONDS = config.sessionTtlDays * 24 * 60 * 60;

/** Считает хеш токена (hex). */
function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/**
 * Постоянное по времени сравнение двух строк.
 *
 * Защищает от timing-атак при проверке логина/пароля: сравнение всегда
 * занимает одинаковое время независимо от того, где строки разошлись.
 */
export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  // Длины могут отличаться — сравниваем по хешам фиксированной длины.
  const hashA = createHash('sha256').update(bufA).digest();
  const hashB = createHash('sha256').update(bufB).digest();
  return timingSafeEqual(hashA, hashB);
}

/** Удаляет просроченные сессии. */
export function pruneExpired(): void {
  db.prepare("DELETE FROM sessions WHERE expires_at <= datetime('now')").run();
}

/**
 * Создаёт новую сессию и возвращает её токен (для установки в cookie).
 */
export function createSession(): string {
  pruneExpired();
  const token = randomBytes(32).toString('base64url');
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000)
    .toISOString()
    .replace('T', ' ')
    .slice(0, 19);

  db.prepare('INSERT INTO sessions (token_hash, expires_at) VALUES (?, ?)').run(
    tokenHash,
    expiresAt,
  );
  return token;
}

/** Проверяет токен: существует ли сессия и не истекла ли она. */
export function isSessionValid(token: string | undefined): boolean {
  if (!token) return false;
  const tokenHash = hashToken(token);
  const row = db
    .prepare('SELECT * FROM sessions WHERE token_hash = ?')
    .get(tokenHash) as SessionRow | undefined;
  if (!row) return false;

  const expired = new Date(row.expires_at.replace(' ', 'T') + 'Z').getTime() <= Date.now();
  if (expired) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
    return false;
  }
  return true;
}

/** Удаляет сессию (выход из системы). */
export function destroySession(token: string | undefined): void {
  if (!token) return;
  db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token));
}
