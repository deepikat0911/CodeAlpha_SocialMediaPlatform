import { useState, useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import UserCard from '../components/UserCard';
import { usersAPI } from '../services/api';

export default function FollowersFollowingPage() {
  const { username } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') === 'following' ? 'following' : 'followers';

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const req =
      activeTab === 'followers'
        ? usersAPI.getFollowers(username)
        : usersAPI.getFollowing(username);

    req
      .then(({ data }) => {
        if (active) setList(data[activeTab] || []);
      })
      .catch(() => {
        if (active) setList([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [username, activeTab]);

  const handleToggleFollow = async (targetUser) => {
    try {
      if (targetUser.is_following) {
        await usersAPI.unfollow(targetUser.id);
      } else {
        await usersAPI.follow(targetUser.id);
      }
      setList((prev) =>
        prev.map((u) =>
          u.id === targetUser.id ? { ...u, is_following: !u.is_following } : u
        )
      );
    } catch (_) {}
  };

  return (
    <MainLayout>
      <div style={{ marginBottom: '14px' }}>
        <Link to={`/profile/${username}`} style={{ fontSize: '0.88rem', color: 'var(--brand-primary)', fontWeight: 600 }}>
          &larr; Back to @{username}
        </Link>
      </div>

      <div className="feed-tabs">
        <button
          type="button"
          className={`feed-tab ${activeTab === 'followers' ? 'active' : ''}`}
          onClick={() => setSearchParams({ tab: 'followers' })}
        >
          Followers
        </button>
        <button
          type="button"
          className={`feed-tab ${activeTab === 'following' ? 'active' : ''}`}
          onClick={() => setSearchParams({ tab: 'following' })}
        >
          Following
        </button>
      </div>

      {loading ? (
        <div className="spinner-wrapper">
          <div className="spinner" />
        </div>
      ) : list.length === 0 ? (
        <div className="card empty-state">
          <h3>No {activeTab} yet</h3>
          <p>
            {activeTab === 'followers'
              ? `@${username} doesn't have any followers yet.`
              : `@${username} isn't following anyone yet.`}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {list.map((person) => (
            <UserCard key={person.id} person={person} onToggleFollow={handleToggleFollow} />
          ))}
        </div>
      )}
    </MainLayout>
  );
}
