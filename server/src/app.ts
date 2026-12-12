import express, { type Express } from 'express';
import cors from 'cors';
import { config } from './config/env.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { requireAuth } from './modules/auth/auth.middleware.js';
import { todoRouter } from './modules/todo/todo.routes.js';
import { calendarRouter } from './modules/calendar/calendar.routes.js';
import { errorHandler, notFoundHandler } from './shared/error-handler.js';

/**
 * Сборка Express-приложения.
 *
 * Здесь регистрируются middleware, модульные роутеры и обработчики ошибок.
 * Новые модули (календарь, топы) подключаются так же: свой Router + строка
 * app.use('/api', ...). База при этом остаётся одна.
 *
 * Аутентификация: публичны только /api/health и /api/auth/login.
 * Все остальные роуты закрыты middleware requireAuth.
 */
export function createApp(): Express {
  const app = express();

  // CORS строго с адреса клиента и с поддержкой cookie (credentials).
  app.use(
    cors({
      origin: config.corsOrigin,
      credentials: true,
    }),
  );
  app.use(express.json());

  // Проверка живости сервера — публичная.
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', env: config.nodeEnv });
  });

  // Публичные роуты аутентификации (login) + защищённые (logout, me).
  app.use('/api', authRouter);

  // Все прикладные роуты требуют валидную сессию.
  app.use('/api', requireAuth, todoRouter);
  app.use('/api', requireAuth, calendarRouter);

  // Обработчики ошибок должны идти последними.
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
