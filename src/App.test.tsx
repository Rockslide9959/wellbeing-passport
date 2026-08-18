import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from './App'

vi.mock('./lib/firebase', () => ({
  auth: {},
  db: {},
}))

vi.mock('firebase/auth', () => ({
  onAuthStateChanged: (_auth: unknown, callback: (user: null) => void) => {
    callback(null)
    return () => undefined
  },
}))

vi.mock('firebase/firestore', () => ({
  doc: vi.fn(),
  onSnapshot: () => () => undefined,
}))

describe('App', () => {
  it('redirects an unauthenticated visitor to the login page', async () => {
    render(<App />)
    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument()
  })
})
