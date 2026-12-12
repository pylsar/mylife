import withNuxt from './.nuxt/eslint.config.mjs';

/**
 * ESLint-конфиг клиента.
 * @nuxt/eslint генерирует базовый конфиг с учётом Nuxt/Vue/TS.
 */
export default withNuxt({
  rules: {
    'vue/multi-word-component-names': 'off',
    // defineEmits удобнее описывать отдельными сигнатурами — это читаемее.
    '@typescript-eslint/unified-signatures': 'off',
    // Promise<void> в generic apiRequest<void>() — легитимный паттерн.
    '@typescript-eslint/no-invalid-void-type': 'off',
  },
});
