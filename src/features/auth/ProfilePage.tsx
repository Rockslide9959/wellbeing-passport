import { useId, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import './auth.css'
import { AuthUserFacingError, changeOwnPassword, logout } from './authService'
import { useAuth } from './useAuth'

export function ProfilePage() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()

  const currentPasswordId = useId()
  const newPasswordId = useId()
  const confirmPasswordId = useId()

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleChangePassword(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setSuccess(false)

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.')
      return
    }
    if (!user) {
      return
    }

    setSubmitting(true)
    try {
      await changeOwnPassword(user, { currentPassword, newPassword })
      setSuccess(true)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setError(err instanceof AuthUserFacingError ? err.message : 'Could not change your password.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <h1>Profile</h1>
        {profile && (
          <dl>
            <dt>Full name</dt>
            <dd>{profile.fullName}</dd>
            <dt>Employee number</dt>
            <dd>{profile.employeeNumber}</dd>
            <dt>Role</dt>
            <dd>{profile.role === 'admin' ? 'Administrator' : 'Employee'}</dd>
          </dl>
        )}

        <h2>Change password</h2>
        <form className="auth-form" onSubmit={handleChangePassword} noValidate>
          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}
          {success && (
            <p role="status" style={{ color: '#146c2e' }}>
              Password changed successfully.
            </p>
          )}
          <div className="auth-field">
            <label htmlFor={currentPasswordId}>Current password</label>
            <input
              id={currentPasswordId}
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>
          <div className="auth-field">
            <label htmlFor={newPasswordId}>New password</label>
            <input
              id={newPasswordId}
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>
          <div className="auth-field">
            <label htmlFor={confirmPasswordId}>Confirm new password</label>
            <input
              id={confirmPasswordId}
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          <button className="auth-submit" type="submit" disabled={submitting}>
            {submitting ? 'Saving…' : 'Change password'}
          </button>
        </form>

        <button className="auth-submit" type="button" onClick={handleLogout} style={{ marginTop: '1.5rem' }}>
          Log out
        </button>
      </div>
    </main>
  )
}
