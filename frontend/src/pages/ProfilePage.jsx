import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import PostCard from '../components/PostCard';
import { useAuth } from '../context/AuthContext';
import { usersAPI, postsAPI } from '../services/api';

export default function ProfilePage() {
  const { username } = useParams();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadProfileAndPosts = async () => {
      setLoading(true);
      setError('');
      try {
        const userRes = await usersAPI.getProfile(username);
        if (!active) return;
        const userData = userRes.data.user;
        setProfile(userData);

        const postsRes = await postsAPI.getPosts({ userId: userData.id, limit: 30 });
        if (!active) return;
        setPosts(postsRes.data.posts || []);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Profile not found.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProfileAndPosts();
    return () => {
      active = false;
    };
  }, [username]);

  const handleFollowToggle = async () => {
    if (!profile) return;
    try {
      const { data } = profile.is_following
        ? await usersAPI.unfollow(profile.id)
        : await usersAPI.follow(profile.id);
      setProfile((prev) => ({
        ...prev,
        is_following: data.is_following,
        followers_count: data.followers_count,
      }));
    } catch (_) {}
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="spinner-wrapper">
          <div className="spinner" />
          <span>Loading profile...</span>
        </div>
      </MainLayout>
    );
  }

  if (error || !profile) {
    return (
      <MainLayout>
        <div className="card empty-state">
          <h3>User not found</h3>
          <p>{error || 'The profile you are looking for does not exist.'}</p>
          <Link to="/explore" className="btn btn-primary btn-sm">
            Explore Users
          </Link>
        </div>
      </MainLayout>
    );
  }

  const isOwnProfile = currentUser && Number(currentUser.id) === Number(profile.id);

  return (
    <MainLayout>
      <div className="card" style={{ marginBottom: '22px' }}>
        <div className="profile-cover">
          {profile.cover_url && <img src={profile.cover_url} alt="Profile cover" />}
        </div>

        <div className="profile-body">
          <div className="profile-avatar-row">
            <img
              src={profile.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.full_name)}`}
              alt={profile.full_name}
              className="avatar avatar-xl"
            />
            {isOwnProfile ? (
              <Link to="/profile/edit" className="btn btn-secondary btn-sm">
                Edit Profile
              </Link>
            ) : (
              <button
                type="button"
                onClick={handleFollowToggle}
                className={`btn btn-sm ${profile.is_following ? 'btn-secondary' : 'btn-primary'}`}
              >
                {profile.is_following ? 'Following' : 'Follow'}
              </button>
            )}
          </div>

          <h1 style={{ margin: '0 0 2px', fontSize: '1.4rem', fontWeight: 800 }}>
            {profile.full_name}
          </h1>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '12px' }}>
            @{profile.username}
          </div>

          {profile.bio && (
            <p style={{ margin: '0 0 12px', fontSize: '0.95rem', lineHeight: 1.55 }}>
              {profile.bio}
            </p>
          )}

          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            {profile.location && <span>&#128205; {profile.location}</span>}
            {profile.website && (
              <a
                href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`}
                target="_blank"
                rel="noreferrer"
                style={{ color: 'var(--brand-primary)', fontWeight: 500 }}
              >
                &#128279; {profile.website}
              </a>
            )}
            <span>
              &#128197; Joined {new Date(profile.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
            </span>
          </div>

          <div className="profile-stats">
            <div className="stat-link">
              <strong>{posts.length}</strong> Posts
            </div>
            <Link to={`/profile/${profile.username}/connections?tab=followers`} className="stat-link">
              <strong>{profile.followers_count}</strong> Followers
            </Link>
            <Link to={`/profile/${profile.username}/connections?tab=following`} className="stat-link">
              <strong>{profile.following_count}</strong> Following
            </Link>
          </div>
        </div>
      </div>

      <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 14px' }}>Posts</h2>

      {posts.length === 0 ? (
        <div className="card empty-state">
          <h3>No posts yet</h3>
          <p>{isOwnProfile ? 'Share your first update from the Home Feed!' : `${profile.full_name} hasn't posted yet.`}</p>
        </div>
      ) : (
        posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            onDeleted={(id) => setPosts((prev) => prev.filter((p) => p.id !== id))}
            onUpdated={(upd) => setPosts((prev) => prev.map((p) => (p.id === upd.id ? upd : p)))}
          />
        ))
      )}
    </MainLayout>
  );
}
