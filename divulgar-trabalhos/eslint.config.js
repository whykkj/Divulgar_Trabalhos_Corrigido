import js from '@eslint/js'
import { defineConfig } from 'eslint/config'
import prettier from 'eslint-config-prettier'
import vue from 'eslint-plugin-vue'
import globals from 'globals'

export default defineConfig([
  {
    ignores: [
      'dist/**',
      'coverage/**',
      'playwright-report/**',
      'test-results/**',
      'performance-results/**',
    ],
  },
  js.configs.recommended,
  ...vue.configs['flat/essential'],
  {
    files: ['src/**/*.{js,vue}', 'tests/unit/**/*.js'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['*.config.js', 'tests/e2e/**/*.js', 'scripts/**/*.js'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['tests/e2e/**/*.spec.js'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['**/*.vue'],
    rules: {
      // App.vue é o componente raiz do projeto.
      'vue/multi-word-component-names': ['error', { ignores: ['App'] }],
    },
  },
  prettier,
])
