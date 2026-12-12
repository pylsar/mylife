-- Миграция 003: таблица событий календаря.
--
-- events — события календаря: название, описание и время начала.
-- start_at хранится как локальное «настенное» дата-время ('YYYY-MM-DD HH:MM:SS'),
-- то есть ровно то, что выбрал пользователь, без пересчёта часовых поясов.

CREATE TABLE IF NOT EXISTS events (
  id          INTEGER PRIMARY KEY AUTOINCREMENT, -- номер события
  title       TEXT    NOT NULL,                  -- название
  description TEXT    NOT NULL DEFAULT '',       -- описание
  start_at    TEXT    NOT NULL,                  -- дата и время начала (локальное)
  created_at  TEXT    NOT NULL DEFAULT (datetime('now')), -- дата создания
  updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))  -- дата изменения
);

CREATE INDEX IF NOT EXISTS idx_events_start_at ON events (start_at);
