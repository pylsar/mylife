import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from './index.js';

/**
 * Простой раннер миграций.
 *
 * Читает SQL-файлы из папки migrations в алфавитном порядке,
 * применяет те, что ещё не были применены, и фиксирует их в
 * служебной таблице schema_migrations. Это позволяет безопасно
 * добавлять новые миграции (например, под календарь и топы)
 * без пересоздания базы.
 */

const __dirname = dirname(fileURLToPath(import.meta.url));
const migrationsDir = join(__dirname, 'migrations');

/** Создаёт служебную таблицу для учёта применённых миграций. */
function ensureMigrationsTable(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name       TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

/** Возвращает набор имён уже применённых миграций. */
function getAppliedMigrations(): Set<string> {
  const rows = db.prepare('SELECT name FROM schema_migrations').all() as { name: string }[];
  return new Set(rows.map((row) => row.name));
}

/** Применяет все новые миграции из папки migrations. */
export function runMigrations(): void {
  ensureMigrationsTable();
  const applied = getAppliedMigrations();

  const files = readdirSync(migrationsDir)
    .filter((file) => file.endsWith('.sql'))
    .sort();

  const markApplied = db.prepare('INSERT INTO schema_migrations (name) VALUES (?)');

  for (const file of files) {
    if (applied.has(file)) continue;

    const sql = readFileSync(join(migrationsDir, file), 'utf-8');
    // Транзакция: либо миграция применяется целиком, либо не применяется вовсе.
    const applyMigration = db.transaction(() => {
      db.exec(sql);
      markApplied.run(file);
    });

    applyMigration();
    console.log(`[db] миграция применена: ${file}`);
  }
}
