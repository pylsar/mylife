-- Миграция 001: начальная схема для модуля TODO.
--
-- Таблицы:
--   todos     — сами задачи;
--   tags      — справочник тегов (уникальное имя);
--   todo_tags — связь many-to-many между задачами и тегами.

CREATE TABLE IF NOT EXISTS todos (
  id          INTEGER PRIMARY KEY AUTOINCREMENT, -- номер задачи
  title       TEXT    NOT NULL,                  -- название
  description TEXT    NOT NULL DEFAULT '',       -- описание
  comment     TEXT    NOT NULL DEFAULT '',       -- комментарий
  priority    TEXT    NOT NULL DEFAULT 'medium'  -- приоритет: low | medium | high
              CHECK (priority IN ('low', 'medium', 'high')),
  completed   INTEGER NOT NULL DEFAULT 0         -- 0 = активна, 1 = выполнена
              CHECK (completed IN (0, 1)),
  created_at  TEXT    NOT NULL DEFAULT (datetime('now')), -- дата создания (UTC)
  updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))  -- дата редактирования (UTC)
);

CREATE TABLE IF NOT EXISTS tags (
  id   INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS todo_tags (
  todo_id INTEGER NOT NULL,
  tag_id  INTEGER NOT NULL,
  PRIMARY KEY (todo_id, tag_id),
  FOREIGN KEY (todo_id) REFERENCES todos (id) ON DELETE CASCADE,
  FOREIGN KEY (tag_id)  REFERENCES tags (id)  ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_todos_created_at ON todos (created_at);
CREATE INDEX IF NOT EXISTS idx_todos_priority   ON todos (priority);
