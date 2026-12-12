import { createApp } from './app.js';
import { assertConfig, config } from './config/env.js';
import { runMigrations } from './db/migrate.js';

/**
 * Точка входа сервера.
 *
 * 1. Проверяем обязательные переменные окружения (логин/пароль).
 * 2. Применяем миграции (создаём/обновляем схему БД).
 * 3. Поднимаем HTTP-сервер.
 */
assertConfig();
runMigrations();

const app = createApp();

app.listen(config.port, () => {
  console.log(`[server] запущен на http://localhost:${config.port}`);
});
