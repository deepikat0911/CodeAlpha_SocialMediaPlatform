import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../context/AuthContext';
import { notificationsAPI } from '../services/api';
import { formatRelativeTime } from '../components/PostCard';

export default function NotificationsPage() {
  const { setUnreadNotifications } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    notificationsAPI
      .getNotifications()
      .then(({ data }) => {
        if (!active) return;
        setNotifications(data.notifications || []);
        setUnreadNotifications(data.unreadCount || 0);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [setUnreadNotifications]);

  const handleMarkRead = async (notif) => {
    if (notif.is_read) return;
    try {
      await notificationsAPI.markRead(notif.id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n))
      );
      setUnreadNotifications((c) => Math.max(0, c - 1));
    } catch (_) {}
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsAPI.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadNotifications(0);
    } catch (_) {}
  };

  return (
    <MainLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h1 style={{ margin: 0, fontSize: '1.45rem', fontWeight: 800 }}>Notifications</h1>
        {notifications.some((n) => !n.is_read) && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleMarkAllRead}>
            Mark all as read
          </button>
        )}
      </div>

      {loading ? (
        <div className="spinner-wrapper">
          <div className="spinner" />
        </div>
      ) : notifications.length === 0 ? (
        <div className="card empty-state">
          <h3>All caught up!</h3>
          <p>When someone follows you, likes your post, or leaves a comment, it will appear here.</p>
        </div>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          {notifications.map((notif, idx) => {
            const destination = notif.post_id
              ? `/posts/${notif.post_id}`
              : `/profile/${notif.actor_username}`;

            return (
              <div
                key={notif.id}
                onClick={() => handleMarkRead(notif)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  padding: '15px 18px',
                  background: notif.is_read ? 'var(--bg-surface)' : 'var(--brand-soft)',
                  borderBottom: idx < notifications.length - 1 ? '1px solid var(--border-color)' : 'none',
                  cursor: 'pointer',
                }}
              >
                <Link
                  to={destination}
                  style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}
                >
                  <img
                    src={notif.actor_avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(notif.actor_full_name)}`}
                    alt={notif.actor_full_name}
                    className="avatar"
                  />
                  <div>
                    <div style={{ fontSize: '0.93rem', fontWeight: notif.is_read ? 500 : 700 }}>
                      {notif.message}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {formatRelativeTime(notif.created_at)}
                    </div>
                  </div>
                </Link>

                {!notif.is_read && (
                  <span
                    style={{
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      background: 'var(--brand-primary)',
                      flexShrink: 0,
                    }}
                    title="Unread"
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
    </MainLayout>
  );
}
