/**
 * Типы модуля «Календарь» (сервер).
 *
 * Как и в TODO, разделяем два представления:
 *  - *Row — как данные лежат в SQLite (snake_case);
 *  - *Dto — как данные отдаются клиенту (camelCase).
 */

/** Строка таблицы events (в терминах БД). */
export interface EventRow {
  id: number;
  title: string;
  description: string;
  start_at: string;
  created_at: string;
  updated_at: string;
}

/** Событие в том виде, в котором его получает клиент. */
export interface EventDto {
  id: number;
  title: string;
  description: string;
  startAt: string;
  createdAt: string;
  updatedAt: string;
}

/** Параметры выборки событий (диапазон дат включительно). */
export interface EventListQuery {
  from?: string;
  to?: string;
}
