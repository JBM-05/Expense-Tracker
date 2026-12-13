const expoPreset = require('jest-expo/jest-preset');

// Packages that ship ES modules (immer via RTK's "react-native" export, temporal-polyfill)
// must be transformed too. Extends jest-expo's own allow-list.
const transformable = ['immer', 'temporal-polyfill', 'temporal-spec', 'temporal-utils', 'react-redux', 'redux', '@reduxjs'];

module.exports = {
  preset: 'jest-expo',
  // Tests live in test/, at the same path as the source file they cover (src/lib/money.ts -> test/lib/money.test.ts).
  testMatch: ['<rootDir>/test/**/*.test.{ts,tsx}'],
  setupFiles: [...(expoPreset.setupFiles ?? []), '<rootDir>/jest.setup.js'],
  transformIgnorePatterns: expoPreset.transformIgnorePatterns.map((pattern) =>
    pattern.startsWith('/node_modules/(?!(') ? pattern.replace('/node_modules/(?!(', `/node_modules/(?!(${transformable.join('|')}|`) : pattern,
  ),
};
