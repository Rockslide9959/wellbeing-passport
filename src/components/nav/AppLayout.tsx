import { Outlet } from 'react-router-dom'
import { AppNav } from './AppNav'

export function AppLayout() {
  return (
    <div className="app-shell">
      <a className="app-shell__skip-link" href="#main-content">
        Skip to main content
      </a>
      <AppNav />
      <div id="main-content" className="app-shell__content" tabIndex={-1}>
        <Outlet />
      </div>
    </div>
  )
}
