import { Router } from 'express';
import * as controller from './todo.controller.js';

/**
 * Роутер модуля TODO.
 *
 * Подключается в app.ts под префиксом /api.
 * TODO: названия роутов намеренно плоские (todos, tags) — модуль самодостаточен.
 */
export const todoRouter = Router();

// Задачи
todoRouter.get('/todos', controller.listTodos);
todoRouter.get('/todos/:id', controller.getTodo);
todoRouter.post('/todos', controller.createTodo);
todoRouter.patch('/todos/:id', controller.updateTodo);
todoRouter.delete('/todos/:id', controller.deleteTodo);

// Теги
todoRouter.get('/tags', controller.listTags);
todoRouter.post('/tags', controller.createTag);
todoRouter.delete('/tags/:id', controller.deleteTag);
