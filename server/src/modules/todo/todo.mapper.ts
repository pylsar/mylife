import type { TagDto, TagRow, TodoDto, TodoRow } from './todo.types.js';

/**
 * Мапперы: преобразуют строки БД в DTO для клиента.
 *
 * Здесь единственное место, где snake_case/0-1 превращаются в
 * camelCase/boolean. Если схема БД изменится, правки локальны.
 */

/** Строка тега -> DTO тега. */
export function toTagDto(row: TagRow): TagDto {
  return { id: row.id, name: row.name };
}

/** Строка задачи + её теги -> DTO задачи. */
export function toTodoDto(row: TodoRow, tags: TagRow[]): TodoDto {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    comment: row.comment,
    priority: row.priority,
    completed: row.completed === 1,
    tags: tags.map(toTagDto),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
