/**
 * Employees authenticate with an employee number, but Firebase Authentication's
 * Email/Password provider requires an email address. This module is the single,
 * well-tested place that normalizes employee numbers and derives the internal,
 * never-user-facing auth email used behind the scenes.
 */

// Uppercase letters, digits and hyphens only, 4-20 characters after normalization.
export const EMPLOYEE_NUMBER_PATTERN = /^[A-Z0-9-]{4,20}$/

// Not a real, deliverable domain — Firebase Auth only requires valid email syntax.
export const EMPLOYEE_AUTH_EMAIL_DOMAIN = 'employees.wellbeing-passport.internal'

/**
 * Normalized case format: trimmed, uppercased. This is the canonical form stored
 * in Firestore and used to derive the auth email, so the same employee number
 * always maps to the same account regardless of how a user typed it in.
 */
export function normalizeEmployeeNumber(rawEmployeeNumber: string): string {
  return rawEmployeeNumber.trim().toUpperCase()
}

export interface EmployeeNumberValidationResult {
  valid: boolean
  error?: string
}

export function validateEmployeeNumber(normalizedEmployeeNumber: string): EmployeeNumberValidationResult {
  if (normalizedEmployeeNumber.length === 0) {
    return { valid: false, error: 'Employee number is required.' }
  }
  if (!EMPLOYEE_NUMBER_PATTERN.test(normalizedEmployeeNumber)) {
    return {
      valid: false,
      error: 'Employee number must be 4-20 characters, using only letters, numbers and hyphens.',
    }
  }
  return { valid: true }
}

/**
 * Deterministically derives the internal Firebase Auth email for a normalized
 * employee number. Never shown in the UI — used only for Auth SDK calls.
 */
export function employeeNumberToAuthEmail(normalizedEmployeeNumber: string): string {
  return `${normalizedEmployeeNumber.toLowerCase()}@${EMPLOYEE_AUTH_EMAIL_DOMAIN}`
}
