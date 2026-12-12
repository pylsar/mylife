import { createApp } from './app.js';
import { config } from './config/env.js';
import { runMigrations } from './db/migrate.js';

/**
 * Точка входа сервера.
 *
 * 1. Применяем миграции (создаём/обновляем схему БД).
 * 2. Поднимаем HTTP-сервер.
 */
runMigrations();

const app = createApp();

app.listen(config.port, () => {
  console.log(`[server] запущен на http://localhost:${config.port}`);
});
