import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'
import '@testing-library/jest-dom/vitest'

// Not automatic here since vite.config.ts sets test.globals: false — without
// this, DOM from one test's render() lingers into the next, and any test file
// with multiple renders starts finding duplicate elements across tests.
afterEach(() => {
  cleanup()
})
