import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import type { UserProfile } from './types/user'

// Mutable per-test auth state that the mocked Firebase modules below read from,
// so each test can simulate a different signed-in user/profile without
// re-mocking modules (vi.mock factories are hoisted and only run once).
let mockUser: { uid: string } | null = null
let mockProfile: UserProfile | null = null

vi.mock('./lib/firebase', () => ({
  auth: {},
  db: {},
}))

vi.mock('firebase/auth', () => ({
  onAuthStateChanged: (_auth: unknown, callback: (user: { uid: string } | null) => void) => {
    callback(mockUser)
    return () => undefined
  },
}))

vi.mock('firebase/firestore', () => ({
  doc: vi.fn(),
  collection: vi.fn(),
  query: vi.fn(),
  where: vi.fn(),
  orderBy: vi.fn(),
  limit: vi.fn(),
  // Serves both the AuthProvider's single-document profile subscription
  // (exists/data) and the notifications list's query subscription (docs) —
  // whichever shape the caller reads, this snapshot supports it.
  onSnapshot: (_ref: unknown, callback: (snapshot: unknown) => void) => {
    callback({ exists: () => mockProfile !== null, data: () => mockProfile as UserProfile, docs: [] })
    return () => undefined
  },
}))

function setLocation(path: string) {
  window.history.pushState({}, '', path)
}

beforeEach(() => {
  mockUser = null
  mockProfile = null
})

afterEach(() => {
  setLocation('/')
})

describe('App routing', () => {
  it('redirects an unauthenticated visitor to the login page', async () => {
    render(<App />)
    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument()
  })

  it('redirects an unauthenticated visitor away from a protected route', async () => {
    setLocation('/passport')
    render(<App />)
    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument()
  })

  it('lets a signed-in employee reach an employee route', async () => {
    mockUser = { uid: 'employee-1' }
    mockProfile = { uid: 'employee-1', fullName: 'Employee One', employeeNumber: 'EMP-0001', role: 'employee' } as UserProfile
    setLocation('/')
    render(<App />)
    expect(await screen.findByRole('heading', { name: /Welcome/ })).toBeInTheDocument()
  })

  it('redirects a signed-in employee away from an admin-only route', async () => {
    mockUser = { uid: 'employee-1' }
    mockProfile = { uid: 'employee-1', fullName: 'Employee One', employeeNumber: 'EMP-0001', role: 'employee' } as UserProfile
    setLocation('/admin')
    render(<App />)
    expect(await screen.findByRole('heading', { name: /Welcome/ })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Manager console' })).not.toBeInTheDocument()
  })

  it('lets a signed-in admin reach an admin-only route', async () => {
    mockUser = { uid: 'admin-1' }
    mockProfile = { uid: 'admin-1', fullName: 'Admin One', employeeNumber: 'ADMIN-0001', role: 'admin' } as UserProfile
    setLocation('/admin')
    render(<App />)
    expect(await screen.findByRole('heading', { name: 'Manager console' })).toBeInTheDocument()
  })
})
