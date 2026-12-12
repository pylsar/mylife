/**
 * Типы модуля «Календарь» (клиент).
 *
 * Повторяют DTO сервера. startAt — локальная дата-время без таймзоны
 * в формате 'YYYY-MM-DD HH:MM:SS'.
 */

/** Событие календаря. */
export interface CalendarEvent {
  id: number;
  title: string;
  description: string;
  /** Локальные дата и время начала: 'YYYY-MM-DD HH:MM:SS'. */
  startAt: string;
  createdAt: string;
  updatedAt: string;
}

/** Данные формы создания/редактирования события. */
export interface EventFormValues {
  title: string;
  description: string;
  startAt: string;
}

/** Параметры выборки событий (диапазон дат YYYY-MM-DD). */
export interface EventListParams {
  from?: string;
  to?: string;
}
