// https://nuxt.com/docs/api/configuration/nuxt-config
import { fileURLToPath } from 'node:url';

/**
 * Конфигурация Nuxt-клиента.
 *
 * Особенности:
 *  - ssr: false — это SPA (CRM за авторизацией, SEO не нужен);
 *  - app/ — корневая папка приложения (структура Nuxt 4);
 *  - Ant Design Vue подключаем глобально как Vue-плагин;
 *  - SCSS-переменные и миксины доступны во всех компонентах через additionalData.
 */
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  // SPA-режим: рендер только на клиенте.
  ssr: false,

  // Корневая директория исходников (структура Nuxt 4).
  srcDir: 'app/',

  modules: ['@pinia/nuxt', '@nuxt/eslint'],

  // Автоимпорт из модульной структуры: store и composables живут внутри модулей.
  imports: {
    dirs: ['modules/*/store', 'modules/*/composables', 'shared/stores'],
  },

  css: ['ant-design-vue/dist/reset.css', '~/shared/scss/main.scss'],

  // Общий адрес API бэкенда.
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE ?? 'http://localhost:3001/api',
    },
  },

  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          // Автоматически подмешиваем переменные и миксины в каждый SCSS-файл.
          additionalData: `
            @use "~/shared/scss/_variables.scss" as *;
            @use "~/shared/scss/_mixins.scss" as *;
          `,
        },
      },
    },
  },

  alias: {
    '~': fileURLToPath(new URL('./app', import.meta.url)),
  },
});
