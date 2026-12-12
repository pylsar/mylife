import type { EventDto, EventRow } from './calendar.types.js';

/**
 * Маппер строки БД в DTO события.
 *
 * Единственное место, где snake_case превращается в camelCase.
 */
export function toEventDto(row: EventRow): EventDto {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    startAt: row.start_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
