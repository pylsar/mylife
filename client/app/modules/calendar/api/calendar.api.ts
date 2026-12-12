import { apiRequest } from '~/shared/api/http';
import type { CalendarEvent, EventFormValues, EventListParams } from '../types/calendar.types';

/**
 * API модуля «Календарь».
 *
 * Единственное место, где модуль знает про HTTP-эндпоинты.
 */

/** Получить список событий (опционально за диапазон дат). */
export function fetchEvents(params: EventListParams = {}): Promise<{ items: CalendarEvent[] }> {
  return apiRequest<{ items: CalendarEvent[] }>('/events', 'GET', { query: params });
}

/** Создать событие. */
export function createEvent(values: EventFormValues): Promise<CalendarEvent> {
  return apiRequest<CalendarEvent>('/events', 'POST', { body: values });
}

/** Обновить событие (частично). */
export function updateEvent(id: number, values: Partial<EventFormValues>): Promise<CalendarEvent> {
  return apiRequest<CalendarEvent>(`/events/${id}`, 'PATCH', { body: values });
}

/** Удалить событие. */
export function deleteEvent(id: number): Promise<void> {
  return apiRequest<void>(`/events/${id}`, 'DELETE');
}
