import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logoSvg from '../assets/logo.svg';
import { SearchIcon, BellIcon } from './Icons';

export default function Navbar() {
  const { user, isAuthenticated, unreadNotifications, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
  };

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link to={isAuthenticated ? '/feed' : '/'} className="brand-logo">
          <img src={logoSvg} alt="ConnectSphere logo" />
          <span>ConnectSphere</span>
        </Link>

        {isAuthenticated && (
          <form className="topbar-search" onSubmit={handleSearchSubmit}>
            <span className="topbar-search-icon">
              <SearchIcon />
            </span>
            <input
              type="search"
              placeholder="Search people or posts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search ConnectSphere"
            />
          </form>
        )}

        <div className="topbar-actions">
          {isAuthenticated ? (
            <>
              <Link
                to="/notifications"
                className="icon-badge-btn"
                title="Notifications"
                aria-label="Notifications"
              >
                <BellIcon />
                {unreadNotifications > 0 && (
                  <span className="badge-count">
                    {unreadNotifications > 9 ? '9+' : unreadNotifications}
                  </span>
                )}
              </Link>
              <Link to={`/profile/${user.username}`} title={user.full_name}>
                <img
                  src={user.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.full_name)}`}
                  alt={user.full_name}
                  className="avatar avatar-sm"
                />
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
                className="btn btn-secondary btn-sm"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Log In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
