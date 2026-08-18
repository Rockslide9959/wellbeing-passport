import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  type User,
} from 'firebase/auth'
import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db } from '../../lib/firebase'
import {
  employeeNumberToAuthEmail,
  normalizeEmployeeNumber,
  validateEmployeeNumber,
} from '../../lib/employeeAuth'

export class AuthUserFacingError extends Error {}

export interface RegisterEmployeeInput {
  fullName: string
  employeeNumber: string
  password: string
}

export async function registerEmployee({ fullName, employeeNumber, password }: RegisterEmployeeInput) {
  const trimmedName = fullName.trim()
  if (trimmedName.length === 0) {
    throw new AuthUserFacingError('Please enter your full name.')
  }

  const normalizedEmployeeNumber = normalizeEmployeeNumber(employeeNumber)
  const validation = validateEmployeeNumber(normalizedEmployeeNumber)
  if (!validation.valid) {
    throw new AuthUserFacingError(validation.error ?? 'Please enter a valid employee number.')
  }

  if (password.length < 8) {
    throw new AuthUserFacingError('Password must be at least 8 characters long.')
  }

  const authEmail = employeeNumberToAuthEmail(normalizedEmployeeNumber)

  let credential
  try {
    credential = await createUserWithEmailAndPassword(auth, authEmail, password)
  } catch (error) {
    throw new AuthUserFacingError(mapAuthErrorToMessage(error, 'register'))
  }

  try {
    await setDoc(doc(db, 'users', credential.user.uid), {
      uid: credential.user.uid,
      fullName: trimmedName,
      employeeNumber: normalizedEmployeeNumber,
      role: 'employee',
      createdAt: serverTimestamp(),
    })
  } catch (error) {
    // The Auth account exists but the profile write failed (e.g. rules rejected
    // it). Roll back the orphaned Auth account so the employee number is free
    // to retry, rather than leaving a half-created account behind.
    await credential.user.delete().catch(() => undefined)
    throw new AuthUserFacingError(mapAuthErrorToMessage(error, 'register'))
  }

  return credential.user
}

export interface LoginEmployeeInput {
  employeeNumber: string
  password: string
}

export async function loginEmployee({ employeeNumber, password }: LoginEmployeeInput) {
  const normalizedEmployeeNumber = normalizeEmployeeNumber(employeeNumber)
  const authEmail = employeeNumberToAuthEmail(normalizedEmployeeNumber)

  try {
    const credential = await signInWithEmailAndPassword(auth, authEmail, password)
    return credential.user
  } catch (error) {
    throw new AuthUserFacingError(mapAuthErrorToMessage(error, 'login'))
  }
}

export async function logout() {
  await signOut(auth)
}

export interface ChangePasswordInput {
  currentPassword: string
  newPassword: string
}

export async function changeOwnPassword(user: User, { currentPassword, newPassword }: ChangePasswordInput) {
  if (newPassword.length < 8) {
    throw new AuthUserFacingError('New password must be at least 8 characters long.')
  }
  if (!user.email) {
    throw new AuthUserFacingError('Unable to verify your account. Please log out and back in, then try again.')
  }

  try {
    const credential = EmailAuthProvider.credential(user.email, currentPassword)
    await reauthenticateWithCredential(user, credential)
    await updatePassword(user, newPassword)
  } catch (error) {
    throw new AuthUserFacingError(mapAuthErrorToMessage(error, 'changePassword'))
  }
}

function mapAuthErrorToMessage(error: unknown, context: 'register' | 'login' | 'changePassword'): string {
  const code = isFirebaseAuthError(error) ? error.code : undefined

  switch (code) {
    case 'auth/email-already-in-use':
      return 'That employee number is already registered. Try logging in instead.'
    case 'auth/invalid-email':
      return 'Please enter a valid employee number.'
    case 'auth/weak-password':
      return 'Password must be at least 8 characters long.'
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return context === 'changePassword'
        ? 'Current password is incorrect.'
        : 'Incorrect employee number or password.'
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.'
    default:
      return context === 'register'
        ? 'Could not create your account. Please try again.'
        : context === 'changePassword'
          ? 'Could not change your password. Please try again.'
          : 'Could not log in. Please try again.'
  }
}

function isFirebaseAuthError(error: unknown): error is { code: string } {
  return typeof error === 'object' && error !== null && 'code' in error && typeof (error as { code: unknown }).code === 'string'
}
