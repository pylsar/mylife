import { defineStore } from 'pinia';
import * as api from '../api/auth.api';
import { ApiError } from '~/shared/api/http';
import type { AuthUser, LoginValues } from '../types/auth.types';

/**
 * Store модуля «Аутентификация».
 *
 * Держит текущего пользователя и статус проверки сессии.
 * Пароль нигде не сохраняется — только результат входа.
 */
export const useAuthStore = defineStore('auth', () => {
  /** Текущий пользователь (null — не вошёл). */
  const user = ref<AuthUser | null>(null);
  /** Проверялась ли уже сессия при загрузке приложения. */
  const checked = ref(false);

  /** Вошёл ли пользователь. */
  const isAuthenticated = computed(() => user.value !== null);

  /**
   * Проверяет живую сессию при старте приложения.
   * 401 — это нормально (значит просто не вошёл), не считаем ошибкой.
   */
  async function checkSession(): Promise<void> {
    try {
      user.value = await api.fetchMe();
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        user.value = null;
      } else {
        // Прочие ошибки (сеть и т.п.) — считаем, что не вошёл.
        user.value = null;
      }
    } finally {
      checked.value = true;
    }
  }

  /** Вход. При успехе сохраняет пользователя в store. */
  async function login(values: LoginValues): Promise<void> {
    user.value = await api.login(values);
    checked.value = true;
  }

  /** Выход. */
  async function logout(): Promise<void> {
    try {
      await api.logout();
    } finally {
      user.value = null;
    }
  }

  return { user, checked, isAuthenticated, checkSession, login, logout };
});
