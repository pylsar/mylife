import { z } from 'zod';

/**
 * Zod-схемы модуля «Аутентификация».
 */

/** Схема входа. */
export const loginSchema = z.object({
  login: z.string().trim().min(1, 'Логин обязателен').max(100),
  password: z.string().min(1, 'Пароль обязателен').max(200),
});

export type LoginInput = z.infer<typeof loginSchema>;
