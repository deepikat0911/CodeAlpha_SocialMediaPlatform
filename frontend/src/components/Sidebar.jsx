import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  HomeIcon,
  CompassIcon,
  SearchIcon,
  BellIcon,
  UserIcon,
  SettingsIcon,
  LogOutIcon,
} from './Icons';

export default function Sidebar() {
  const { user, unreadNotifications, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { to: '/feed', label: 'Home Feed', icon: <HomeIcon /> },
    { to: '/explore', label: 'Explore', icon: <CompassIcon /> },
    { to: '/search', label: 'Search', icon: <SearchIcon /> },
    {
      to: '/notifications',
      label: 'Notifications',
      icon: <BellIcon />,
      badge: unreadNotifications,
    },
    { to: `/profile/${user?.username}`, label: 'Profile', icon: <UserIcon /> },
    { to: '/settings', label: 'Settings', icon: <SettingsIcon /> },
  ];

  return (
    <aside className="left-rail sidebar-sticky">
      <div className="card" style={{ padding: '14px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
          <img
            src={user?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.full_name || 'U')}`}
            alt={user?.full_name}
            className="avatar"
          />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.full_name}
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              @{user?.username}
            </div>
          </div>
        </div>
      </div>

      <nav className="nav-list" aria-label="Primary Navigation">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.badge > 0 && <span className="nav-pill-badge">{item.badge}</span>}
          </NavLink>
        ))}

        <button
          type="button"
          className="nav-item"
          onClick={() => {
            logout();
            navigate('/login');
          }}
        >
          <LogOutIcon />
          <span>Sign Out</span>
        </button>
      </nav>
    </aside>
  );
}
