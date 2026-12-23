import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

export default [
  /* src/pos/real y src/pos/vidrio son copia del punto de venta: se revisan allá. */
  { ignores: ['dist', 'src/pos/real', 'src/pos/vidrio'] },
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: { ecmaVersion: 'latest', ecmaFeatures: { jsx: true }, sourceType: 'module' },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      // Sin eslint-plugin-react, ESLint no ve los identificadores usados como
      // etiquetas JSX. Los nombres en mayúscula (componentes) quedan exentos.
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]', argsIgnorePattern: '^[A-Z_]' }],
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },
  { files: ['scripts/**', '*.config.js', 'vite.pos.js'], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
];
