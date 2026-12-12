import express, { type Express } from 'express';
import cors from 'cors';
import { config } from './config/env.js';
import { todoRouter } from './modules/todo/todo.routes.js';
import { calendarRouter } from './modules/calendar/calendar.routes.js';
import { errorHandler, notFoundHandler } from './shared/error-handler.js';

/**
 * Сборка Express-приложения.
 *
 * Здесь регистрируются middleware, модульные роутеры и обработчики ошибок.
 * Новые модули (календарь, топы) подключаются так же: свой Router + строка
 * app.use('/api', ...). База при этом остаётся одна.
 */
export function createApp(): Express {
  const app = express();

  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json());

  // Проверка живости сервера.
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', env: config.nodeEnv });
  });

  // Модульные роутеры.
  app.use('/api', todoRouter);
  app.use('/api', calendarRouter);

  // Обработчики ошибок должны идти последними.
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
