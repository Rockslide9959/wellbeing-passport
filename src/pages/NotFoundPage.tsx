import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <main className="placeholder">
      <h1>Page not found</h1>
      <p>The page you're looking for doesn't exist.</p>
      <Link to="/">Go home</Link>
    </main>
  )
}
