/**
 * Типы модуля TODO (клиент).
 *
 * Повторяют DTO сервера. Все даты приходят как строки ISO/UTC.
 */

/** Приоритет задачи. */
export type TodoPriority = 'low' | 'medium' | 'high';

/** Тег. */
export interface Tag {
  id: number;
  name: string;
}

/** Задача. */
export interface Todo {
  id: number;
  title: string;
  description: string;
  comment: string;
  priority: TodoPriority;
  completed: boolean;
  tags: Tag[];
  createdAt: string;
  updatedAt: string;
}

/** Данные формы создания/редактирования. */
export interface TodoFormValues {
  title: string;
  description: string;
  comment: string;
  priority: TodoPriority;
  completed: boolean;
  tagIds: number[];
}

/** Параметры списка задач (фильтры/сортировка). */
export interface TodoListParams {
  search?: string;
  tagId?: number;
  completed?: boolean;
  sortBy?: 'createdAt' | 'updatedAt' | 'priority';
  sortDir?: 'asc' | 'desc';
}

/** Пресеты отображения приоритета (цвет + подпись). */
export const PRIORITY_META: Record<TodoPriority, { label: string; color: string }> = {
  low: { label: 'Низкий', color: '#4a90d9' },
  medium: { label: 'Средний', color: '#e0a800' },
  high: { label: 'Высокий', color: '#d9534f' },
};
