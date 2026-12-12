import * as repository from './calendar.repository.js';
import { toEventDto } from './calendar.mapper.js';
import type {
  CreateEventInput,
  ListEventsQueryInput,
  UpdateEventInput,
} from './calendar.schema.js';
import type { EventDto } from './calendar.types.js';

/**
 * Сервисный слой модуля «Календарь».
 *
 * Содержит прикладную логику и работает только с DTO.
 */

/** Возвращает список событий (при необходимости — за диапазон дат). */
export function getEvents(query: ListEventsQueryInput): EventDto[] {
  return repository.listEvents(query).map(toEventDto);
}

/** Возвращает одно событие по id. */
export function getEvent(id: number): EventDto {
  return toEventDto(repository.findEventById(id));
}

/** Создаёт событие. */
export function createEvent(input: CreateEventInput): EventDto {
  return toEventDto(repository.insertEvent(input));
}

/** Обновляет событие. */
export function updateEvent(id: number, input: UpdateEventInput): EventDto {
  return toEventDto(repository.updateEvent(id, input));
}

/** Удаляет событие. */
export function removeEvent(id: number): void {
  repository.deleteEvent(id);
}
