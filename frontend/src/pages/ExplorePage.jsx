import { useState, useEffect } from 'react';
import MainLayout from '../layouts/MainLayout';
import UserCard from '../components/UserCard';
import PostCard from '../components/PostCard';
import { usersAPI, postsAPI } from '../services/api';

export default function ExplorePage() {
  const [users, setUsers] = useState([]);
  const [recentPosts, setRecentPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      usersAPI.getUsers({ limit: 12, excludeSelf: true }),
      postsAPI.getPosts({ page: 1, limit: 15, feed: 'explore' }),
    ])
      .then(([uRes, pRes]) => {
        if (!active) return;
        setUsers(uRes.data.users || []);
        setRecentPosts(pRes.data.posts || []);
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
      setUsers((prev) =>
        prev.map((u) =>
          u.id === targetUser.id ? { ...u, is_following: !u.is_following } : u
        )
      );
    } catch (_) {}
  };

  return (
    <MainLayout>
      <h1 style={{ margin: '0 0 16px', fontSize: '1.45rem', fontWeight: 800 }}>
        Explore ConnectSphere
      </h1>

      {loading ? (
        <div className="spinner-wrapper">
          <div className="spinner" />
          <span>Discovering people &amp; posts...</span>
        </div>
      ) : (
        <>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 12px', color: 'var(--text-secondary)' }}>
            People to Follow
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '28px' }}>
            {users.map((person) => (
              <UserCard
                key={person.id}
                person={person}
                onToggleFollow={handleToggleFollow}
              />
            ))}
          </div>

          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 12px', color: 'var(--text-secondary)' }}>
            Recent Community Posts
          </h2>
          {recentPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onDeleted={(id) => setRecentPosts((prev) => prev.filter((p) => p.id !== id))}
              onUpdated={(upd) => setRecentPosts((prev) => prev.map((p) => (p.id === upd.id ? upd : p)))}
            />
          ))}
        </>
      )}
    </MainLayout>
  );
}
