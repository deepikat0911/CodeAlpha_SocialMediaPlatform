import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import UserCard from '../components/UserCard';
import PostCard from '../components/PostCard';
import { useDebounce } from '../hooks/useDebounce';
import { searchAPI, usersAPI } from '../services/api';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const debouncedQuery = useDebounce(query, 300);

  const [results, setResults] = useState({ users: [], posts: [] });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const qParam = searchParams.get('q') || '';
    if (qParam !== query) setQuery(qParam);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (!trimmed) {
      setResults({ users: [], posts: [] });
      return;
    }

    let active = true;
    setLoading(true);
    searchAPI
      .search(trimmed)
      .then(({ data }) => {
        if (active) setResults({ users: data.users || [], posts: data.posts || [] });
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedQuery]);

  const handleToggleFollow = async (targetUser) => {
    try {
      if (targetUser.is_following) {
        await usersAPI.unfollow(targetUser.id);
      } else {
        await usersAPI.follow(targetUser.id);
      }
      setResults((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === targetUser.id ? { ...u, is_following: !u.is_following } : u
        ),
      }));
    } catch (_) {}
  };

  return (
    <MainLayout>
      <h1 style={{ margin: '0 0 14px', fontSize: '1.45rem', fontWeight: 800 }}>Search</h1>

      <div className="form-group">
        <input
          type="search"
          className="form-input"
          placeholder="Search by name, @username, bio, or post keywords..."
          value={query}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            setSearchParams(val ? { q: val } : {});
          }}
          autoFocus
        />
      </div>

      {loading ? (
        <div className="spinner-wrapper">
          <div className="spinner" />
          <span>Searching ConnectSphere...</span>
        </div>
      ) : !debouncedQuery.trim() ? (
        <div className="card empty-state">
          <h3>Find creators and conversations</h3>
          <p>Type a name, username, or topic above to search across ConnectSphere.</p>
        </div>
      ) : results.users.length === 0 && results.posts.length === 0 ? (
        <div className="card empty-state">
          <h3>No results for "{debouncedQuery}"</h3>
          <p>Try searching with different keywords or a shorter username.</p>
        </div>
      ) : (
        <>
          {results.users.length > 0 && (
            <div style={{ marginBottom: '26px' }}>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 12px' }}>
                People ({results.users.length})
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {results.users.map((person) => (
                  <UserCard
                    key={person.id}
                    person={person}
                    onToggleFollow={handleToggleFollow}
                  />
                ))}
              </div>
            </div>
          )}

          {results.posts.length > 0 && (
            <div>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 12px' }}>
                Posts ({results.posts.length})
              </h2>
              {results.posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onDeleted={(id) =>
                    setResults((prev) => ({
                      ...prev,
                      posts: prev.posts.filter((p) => p.id !== id),
                    }))
                  }
                />
              ))}
            </div>
          )}
        </>
      )}
    </MainLayout>
  );
}
