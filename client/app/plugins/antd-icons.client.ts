/**
 * Плагин глобальной регистрации иконок Ant Design.
 *
 * Позволяет использовать иконки в любом шаблоне без ручного импорта,
 * например: <EditOutlined />, <DeleteOutlined />.
 */
import * as AntIcons from '@ant-design/icons-vue';

export default defineNuxtPlugin((nuxtApp) => {
  for (const [name, component] of Object.entries(AntIcons)) {
    nuxtApp.vueApp.component(name, component as never);
  }
});
