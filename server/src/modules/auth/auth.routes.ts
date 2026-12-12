import { Router } from 'express';
import * as controller from './auth.controller.js';
import { requireAuth } from './auth.middleware.js';

/**
 * Роутер модуля «Аутентификация».
 *
 * Публичные роуты: login. Защищённые: logout, me.
 * Остальные модульные роуты подключаются под requireAuth в app.ts.
 */
export const authRouter = Router();

authRouter.post('/auth/login', controller.login);
authRouter.post('/auth/logout', requireAuth, controller.logout);
authRouter.get('/auth/me', requireAuth, controller.me);
