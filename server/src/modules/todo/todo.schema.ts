import { z } from 'zod';

/**
 * Zod-схемы модуля TODO.
 *
 * Используются для валидации входных данных (body/query) на границе
 * приложения. Любая невалидная конструкция превращается в ZodError,
 * которую глобальный обработчик отдаёт клиенту как 400.
 */

/** Приоритет задачи. */
export const prioritySchema = z.enum(['low', 'medium', 'high']);

/** Схема создания задачи. */
export const createTodoSchema = z.object({
  title: z.string().trim().min(1, 'Название обязательно').max(200),
  description: z.string().max(5000).optional().default(''),
  comment: z.string().max(2000).optional().default(''),
  priority: prioritySchema.optional().default('medium'),
  completed: z.boolean().optional().default(false),
  tagIds: z.array(z.number().int().positive()).optional().default([]),
});

/** Схема частичного обновления задачи (PATCH). */
export const updateTodoSchema = createTodoSchema.partial();

/** Схема query-параметров для списка задач. */
export const listQuerySchema = z.object({
  search: z.string().trim().optional(),
  tagId: z.coerce.number().int().positive().optional(),
  completed: z
    .enum(['true', 'false'])
    .optional()
    .transform((value) => (value === undefined ? undefined : value === 'true')),
  sortBy: z.enum(['createdAt', 'updatedAt', 'priority']).optional().default('createdAt'),
  sortDir: z.enum(['asc', 'desc']).optional().default('desc'),
});

/** Схема создания тега. */
export const createTagSchema = z.object({
  name: z.string().trim().min(1, 'Имя тега обязательно').max(50),
});

export type CreateTodoInput = z.infer<typeof createTodoSchema>;
export type UpdateTodoInput = z.infer<typeof updateTodoSchema>;
export type ListQueryInput = z.infer<typeof listQuerySchema>;
