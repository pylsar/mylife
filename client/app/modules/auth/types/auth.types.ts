/**
 * Типы модуля «Аутентификация» (клиент).
 */

/** Текущий пользователь (то, что отдаёт сервер — без пароля). */
export interface AuthUser {
  login: string;
}

/** Данные формы входа. */
export interface LoginValues {
  login: string;
  password: string;
}
