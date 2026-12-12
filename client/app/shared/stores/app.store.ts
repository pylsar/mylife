/**
 * Общий store приложения (не привязан к конкретному модулю).
 *
 * Хранит глобальное UI-состояние: состояние бокового меню и уведомления.
 * Модульные store'ы (todo, calendar) живут рядом с модулями.
 */
export const useAppStore = defineStore('app', () => {
  /** Развёрнуто ли боковое меню (показывать ли подписи пунктов). */
  const sidebarExpanded = ref(false);

  /** Переключает развёрнутое/свёрнутое состояние меню. */
  function toggleSidebar(): void {
    sidebarExpanded.value = !sidebarExpanded.value;
  }

  return { sidebarExpanded, toggleSidebar };
});
