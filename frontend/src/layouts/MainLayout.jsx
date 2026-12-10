import { NavLink } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import RightPanel from '../components/RightPanel';
import { useAuth } from '../context/AuthContext';
import { HomeIcon, CompassIcon, SearchIcon, BellIcon, UserIcon } from '../components/Icons';

export default function MainLayout({ children }) {
  const { user, unreadNotifications } = useAuth();

  return (
    <>
      <Navbar />
      <div className="app-shell">
        <Sidebar />
        <main>{children}</main>
        <RightPanel />
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
        <NavLink to="/feed" className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}>
          <HomeIcon />
          <span>Feed</span>
        </NavLink>
        <NavLink to="/explore" className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}>
          <CompassIcon />
          <span>Explore</span>
        </NavLink>
        <NavLink to="/search" className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}>
          <SearchIcon />
          <span>Search</span>
        </NavLink>
        <NavLink to="/notifications" className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}>
          <BellIcon />
          <span>Alerts{unreadNotifications > 0 ? ` (${unreadNotifications})` : ''}</span>
        </NavLink>
        <NavLink to={`/profile/${user?.username}`} className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}>
          <UserIcon />
          <span>Profile</span>
        </NavLink>
      </nav>
    </>
  );
}
