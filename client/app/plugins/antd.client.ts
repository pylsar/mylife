/**
 * Плагин Ant Design Vue.
 *
 * Регистрирует библиотеку компонентов глобально, чтобы теги вида
 * <a-button>, <a-modal> были доступны в любом компоненте без импорта.
 */
import Antd from 'ant-design-vue';

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(Antd);
});
