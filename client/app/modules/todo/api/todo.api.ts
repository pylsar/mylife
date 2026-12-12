import { apiRequest } from '~/shared/api/http';
import type { Tag, Todo, TodoFormValues, TodoListParams } from '../types/todo.types';

/**
 * API модуля TODO.
 *
 * Единственное место, где модуль знает про HTTP-эндпоинты.
 * Компоненты и store вызывают эти функции, а не $fetch напрямую.
 */

/** Получить список задач по фильтрам. */
export function fetchTodos(params: TodoListParams = {}): Promise<{ items: Todo[] }> {
  return apiRequest<{ items: Todo[] }>('/todos', 'GET', { query: params });
}

/** Получить одну задачу. */
export function fetchTodo(id: number): Promise<Todo> {
  return apiRequest<Todo>(`/todos/${id}`);
}

/** Создать задачу. */
export function createTodo(values: TodoFormValues): Promise<Todo> {
  return apiRequest<Todo>('/todos', 'POST', { body: values });
}

/** Обновить задачу (частично). */
export function updateTodo(id: number, values: Partial<TodoFormValues>): Promise<Todo> {
  return apiRequest<Todo>(`/todos/${id}`, 'PATCH', { body: values });
}

/** Удалить задачу. */
export function deleteTodo(id: number): Promise<void> {
  return apiRequest<void>(`/todos/${id}`, 'DELETE');
}

/** Получить список тегов. */
export function fetchTags(): Promise<{ items: Tag[] }> {
  return apiRequest<{ items: Tag[] }>('/tags');
}

/** Создать тег. */
export function createTag(name: string): Promise<Tag> {
  return apiRequest<Tag>('/tags', 'POST', { body: { name } });
}

/** Удалить тег. */
export function deleteTag(id: number): Promise<void> {
  return apiRequest<void>(`/tags/${id}`, 'DELETE');
}
