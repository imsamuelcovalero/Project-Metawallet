import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['build/**', 'node_modules/**'] },
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', parserOptions: { ecmaFeatures: { jsx: true } }, globals: globals.browser },
    rules: { ...js.configs.recommended.rules, 'no-unused-vars': 'warn' },
  },
  { files: ['src/**/*.test.{js,jsx}'], languageOptions: { globals: { test: 'readonly', expect: 'readonly', vi: 'readonly' } } },
];
