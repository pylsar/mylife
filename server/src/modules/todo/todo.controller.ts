import type { Request, Response } from 'express';
import * as service from './todo.service.js';
import {
  createTagSchema,
  createTodoSchema,
  listQuerySchema,
  updateTodoSchema,
} from './todo.schema.js';

/**
 * Контроллеры модуля TODO.
 *
 * Отвечают только за HTTP: разбор запроса, вызов сервиса, отправка ответа.
 * Ошибки валидации (ZodError) и прикладные (HttpError) ловит глобальный
 * обработчик, поэтому здесь нет try/catch.
 */

/** GET /api/todos — список задач с фильтрами и сортировкой. */
export function listTodos(req: Request, res: Response): void {
  const query = listQuerySchema.parse(req.query);
  res.json({ items: service.getTodos(query) });
}

/** GET /api/todos/:id — одна задача. */
export function getTodo(req: Request, res: Response): void {
  res.json(service.getTodo(Number(req.params.id)));
}

/** POST /api/todos — создание задачи. */
export function createTodo(req: Request, res: Response): void {
  const input = createTodoSchema.parse(req.body);
  res.status(201).json(service.createTodo(input));
}

/** PATCH /api/todos/:id — частичное обновление. */
export function updateTodo(req: Request, res: Response): void {
  const input = updateTodoSchema.parse(req.body);
  res.json(service.updateTodo(Number(req.params.id), input));
}

/** DELETE /api/todos/:id — удаление. */
export function deleteTodo(req: Request, res: Response): void {
  service.removeTodo(Number(req.params.id));
  res.status(204).end();
}

/** GET /api/tags — список тегов. */
export function listTags(_req: Request, res: Response): void {
  res.json({ items: service.getTags() });
}

/** POST /api/tags — создание тега. */
export function createTag(req: Request, res: Response): void {
  const input = createTagSchema.parse(req.body);
  res.status(201).json(service.createTag(input.name));
}

/** DELETE /api/tags/:id — удаление тега. */
export function deleteTag(req: Request, res: Response): void {
  service.removeTag(Number(req.params.id));
  res.status(204).end();
}
