import { z } from 'zod';

/**
 * Zod-схемы модуля «Календарь».
 *
 * Валидируют входные данные (body/query) на границе приложения.
 */

/**
 * Локальная дата-время без таймзоны: 'YYYY-MM-DD HH:MM' или 'YYYY-MM-DD HH:MM:SS'.
 * Нормализуем к формату с секундами.
 */
const localDateTimeSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?$/, 'Некорректная дата и время')
  .transform((value) => {
    const normalized = value.replace('T', ' ');
    return normalized.length === 16 ? `${normalized}:00` : normalized;
  });

/**
 * Базовые поля события без значений по умолчанию.
 *
 * Важно: update-схема строится из них без default, иначе при частичном
 * обновлении (PATCH только title) отсутствующий description затирался бы
 * пустой строкой.
 */
const eventFields = {
  title: z.string().trim().min(1, 'Название обязательно').max(200),
  description: z.string().max(5000),
  startAt: localDateTimeSchema,
};

/** Схема создания события. */
export const createEventSchema = z.object({
  title: eventFields.title,
  description: eventFields.description.optional().default(''),
  startAt: eventFields.startAt,
});

/** Схема частичного обновления события (PATCH) — без default-значений. */
export const updateEventSchema = z.object({
  title: eventFields.title.optional(),
  description: eventFields.description.optional(),
  startAt: eventFields.startAt.optional(),
});

/** Схема query-параметров списка событий (диапазон дат YYYY-MM-DD). */
export const listEventsQuerySchema = z.object({
  from: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Ожидается дата YYYY-MM-DD')
    .optional(),
  to: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Ожидается дата YYYY-MM-DD')
    .optional(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type ListEventsQueryInput = z.infer<typeof listEventsQuerySchema>;
