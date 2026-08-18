import { NavLink } from 'react-router-dom'
import { logout } from '../../features/auth/authService'
import { useAuth } from '../../features/auth/useAuth'
import { ActivitiesIcon, AdminIcon, HistoryIcon, HomeIcon, LogoutIcon, PassportIcon, ProfileIcon } from './NavIcons'
import './nav.css'

const navLinkClass = ({ isActive }: { isActive: boolean }) => `app-nav__link${isActive ? ' app-nav__link--active' : ''}`

export function AppNav() {
  const { profile } = useAuth()

  return (
    <nav className="app-nav" aria-label="Main navigation">
      <div className="app-nav__links">
        <NavLink to="/" end className={navLinkClass}>
          <HomeIcon className="app-nav__icon" />
          <span>Home</span>
        </NavLink>
        <NavLink to="/activities" className={navLinkClass}>
          <ActivitiesIcon className="app-nav__icon" />
          <span>Activities</span>
        </NavLink>
        <NavLink to="/passport" className={navLinkClass}>
          <PassportIcon className="app-nav__icon" />
          <span>Passport</span>
        </NavLink>
        <NavLink to="/history" className={navLinkClass}>
          <HistoryIcon className="app-nav__icon" />
          <span>History</span>
        </NavLink>
        <NavLink to="/profile" className={navLinkClass}>
          <ProfileIcon className="app-nav__icon" />
          <span>Profile</span>
        </NavLink>
        {profile?.role === 'admin' && (
          <NavLink to="/admin" className={navLinkClass}>
            <AdminIcon className="app-nav__icon" />
            <span>Admin</span>
          </NavLink>
        )}
      </div>
      <button type="button" className="app-nav__logout" onClick={() => void logout()}>
        <LogoutIcon className="app-nav__icon" />
        <span>Log out</span>
      </button>
    </nav>
  )
}
