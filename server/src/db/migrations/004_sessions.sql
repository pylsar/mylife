-- Миграция 004: сессии для аутентификации.
--
-- sessions — активные сессии. Хранится только ХЕШ токена (sha256), а не сам
-- токен: если база утечёт, украсть живую сессию по ней нельзя. Токен знает
-- лишь браузер (в httpOnly-cookie).
--
-- expires_at — момент истечения сессии (UTC). Просроченные сессии удаляются.

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT    PRIMARY KEY,                  -- sha256(токен) в hex
  created_at TEXT    NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT    NOT NULL                      -- дата-время истечения (UTC)
);

CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions (expires_at);
