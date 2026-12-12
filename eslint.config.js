// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  { ignores: ['dist/*', 'coverage/*', '.expo/*', 'test-results/*', 'playwright-report/*'] },
  // Node scripts: import attributes (`with {type:'json'}`) and Buffer.
  {
    files: ['scripts/**'],
    languageOptions: { ecmaVersion: 'latest', globals: { Buffer: 'readonly' } },
  },
]);
