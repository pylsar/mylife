import type { CalendarEvent } from '../types/calendar.types';

/**
 * Composables модуля «Календарь».
 *
 * Помогают работать с локальными датой/временем события без таймзон:
 * startAt хранится как 'YYYY-MM-DD HH:MM:SS' — ровно то, что выбрал пользователь.
 */

/** Разбирает локальную строку 'YYYY-MM-DD HH:MM[:SS]' в компоненты. */
export function parseLocal(value: string): {
  date: string;
  time: string;
  hour: number;
  minute: number;
} | null {
  if (!value) return null;
  const match = value.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}):(\d{2})/);
  if (!match) return null;
  const [, date, hours, minutes] = match;
  return {
    date: date!,
    time: `${hours}:${minutes}`,
    hour: Number(hours),
    minute: Number(minutes),
  };
}

/** Возвращает локальную дату 'YYYY-MM-DD' для объекта Date. */
export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Форматирует время начала события как 'HH:MM'. */
export function formatEventTime(event: CalendarEvent): string {
  return parseLocal(event.startAt)?.time ?? '';
}

export function useCalendarFormat() {
  /** Группирует события по ключу дня 'YYYY-MM-DD'. */
  function groupByDay(list: CalendarEvent[]): Map<string, CalendarEvent[]> {
    const map = new Map<string, CalendarEvent[]>();
    for (const event of list) {
      const parsed = parseLocal(event.startAt);
      if (!parsed) continue;
      const bucket = map.get(parsed.date) ?? [];
      bucket.push(event);
      map.set(parsed.date, bucket);
    }
    return map;
  }

  return { parseLocal, toDateKey, formatEventTime, groupByDay };
}
