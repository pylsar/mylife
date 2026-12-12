/**
 * Типы модуля TODO (сервер).
 *
 * Разделяем два представления:
 *  - *Row  — как данные лежат в SQLite (snake_case, completed = 0/1);
 *  - *Dto  — как данные отдаются клиенту (camelCase, completed = boolean).
 * Это изолирует клиент от деталей хранения.
 */

/** Приоритет задачи. */
export type TodoPriority = 'low' | 'medium' | 'high';

/** Строка таблицы tags. */
export interface TagRow {
  id: number;
  name: string;
}

/** Строка таблицы todos (в терминах БД). */
export interface TodoRow {
  id: number;
  title: string;
  description: string;
  comment: string;
  priority: TodoPriority;
  completed: number; // 0 | 1
  created_at: string;
  updated_at: string;
}

/** Тег в том виде, в котором его получает клиент. */
export interface TagDto {
  id: number;
  name: string;
}

/** Задача в том виде, в котором её получает клиент. */
export interface TodoDto {
  id: number;
  title: string;
  description: string;
  comment: string;
  priority: TodoPriority;
  completed: boolean;
  tags: TagDto[];
  createdAt: string;
  updatedAt: string;
}

/** Параметры фильтрации/сортировки списка задач. */
export interface TodoListQuery {
  search?: string;
  tagId?: number;
  completed?: boolean;
  sortBy: 'createdAt' | 'updatedAt' | 'priority';
  sortDir: 'asc' | 'desc';
}
