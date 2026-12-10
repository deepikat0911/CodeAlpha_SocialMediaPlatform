import { useState, useEffect, useCallback } from 'react';
import MainLayout from '../layouts/MainLayout';
import CreatePostBox from '../components/CreatePostBox';
import PostCard from '../components/PostCard';
import { postsAPI } from '../services/api';

export default function HomeFeedPage() {
  const [feedMode, setFeedMode] = useState('all'); // 'all' | 'following'
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  const fetchPosts = useCallback(async (pageNum = 1, mode = feedMode, append = false) => {
    try {
      if (pageNum === 1) setLoading(true);
      else setLoadingMore(true);

      const { data } = await postsAPI.getPosts({ page: pageNum, limit: 10, feed: mode });
      setPosts((prev) => (append ? [...prev, ...data.posts] : data.posts));
      setHasMore(data.pagination.hasMore);
      setPage(pageNum);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load feed.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [feedMode]);

  useEffect(() => {
    fetchPosts(1, feedMode, false);
  }, [feedMode, fetchPosts]);

  const handlePostCreated = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  const handlePostDeleted = (postId) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  };

  const handlePostUpdated = (updatedPost) => {
    setPosts((prev) => prev.map((p) => (p.id === updatedPost.id ? updatedPost : p)));
  };

  return (
    <MainLayout>
      <div className="feed-tabs">
        <button
          type="button"
          className={`feed-tab ${feedMode === 'all' ? 'active' : ''}`}
          onClick={() => setFeedMode('all')}
        >
          For You (Global)
        </button>
        <button
          type="button"
          className={`feed-tab ${feedMode === 'following' ? 'active' : ''}`}
          onClick={() => setFeedMode('following')}
        >
          Following
        </button>
      </div>

      <CreatePostBox onPostCreated={handlePostCreated} />

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="spinner-wrapper">
          <div className="spinner" />
          <span>Loading your feed...</span>
        </div>
      ) : posts.length === 0 ? (
        <div className="card empty-state">
          <h3>Your feed is quiet right now</h3>
          <p>
            {feedMode === 'following'
              ? 'Follow more people in Explore or switch to the Global feed.'
              : 'Be the first to share a post with the community!'}
          </p>
        </div>
      ) : (
        <>
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onDeleted={handlePostDeleted}
              onUpdated={handlePostUpdated}
            />
          ))}

          {hasMore && (
            <div style={{ textAlign: 'center', marginTop: '16px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => fetchPosts(page + 1, feedMode, true)}
                disabled={loadingMore}
              >
                {loadingMore ? 'Loading more...' : 'Load Older Posts'}
              </button>
            </div>
          )}
        </>
      )}
    </MainLayout>
  );
}
