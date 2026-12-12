/**
 * Типы модуля «Аутентификация» (сервер).
 */

/** Строка таблицы sessions. */
export interface SessionRow {
  token_hash: string;
  created_at: string;
  expires_at: string;
}

/** Публичная информация о текущем пользователе (отдаётся клиенту). */
export interface AuthUserDto {
  /** Логин вошедшего пользователя. */
  login: string;
}
