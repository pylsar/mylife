import { defineStore } from 'pinia';
import * as api from '../api/calendar.api';
import type { CalendarEvent, EventFormValues } from '../types/calendar.types';

/**
 * Store модуля «Календарь».
 *
 * Хранит загруженный набор событий, состояние загрузки и ошибку.
 * Все обращения к серверу идут через api модуля.
 */
export const useCalendarStore = defineStore('calendar', () => {
  // --- Состояние ---
  /** Загруженные события. */
  const events = ref<CalendarEvent[]>([]);
  /** Идёт ли загрузка. */
  const loading = ref(false);
  /** Текст последней ошибки. */
  const error = ref<string | null>(null);

  // --- Действия ---

  /** Загрузить события (опционально за диапазон дат YYYY-MM-DD). */
  async function loadEvents(range: { from?: string; to?: string } = {}): Promise<void> {
    loading.value = true;
    error.value = null;
    try {
      const { items } = await api.fetchEvents(range);
      events.value = items;
    } catch (e) {
      error.value = (e as Error).message;
      throw e;
    } finally {
      loading.value = false;
    }
  }

  /** Создать событие и перезагрузить список. */
  async function addEvent(values: EventFormValues): Promise<void> {
    await api.createEvent(values);
    await loadEvents();
  }

  /** Обновить событие и перезагрузить список. */
  async function editEvent(id: number, values: Partial<EventFormValues>): Promise<void> {
    await api.updateEvent(id, values);
    await loadEvents();
  }

  /** Удалить событие и перезагрузить список. */
  async function removeEvent(id: number): Promise<void> {
    await api.deleteEvent(id);
    await loadEvents();
  }

  return {
    events,
    loading,
    error,
    loadEvents,
    addEvent,
    editEvent,
    removeEvent,
  };
});
