import type { Request, Response } from 'express';
import * as service from './calendar.service.js';
import {
  createEventSchema,
  listEventsQuerySchema,
  updateEventSchema,
} from './calendar.schema.js';

/**
 * Контроллеры модуля «Календарь».
 *
 * Отвечают только за HTTP: разбор запроса, вызов сервиса, отправка ответа.
 * Ошибки валидации (ZodError) и прикладные (HttpError) ловит глобальный
 * обработчик, поэтому здесь нет try/catch.
 */

/** GET /api/events — список событий (опционально from/to). */
export function listEvents(req: Request, res: Response): void {
  const query = listEventsQuerySchema.parse(req.query);
  res.json({ items: service.getEvents(query) });
}

/** GET /api/events/:id — одно событие. */
export function getEvent(req: Request, res: Response): void {
  res.json(service.getEvent(Number(req.params.id)));
}

/** POST /api/events — создание события. */
export function createEvent(req: Request, res: Response): void {
  const input = createEventSchema.parse(req.body);
  res.status(201).json(service.createEvent(input));
}

/** PATCH /api/events/:id — частичное обновление. */
export function updateEvent(req: Request, res: Response): void {
  const input = updateEventSchema.parse(req.body);
  res.json(service.updateEvent(Number(req.params.id), input));
}

/** DELETE /api/events/:id — удаление. */
export function deleteEvent(req: Request, res: Response): void {
  service.removeEvent(Number(req.params.id));
  res.status(204).end();
}
