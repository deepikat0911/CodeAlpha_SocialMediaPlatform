import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function UserCard({ person, onToggleFollow }) {
  const { user } = useAuth();
  const isSelf = user && Number(user.id) === Number(person.id);

  return (
    <div
      className="card"
      style={{
        padding: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '14px',
      }}
    >
      <Link
        to={`/profile/${person.username}`}
        style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1 }}
      >
        <img
          src={person.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(person.full_name)}`}
          alt={person.full_name}
          className="avatar"
        />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{person.full_name}</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>@{person.username}</div>
          {person.bio && (
            <p
              style={{
                margin: '4px 0 0',
                fontSize: '0.86rem',
                color: 'var(--text-secondary)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {person.bio}
            </p>
          )}
        </div>
      </Link>

      {!isSelf && onToggleFollow && (
        <button
          type="button"
          onClick={() => onToggleFollow(person)}
          className={`btn btn-sm ${person.is_following ? 'btn-secondary' : 'btn-primary'}`}
        >
          {person.is_following ? 'Following' : 'Follow'}
        </button>
      )}
    </div>
  );
}
