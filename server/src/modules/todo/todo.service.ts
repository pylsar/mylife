import * as repository from './todo.repository.js';
import { toTodoDto, toTagDto } from './todo.mapper.js';
import type { CreateTodoInput, UpdateTodoInput, ListQueryInput } from './todo.schema.js';
import type { TodoDto, TagDto } from './todo.types.js';

/**
 * Сервисный слой модуля TODO.
 *
 * Содержит прикладную логику и работает только с DTO.
 * Репозиторий отвечает за SQL, сервис — за сценарии.
 */

/** Возвращает список задач по фильтру. */
export function getTodos(query: ListQueryInput): TodoDto[] {
  const { rows, tagsByTodo } = repository.listTodos({
    search: query.search,
    tagId: query.tagId,
    completed: query.completed,
    sortBy: query.sortBy,
    sortDir: query.sortDir,
  });
  return rows.map((row) => toTodoDto(row, tagsByTodo.get(row.id) ?? []));
}

/** Возвращает одну задачу по id. */
export function getTodo(id: number): TodoDto {
  const row = repository.findTodoById(id);
  return toTodoDto(row, repository.getTodoTags(id));
}

/** Создаёт задачу. */
export function createTodo(input: CreateTodoInput): TodoDto {
  const row = repository.insertTodo({
    title: input.title,
    description: input.description,
    comment: input.comment,
    priority: input.priority,
    completed: input.completed,
    tagIds: input.tagIds,
  });
  return toTodoDto(row, repository.getTodoTags(row.id));
}

/** Обновляет задачу. */
export function updateTodo(id: number, input: UpdateTodoInput): TodoDto {
  const row = repository.updateTodo(id, input);
  return toTodoDto(row, repository.getTodoTags(id));
}

/** Удаляет задачу. */
export function removeTodo(id: number): void {
  repository.deleteTodo(id);
}

/** Список тегов. */
export function getTags(): TagDto[] {
  return repository.listTags().map(toTagDto);
}

/** Создать тег. */
export function createTag(name: string): TagDto {
  return toTagDto(repository.insertTag(name));
}

/** Удалить тег. */
export function removeTag(id: number): void {
  repository.deleteTag(id);
}
