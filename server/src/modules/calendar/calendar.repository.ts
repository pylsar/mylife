import { db } from '../../db/index.js';
import { HttpError } from '../../shared/http.js';
import type { EventListQuery, EventRow } from './calendar.types.js';

/**
 * Репозиторий событий календаря.
 *
 * Весь SQL живёт здесь: сервисный слой не знает про таблицы,
 * а клиент — про snake_case.
 */

/** Список событий, при необходимости ограниченный диапазоном дат. */
export function listEvents(query: EventListQuery): EventRow[] {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (query.from) {
    conditions.push('date(start_at) >= date(?)');
    params.push(query.from);
  }
  if (query.to) {
    conditions.push('date(start_at) <= date(?)');
    params.push(query.to);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return db
    .prepare(`SELECT * FROM events ${where} ORDER BY start_at ASC`)
    .all(...params) as EventRow[];
}

/** Находит событие по id или бросает 404. */
export function findEventById(id: number): EventRow {
  const row = db.prepare('SELECT * FROM events WHERE id = ?').get(id) as EventRow | undefined;
  if (!row) throw new HttpError(404, 'EVENT_NOT_FOUND', `Событие #${id} не найдено`);
  return row;
}

/** Создаёт событие и возвращает его строку. */
export function insertEvent(input: {
  title: string;
  description: string;
  startAt: string;
}): EventRow {
  const result = db
    .prepare(
      `INSERT INTO events (title, description, start_at)
       VALUES (@title, @description, @startAt)`,
    )
    .run(input);
  return findEventById(Number(result.lastInsertRowid));
}

/** Обновляет событие (частично) и возвращает его строку. */
export function updateEvent(
  id: number,
  patch: Partial<{ title: string; description: string; startAt: string }>,
): EventRow {
  findEventById(id); // проверяем существование

  const columns: string[] = [];
  const params: Record<string, unknown> = { id };

  const columnMap: Record<string, string> = {
    title: 'title',
    description: 'description',
    startAt: 'start_at',
  };

  for (const [key, column] of Object.entries(columnMap)) {
    if (patch[key as keyof typeof patch] !== undefined) {
      columns.push(`${column} = @${column}`);
      params[column] = patch[key as keyof typeof patch];
    }
  }

  if (columns.length > 0) {
    columns.push("updated_at = datetime('now')");
    db.prepare(`UPDATE events SET ${columns.join(', ')} WHERE id = @id`).run(params);
  }

  return findEventById(id);
}

/** Удаляет событие. */
export function deleteEvent(id: number): void {
  const result = db.prepare('DELETE FROM events WHERE id = ?').run(id);
  if (result.changes === 0) {
    throw new HttpError(404, 'EVENT_NOT_FOUND', `Событие #${id} не найдено`);
  }
}
