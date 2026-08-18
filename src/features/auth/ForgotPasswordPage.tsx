import { Link } from 'react-router-dom'
import './auth.css'

export function ForgotPasswordPage() {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Forgot your password?</h1>
        <p>
          Wellbeing Passport accounts use your employee number rather than a personal email address, so
          there isn&apos;t an inbox we can send a self-service reset link to.
        </p>
        <p>
          Please contact your administrator. They can verify your identity and help you regain access to
          your account.
        </p>
        <p className="auth-links">
          <Link to="/login">Back to login</Link>
        </p>
      </div>
    </div>
  )
}
