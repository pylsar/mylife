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

  // Мета-теги и PWA-манифест (для «установки на главный экран»).
  app: {
    head: {
      title: 'myLife',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#2e9e5b' },
        // iOS: открывать в режиме приложения (без адресной строки Safari).
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
        { name: 'apple-mobile-web-app-title', content: 'myLife' },
        { name: 'mobile-web-app-capable', content: 'yes' },
      ],
      link: [
        { rel: 'manifest', href: '/manifest.webmanifest' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/icons/favicon-32.png' },
        { rel: 'icon', href: '/favicon.ico' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/icons/apple-touch-icon.png' },
      ],
    },
  },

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
