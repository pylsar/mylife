import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { config } from '../config/env.js';

/**
 * Единственное подключение к базе данных SQLite на всё приложение.
 *
 * SQLite — это один файл на диске. Отдельная база под каждый модуль
 * (todo, календарь и т.д.) НЕ нужна: разные сущности живут в разных
 * таблицах одной базы.
 */

// Гарантируем существование папки для файла БД (например, ./data).
const absoluteDbPath = resolve(process.cwd(), config.dbPath);
mkdirSync(dirname(absoluteDbPath), { recursive: true });

export const db = new Database(absoluteDbPath);

// WAL-режим даёт лучшую производительность при чтении/записи,
// а foreign_keys включает проверку внешних ключей (по умолчанию в SQLite выключена).
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
