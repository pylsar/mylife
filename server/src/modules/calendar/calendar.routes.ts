import { Router } from 'express';
import * as controller from './calendar.controller.js';

/**
 * Роутер модуля «Календарь».
 *
 * Подключается в app.ts под префиксом /api.
 * Ресурс — events.
 */
export const calendarRouter = Router();

calendarRouter.get('/events', controller.listEvents);
calendarRouter.get('/events/:id', controller.getEvent);
calendarRouter.post('/events', controller.createEvent);
calendarRouter.patch('/events/:id', controller.updateEvent);
calendarRouter.delete('/events/:id', controller.deleteEvent);
