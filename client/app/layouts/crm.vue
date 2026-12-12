<script setup lang="ts">
/**
 * Основной layout CRM.
 *
 * Структура: узкое боковое меню на всю высоту слева + область контента справа.
 * Меню можно разворачивать (с подписями) и сворачивать (только иконки).
 */
import * as icons from '@ant-design/icons-vue';
import { navigation, type NavItem } from '~/shared/config/navigation';

const route = useRoute();
const appStore = useAppStore();
const auth = useAuthStore();

/** Динамически достаём компонент иконки по имени. */
function resolveIcon(name: string): Component | undefined {
  return (icons as Record<string, Component>)[name];
}

/** Активен ли пункт меню (учитывает вложенные подпункты). */
function isActive(to: string): boolean {
  return route.path === to || route.path.startsWith(`${to}/`);
}

// --- Раскрытие групп меню (аккордеон) ---
/** Явное состояние раскрытия групп (ключ — путь родителя). */
const openGroups = ref<Record<string, boolean>>({});

/** Открыта ли группа: явный выбор пользователя, иначе — если мы внутри неё. */
function isGroupOpen(item: NavItem): boolean {
  return openGroups.value[item.to] ?? isActive(item.to);
}

/** Клик по родительскому пункту: раскрыть/свернуть его подменю. */
function toggleGroup(item: NavItem): void {
  // Если меню свёрнуто — сначала разворачиваем, чтобы подписи были видны.
  if (!appStore.sidebarExpanded) appStore.toggleSidebar();
  openGroups.value[item.to] = !isGroupOpen(item);
}

/** Выход из системы: сервер гасит сессию, затем возвращаемся на /login. */
async function handleLogout(): Promise<void> {
  await auth.logout();
  await navigateTo('/login');
}
</script>

<template>
  <div class="crm-layout" :class="{ 'crm-layout--expanded': appStore.sidebarExpanded }">
    <!-- ============ Боковое меню ============ -->
    <aside class="sidebar">
      <div class="sidebar__logo">
        <span class="sidebar__logo-mark">m</span>
        <span v-show="appStore.sidebarExpanded" class="sidebar__logo-text">myLife</span>
      </div>

      <nav class="sidebar__nav">
        <template v-for="item in navigation" :key="item.to">
          <!-- Пункт с подпунктами (Топы) -->
          <div v-if="item.children" class="sidebar__group">
            <button
              type="button"
              class="sidebar__link sidebar__link--parent"
              :class="{ 'sidebar__link--active': isActive(item.to) }"
              @click="toggleGroup(item)"
            >
              <component :is="resolveIcon(item.icon)" class="sidebar__icon" />
              <span v-show="appStore.sidebarExpanded" class="sidebar__label">{{ item.label }}</span>
              <DownOutlined
                v-show="appStore.sidebarExpanded"
                class="sidebar__caret"
                :class="{ 'sidebar__caret--open': isGroupOpen(item) }"
              />
            </button>
            <div v-show="appStore.sidebarExpanded && isGroupOpen(item)" class="sidebar__subnav">
              <NuxtLink
                v-for="child in item.children"
                :key="child.to"
                :to="child.to"
                class="sidebar__link sidebar__link--child"
                :class="{ 'sidebar__link--active': isActive(child.to) }"
              >
                <component :is="resolveIcon(child.icon)" class="sidebar__icon" />
                <span class="sidebar__label">{{ child.label }}</span>
              </NuxtLink>
            </div>
          </div>

          <!-- Обычный пункт -->
          <NuxtLink
            v-else
            :to="item.to"
            class="sidebar__link"
            :class="{ 'sidebar__link--active': isActive(item.to) }"
          >
            <component :is="resolveIcon(item.icon)" class="sidebar__icon" />
            <span v-show="appStore.sidebarExpanded" class="sidebar__label">{{ item.label }}</span>
          </NuxtLink>
        </template>
      </nav>

      <button class="sidebar__link sidebar__logout" type="button" @click="handleLogout">
        <LogoutOutlined class="sidebar__icon" />
        <span v-show="appStore.sidebarExpanded" class="sidebar__label">Выйти</span>
      </button>

      <button class="sidebar__toggle" type="button" @click="appStore.toggleSidebar()">
        <component
          :is="appStore.sidebarExpanded ? icons.MenuFoldOutlined : icons.MenuUnfoldOutlined"
        />
      </button>
    </aside>

    <!-- ============ Область контента ============ -->
    <main class="content">
      <slot />
    </main>
  </div>
</template>

<style lang="scss" scoped>
.crm-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.sidebar {
  @include flex(column, flex-start, stretch);
  width: $sidebar-width;
  flex-shrink: 0;
  background: $color-primary-dark;
  color: #fff;
  transition: width $transition-base;

  .crm-layout--expanded & {
    width: $sidebar-width-expanded;
  }

  &__logo {
    @include flex(row, flex-start, center, 10px);
    height: $header-height;
    padding: 0 20px;
    font-size: 20px;
    font-weight: 700;
    border-bottom: 1px solid rgba(255, 255, 255, 0.12);
    white-space: nowrap;
    overflow: hidden;
  }

  &__logo-mark {
    @include flex(row, center, center);
    width: 32px;
    height: 32px;
    flex-shrink: 0;
    border-radius: $radius-sm;
    background: $color-primary-light;
    color: $color-primary-dark;
    font-weight: 800;
  }

  &__nav {
    flex: 1;
    padding: 12px 8px;
    overflow-y: auto;
    overflow-x: hidden;
  }

  &__link {
    @include flex(row, flex-start, center, 12px);
    padding: 10px 12px;
    margin-bottom: 4px;
    border-radius: $radius-sm;
    color: rgba(255, 255, 255, 0.85);
    text-decoration: none;
    white-space: nowrap;
    overflow: hidden;
    transition: background $transition-fast;
    cursor: pointer;

    &:hover {
      background: rgba(255, 255, 255, 0.1);
    }

    &--active {
      background: $color-primary;
      color: #fff;
    }

    &--child {
      padding-left: 20px;
      font-size: 13px;
    }

    &--parent {
      width: 100%;
      border: none;
      background: transparent;
      font-size: 14px;
      font-family: inherit;
      text-align: left;
    }
  }

  &__caret {
    margin-left: auto;
    font-size: 12px;
    transition: transform $transition-fast;

    &--open {
      transform: rotate(180deg);
    }
  }

  &__icon {
    font-size: 18px;
    flex-shrink: 0;
  }

  &__subnav {
    margin-bottom: 4px;
  }

  &__toggle {
    @include flex(row, center, center);
    height: 48px;
    border: none;
    border-top: 1px solid rgba(255, 255, 255, 0.12);
    background: transparent;
    color: #fff;
    font-size: 18px;
    cursor: pointer;

    &:hover {
      background: rgba(255, 255, 255, 0.1);
    }
  }

  &__logout {
    margin: 8px;
    width: auto;
    border: none;
    background: transparent;
    text-align: left;
    font-size: 14px;
  }
}

.content {
  flex: 1;
  overflow-y: auto;
  padding: 24px;

  @include media-down($bp-tablet) {
    padding: 16px;
  }
}
</style>
