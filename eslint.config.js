// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const boundaries = require('eslint-plugin-boundaries');

// Architecture rules: see docs/architecture.md, section 2.
const elements = [
  { type: 'app', pattern: 'src/app', partialMatch: false },
  // part = the folder or file inside the feature: screens, components, hooks, model, api.ts
  { type: 'feature', pattern: 'src/features/*/*', partialMatch: false, capture: ['feature', 'part'] },
  { type: 'store', pattern: 'src/store', partialMatch: false },
  { type: 'components', pattern: 'src/components', partialMatch: false },
  { type: 'lib', pattern: 'src/lib', partialMatch: false },
  { type: 'theme', pattern: 'src/theme', partialMatch: false },
  { type: 'contracts', pattern: 'src/contracts', partialMatch: false },
];

const to = (...types) => ({ to: { element: { types } } });
const featurePublicApi = { to: { element: { type: 'feature', captured: [{ part: 'api.ts' }, { part: 'model' }] } } };

const policies = [
  { from: { element: { type: 'app' } }, allow: to('app', 'feature', 'components', 'store', 'lib', 'theme') },
  // A feature may use all of its own files, but only the api.ts and model/ of another feature.
  {
    from: { element: { type: 'feature' } },
    allow: { to: { element: { type: 'feature', captured: { feature: '{{ from.element.captured.feature }}' } } } },
  },
  { from: { element: { type: 'feature' } }, allow: featurePublicApi },
  { from: { element: { type: 'feature' } }, allow: to('components', 'store', 'lib', 'theme', 'contracts') },
  { from: { element: { type: 'store' } }, allow: featurePublicApi },
  { from: { element: { type: 'store' } }, allow: to('store', 'lib', 'contracts') },
  { from: { element: { type: 'components' } }, allow: to('components', 'theme') },
  { from: { element: { type: 'lib' } }, allow: to('lib', 'contracts') },
  { from: { element: { type: 'theme' } }, allow: to('theme') },
  { from: { element: { type: 'contracts' } }, allow: to('contracts') },
];

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { boundaries },
    settings: {
      'import/resolver': {
        typescript: { project: './tsconfig.json', alwaysTryTypes: true },
      },
      'boundaries/elements': elements,
    },
    rules: {
      'boundaries/dependencies': ['error', { default: 'disallow', policies }],
    },
  },
  {
    // The shared contract moves to packages/contracts and must stay dependency-free apart from zod.
    files: ['src/contracts/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ regex: '^(?!zod$|\\./)', message: 'Contracts may only import zod and sibling contract files.' }] }],
    },
  },
  {
    // Pure domain helpers must run in Node (tests, API) without React Native.
    files: ['src/lib/money.ts', 'src/lib/date.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ regex: '^(react|react-native|expo)', message: 'Keep money/date helpers free of React Native.' }] }],
    },
  },
]);
