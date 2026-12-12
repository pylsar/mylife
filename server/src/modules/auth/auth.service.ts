import { config } from '../../config/env.js';
import { safeEqual } from './session.service.js';

/**
 * Сервис аутентификации.
 *
 * Проверяет логин/пароль, пришедшие от клиента, против значений из .env.
 * Сами значения .env наружу никогда не отдаются — только вердикт «верно/нет».
 */

/**
 * Проверяет учётные данные.
 *
 * Сравнение постоянное по времени, чтобы нельзя было подобрать логин/пароль
 * по разнице во времени ответа.
 */
export function verifyCredentials(login: string, password: string): boolean {
  // Оба сравнения выполняем всегда (без раннего выхода), чтобы время ответа
  // не зависело от того, угадан ли логин.
  const loginOk = safeEqual(login, config.authLogin);
  const passwordOk = safeEqual(password, config.authPassword);
  return loginOk && passwordOk;
}
