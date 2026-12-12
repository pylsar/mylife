import js from '@eslint/js';
import tseslint from 'typescript-eslint';

/**
 * ESLint-конфиг сервера (flat config).
 * Базовый набор JS-правил + рекомендованные правила TypeScript.
 */
export default tseslint.config(
  { ignores: ['dist/**', 'node_modules/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
    },
    rules: {
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    },
  },
);
