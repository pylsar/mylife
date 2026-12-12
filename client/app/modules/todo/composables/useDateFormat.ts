/**
 * Composables модуля TODO.
 */

/**
 * Форматирует дату из БД (UTC, формат "YYYY-MM-DD HH:MM:SS") в локальную строку.
 *
 * SQLite отдаёт время без таймзоны, поэтому явно помечаем его как UTC,
 * чтобы браузер корректно перевёл в локальное время.
 */
export function useDateFormat() {
  function formatDate(value: string): string {
    if (!value) return '—';
    const iso = value.includes('T') ? value : value.replace(' ', 'T') + 'Z';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  return { formatDate };
}
