/**
 * Глобальный route-middleware аутентификации.
 *
 * Логика:
 *  - на страницу /login пускаем всегда; если уже вошёл — уводим на главную;
 *  - на все остальные страницы пускаем только вошедших;
 *  - при первом заходе проверяем живую сессию (cookie) на сервере.
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAuthStore();

  // Проверяем сессию один раз за жизнь приложения.
  if (!auth.checked) {
    await auth.checkSession();
  }

  // Страница входа.
  if (to.path === '/login') {
    return auth.isAuthenticated ? navigateTo('/') : undefined;
  }

  // Все прочие страницы требуют входа.
  if (!auth.isAuthenticated) {
    return navigateTo('/login');
  }
});
