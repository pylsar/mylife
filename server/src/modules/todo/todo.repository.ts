import { db } from '../../db/index.js';
import { HttpError } from '../../shared/http.js';
import type { TodoPriority, TodoRow, TodoListQuery, TagRow } from './todo.types.js';

/**
 * Репозиторий задач и тегов.
 *
 * Весь SQL живёт здесь: сервисный слой не знает про таблицы, а клиент —
 * про snake_case и хранение completed как 0/1.
 */

/** Приоритеты в порядке возрастания — для сортировки по важности. */
const PRIORITY_ORDER = "CASE priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END";

/** Соответствие публичных имён сортировки и реальных колонок БД. */
const SORT_COLUMNS: Record<TodoListQuery['sortBy'], string> = {
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  priority: PRIORITY_ORDER,
};

/** Возвращает теги, привязанные к задаче. */
function getTagsForTodo(todoId: number): TagRow[] {
  return db
    .prepare(
      `SELECT t.id, t.name
       FROM tags t
       JOIN todo_tags tt ON tt.tag_id = t.id
       WHERE tt.todo_id = ?
       ORDER BY t.name`,
    )
    .all(todoId) as TagRow[];
}

/** Пересобирает связи задачи с тегами (полная замена набора). */
function syncTodoTags(todoId: number, tagIds: number[]): void {
  db.prepare('DELETE FROM todo_tags WHERE todo_id = ?').run(todoId);
  if (tagIds.length === 0) return;

  const insert = db.prepare('INSERT OR IGNORE INTO todo_tags (todo_id, tag_id) VALUES (?, ?)');
  const replace = db.transaction((ids: number[]) => {
    for (const tagId of ids) insert.run(todoId, tagId);
  });
  replace(tagIds);
}

/** Список задач с фильтрацией и сортировкой. */
export function listTodos(query: TodoListQuery): {
  rows: TodoRow[];
  tagsByTodo: Map<number, TagRow[]>;
} {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (query.search) {
    conditions.push('(title LIKE ? OR description LIKE ? OR comment LIKE ?)');
    const like = `%${query.search}%`;
    params.push(like, like, like);
  }
  if (query.completed !== undefined) {
    conditions.push('completed = ?');
    params.push(query.completed ? 1 : 0);
  }
  if (query.tagId !== undefined) {
    conditions.push('id IN (SELECT todo_id FROM todo_tags WHERE tag_id = ?)');
    params.push(query.tagId);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const orderColumn = SORT_COLUMNS[query.sortBy];
  const orderDir = query.sortDir === 'asc' ? 'ASC' : 'DESC';

  const rows = db
    .prepare(`SELECT * FROM todos ${where} ORDER BY ${orderColumn} ${orderDir}`)
    .all(...params) as TodoRow[];

  const tagsByTodo = new Map<number, TagRow[]>();
  for (const row of rows) tagsByTodo.set(row.id, getTagsForTodo(row.id));

  return { rows, tagsByTodo };
}

/** Находит задачу по id или бросает 404. */
export function findTodoById(id: number): TodoRow {
  const row = db.prepare('SELECT * FROM todos WHERE id = ?').get(id) as TodoRow | undefined;
  if (!row) throw new HttpError(404, 'TODO_NOT_FOUND', `Задача #${id} не найдена`);
  return row;
}

/** Создаёт задачу и возвращает её строку. */
export function insertTodo(input: {
  title: string;
  description: string;
  comment: string;
  priority: TodoPriority;
  completed: boolean;
  tagIds: number[];
}): TodoRow {
  const result = db
    .prepare(
      `INSERT INTO todos (title, description, comment, priority, completed)
       VALUES (@title, @description, @comment, @priority, @completed)`,
    )
    .run({
      title: input.title,
      description: input.description,
      comment: input.comment,
      priority: input.priority,
      completed: input.completed ? 1 : 0,
    });

  const id = Number(result.lastInsertRowid);
  syncTodoTags(id, input.tagIds);
  return findTodoById(id);
}

/** Обновляет задачу (частично) и возвращает её строку. */
export function updateTodo(
  id: number,
  patch: Partial<{
    title: string;
    description: string;
    comment: string;
    priority: TodoPriority;
    completed: boolean;
    tagIds: number[];
  }>,
): TodoRow {
  findTodoById(id); // проверяем существование

  const columns: string[] = [];
  const params: Record<string, unknown> = { id };

  const scalarMap: Record<string, string> = {
    title: 'title',
    description: 'description',
    comment: 'comment',
    priority: 'priority',
    completed: 'completed',
  };

  for (const [key, column] of Object.entries(scalarMap)) {
    if (patch[key as keyof typeof patch] !== undefined) {
      columns.push(`${column} = @${column}`);
      params[column] =
        key === 'completed' ? (patch.completed ? 1 : 0) : patch[key as keyof typeof patch];
    }
  }

  if (columns.length > 0) {
    columns.push("updated_at = datetime('now')");
    db.prepare(`UPDATE todos SET ${columns.join(', ')} WHERE id = @id`).run(params);
  }

  if (patch.tagIds !== undefined) syncTodoTags(id, patch.tagIds);

  return findTodoById(id);
}

/** Удаляет задачу. Связи с тегами удалятся каскадно. */
export function deleteTodo(id: number): void {
  const result = db.prepare('DELETE FROM todos WHERE id = ?').run(id);
  if (result.changes === 0) throw new HttpError(404, 'TODO_NOT_FOUND', `Задача #${id} не найдена`);
}

/** Список всех тегов. */
export function listTags(): TagRow[] {
  return db.prepare('SELECT id, name FROM tags ORDER BY name').all() as TagRow[];
}

/** Создаёт тег; при совпадении имени возвращает существующий. */
export function insertTag(name: string): TagRow {
  db.prepare('INSERT OR IGNORE INTO tags (name) VALUES (?)').run(name);
  return db.prepare('SELECT id, name FROM tags WHERE name = ?').get(name) as TagRow;
}

/** Удаляет тег по id. */
export function deleteTag(id: number): void {
  const result = db.prepare('DELETE FROM tags WHERE id = ?').run(id);
  if (result.changes === 0) throw new HttpError(404, 'TAG_NOT_FOUND', `Тег #${id} не найден`);
}

/** Возвращает теги для одной задачи (для сериализации одиночной записи). */
export function getTodoTags(todoId: number): TagRow[] {
  return getTagsForTodo(todoId);
}
