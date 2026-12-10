import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { usersAPI } from '../services/api';

export default function RightPanel() {
  const [suggested, setSuggested] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    usersAPI
      .getUsers({ limit: 5, excludeSelf: true })
      .then(({ data }) => {
        if (active) setSuggested(data.users || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleFollow = async (targetUser) => {
    try {
      if (targetUser.is_following) {
        await usersAPI.unfollow(targetUser.id);
      } else {
        await usersAPI.follow(targetUser.id);
      }
      setSuggested((prev) =>
        prev.map((u) =>
          u.id === targetUser.id ? { ...u, is_following: !u.is_following } : u
        )
      );
    } catch (_) {}
  };

  return (
    <aside className="right-rail sidebar-sticky">
      <div className="card" style={{ padding: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>Suggested Creators</h3>
          <Link to="/explore" style={{ fontSize: '0.82rem', color: 'var(--brand-primary)', fontWeight: 600 }}>
            See all
          </Link>
        </div>

        {loading ? (
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>Loading suggestions...</p>
        ) : suggested.length === 0 ? (
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>No suggestions right now.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {suggested.map((person) => (
              <div
                key={person.id}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}
              >
                <Link
                  to={`/profile/${person.username}`}
                  style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}
                >
                  <img
                    src={person.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(person.full_name)}`}
                    alt={person.full_name}
                    className="avatar avatar-sm"
                  />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {person.full_name}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      @{person.username}
                    </div>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => handleToggleFollow(person)}
                  className={`btn btn-sm ${person.is_following ? 'btn-secondary' : 'btn-primary'}`}
                >
                  {person.is_following ? 'Following' : 'Follow'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ marginTop: '14px', padding: '0 6px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
        ConnectSphere &copy; {new Date().getFullYear()} &middot; Built with React, Express &amp; PostgreSQL
      </div>
    </aside>
  );
}
