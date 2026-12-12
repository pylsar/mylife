import 'node:process';

/**
 * Централизованная конфигурация сервера.
 *
 * Значения берутся из переменных окружения (см. .env.example).
 * Секретов (логин/пароль) в коде НЕТ — они задаются только в .env,
 * который не попадает в репозиторий. При отсутствии обязательных
 * переменных сервер падает при старте (fail-fast), чтобы не работать
 * с небезопасными значениями по умолчанию.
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

  /** Логин для входа. Только из .env, на клиент не попадает. */
  authLogin: process.env.AUTH_LOGIN ?? '',

  /** Пароль для входа. Только из .env, на клиент не попадает. */
  authPassword: process.env.AUTH_PASSWORD ?? '',

  /** Сколько дней живёт сессия (вход «запоминается»). */
  sessionTtlDays: Number(process.env.SESSION_TTL_DAYS ?? 30),

  /**
   * Флаг Secure для cookie сессии.
   * В проде включаем (cookie только по HTTPS), локально — выключаем.
   * Можно переопределить через COOKIE_SECURE=true|false.
   */
  cookieSecure:
    process.env.COOKIE_SECURE !== undefined
      ? process.env.COOKIE_SECURE === 'true'
      : (process.env.NODE_ENV ?? 'development') === 'production',
} as const;

/** Режим production. */
export const isProduction = config.nodeEnv === 'production';

/**
 * Проверяет обязательные переменные окружения при старте.
 * Вызывается из точки входа — до подъёма сервера.
 */
export function assertConfig(): void {
  const missing: string[] = [];
  if (!config.authLogin) missing.push('AUTH_LOGIN');
  if (!config.authPassword) missing.push('AUTH_PASSWORD');

  if (missing.length > 0) {
    throw new Error(
      `Не заданы обязательные переменные окружения: ${missing.join(', ')}. ` +
        'Скопируйте server/.env.example в server/.env и заполните их.',
    );
  }
}
