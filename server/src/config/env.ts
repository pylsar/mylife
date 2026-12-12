import 'node:process';

/**
 * Централизованная конфигурация сервера.
 *
 * Значения берутся из переменных окружения (см. .env.example).
 * Здесь же задаются безопасные дефолты для локальной разработки.
 */
export const config = {
  /** Порт HTTP-сервера. */
  port: Number(process.env.PORT ?? 3001),

  /** Абсолютный путь к файлу базы данных SQLite. */
  dbPath: process.env.DB_PATH ?? './data/mylife.db',

  /** Разрешённый источник для CORS (адрес Nuxt-клиента). */
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',

  /** Режим работы: development | production | test. */
  nodeEnv: process.env.NODE_ENV ?? 'development',
} as const;
