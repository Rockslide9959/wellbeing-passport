/// <reference types="vitest/config" />
import { defineConfig } from 'vite'

// Separate config for Firestore security-rules tests: these need a real Node
// environment talking to the Firestore emulator (via @firebase/rules-unit-testing),
// not jsdom, and must only run when the emulator is up — see npm run test:rules.
export default defineConfig({
  test: {
    environment: 'node',
    globals: false,
    include: ['**/*.rules.test.ts'],
    exclude: ['**/node_modules/**', '**/dist/**'],
    testTimeout: 20000,
    hookTimeout: 20000,
  },
})
