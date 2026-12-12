import { apiRequest } from '~/shared/api/http';
import type { AuthUser, LoginValues } from '../types/auth.types';

/**
 * API модуля «Аутентификация».
 *
 * Пароль уходит на сервер только здесь — при входе. Больше он нигде
 * не хранится и не запрашивается.
 */

/** Войти по логину и паролю. При успехе сервер ставит cookie сессии. */
export function login(values: LoginValues): Promise<AuthUser> {
  return apiRequest<AuthUser>('/auth/login', 'POST', { body: values });
}

/** Выйти (сервер удалит сессию и сбросит cookie). */
export function logout(): Promise<void> {
  return apiRequest<void>('/auth/logout', 'POST');
}

/** Получить текущего пользователя (проверка живой сессии). */
export function fetchMe(): Promise<AuthUser> {
  return apiRequest<AuthUser>('/auth/me');
}
