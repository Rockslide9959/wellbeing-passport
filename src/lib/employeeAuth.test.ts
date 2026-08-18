import { describe, expect, it } from 'vitest'
import {
  employeeNumberToAuthEmail,
  normalizeEmployeeNumber,
  validateEmployeeNumber,
} from './employeeAuth'

describe('normalizeEmployeeNumber', () => {
  it('trims leading and trailing whitespace', () => {
    expect(normalizeEmployeeNumber('  emp1234  ')).toBe('EMP1234')
  })

  it('uppercases lowercase input', () => {
    expect(normalizeEmployeeNumber('emp-1234')).toBe('EMP-1234')
  })

  it('is idempotent', () => {
    const once = normalizeEmployeeNumber('  emp-1234  ')
    expect(normalizeEmployeeNumber(once)).toBe(once)
  })
})

describe('validateEmployeeNumber', () => {
  it('accepts a well-formed normalized employee number', () => {
    expect(validateEmployeeNumber('EMP-1234')).toEqual({ valid: true })
  })

  it('rejects an empty string', () => {
    expect(validateEmployeeNumber('').valid).toBe(false)
  })

  it('rejects employee numbers shorter than 4 characters', () => {
    expect(validateEmployeeNumber('AB1').valid).toBe(false)
  })

  it('rejects employee numbers longer than 20 characters', () => {
    expect(validateEmployeeNumber('A'.repeat(21)).valid).toBe(false)
  })

  it('rejects disallowed characters such as spaces or underscores', () => {
    expect(validateEmployeeNumber('EMP 1234').valid).toBe(false)
    expect(validateEmployeeNumber('EMP_1234').valid).toBe(false)
  })

  it('rejects lowercase input (validation runs on already-normalized values)', () => {
    expect(validateEmployeeNumber('emp-1234').valid).toBe(false)
  })
})

describe('employeeNumberToAuthEmail', () => {
  it('derives a lowercase, deterministic email from a normalized employee number', () => {
    expect(employeeNumberToAuthEmail('EMP-1234')).toBe('emp-1234@employees.wellbeing-passport.internal')
  })

  it('is deterministic across repeated calls', () => {
    const a = employeeNumberToAuthEmail('EMP-1234')
    const b = employeeNumberToAuthEmail('EMP-1234')
    expect(a).toBe(b)
  })

  it('produces different emails for different employee numbers', () => {
    expect(employeeNumberToAuthEmail('EMP-1234')).not.toBe(employeeNumberToAuthEmail('EMP-5678'))
  })

  it('composes with normalizeEmployeeNumber to handle raw user input end-to-end', () => {
    const raw = '  emp-1234  '
    const email = employeeNumberToAuthEmail(normalizeEmployeeNumber(raw))
    expect(email).toBe('emp-1234@employees.wellbeing-passport.internal')
  })
})
