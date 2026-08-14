import js from '@eslint/js';
import globals from 'globals';

// Covers server/src and database (the two plain-Node ESM workspaces).
// client/ uses oxlint instead — see docs/architecture/overview.md for why.
export default [
  js.configs.recommended,
  {
    files: ['server/src/**/*.js', 'server/tests/**/*.js', 'database/**/*.js'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      globals: {
        ...globals.node,
      },
    },
    rules: {
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
  {
    ignores: ['**/node_modules/**', 'client/**', '**/dist/**'],
  },
];
