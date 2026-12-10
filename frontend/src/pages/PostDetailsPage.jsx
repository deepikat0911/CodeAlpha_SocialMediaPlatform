import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import PostCard, { formatRelativeTime } from '../components/PostCard';
import { useAuth } from '../context/AuthContext';
import { postsAPI, commentsAPI } from '../services/api';

export default function PostDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([postsAPI.getPostById(id), postsAPI.getComments(id)])
      .then(([postRes, commentsRes]) => {
        if (!active) return;
        setPost(postRes.data.post);
        setComments(commentsRes.data.comments || []);
      })
      .catch(() => {
        if (active) setPost(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await postsAPI.addComment(id, newComment.trim());
      setComments((prev) => [...prev, data.comment]);
      setPost((prev) => ({ ...prev, comments_count: (prev.comments_count || 0) + 1 }));
      setNewComment('');
    } catch (_) {
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveCommentEdit = async (commentId) => {
    if (!editingText.trim()) return;
    try {
      const { data } = await commentsAPI.updateComment(commentId, editingText.trim());
      setComments((prev) => prev.map((c) => (c.id === commentId ? data.comment : c)));
      setEditingId(null);
    } catch (_) {}
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await commentsAPI.deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      setPost((prev) => ({
        ...prev,
        comments_count: Math.max(0, (prev.comments_count || 1) - 1),
      }));
    } catch (_) {}
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="spinner-wrapper">
          <div className="spinner" />
        </div>
      </MainLayout>
    );
  }

  if (!post) {
    return (
      <MainLayout>
        <div className="card empty-state">
          <h3>Post not found</h3>
          <p>This post may have been deleted.</p>
          <Link to="/feed" className="btn btn-primary btn-sm">
            Back to Feed
          </Link>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div style={{ marginBottom: '12px' }}>
        <Link to="/feed" style={{ fontSize: '0.88rem', color: 'var(--brand-primary)', fontWeight: 600 }}>
          &larr; Back to Feed
        </Link>
      </div>

      <PostCard
        post={post}
        onDeleted={() => navigate('/feed')}
        onUpdated={(updated) => setPost(updated)}
      />

      <div className="card" style={{ padding: '18px' }}>
        <h3 style={{ margin: '0 0 14px', fontSize: '1.05rem', fontWeight: 700 }}>
          Comments ({comments.length})
        </h3>

        <form onSubmit={handleAddComment} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Write a thoughtful reply..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            maxLength={1000}
          />
          <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
            {submitting ? 'Posting...' : 'Reply'}
          </button>
        </form>

        {comments.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            No comments yet. Start the conversation!
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {comments.map((comment) => {
              const isAuthor = user && Number(user.id) === Number(comment.user_id);
              return (
                <div
                  key={comment.id}
                  style={{
                    padding: '12px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <Link
                      to={`/profile/${comment.username}`}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <img
                        src={comment.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(comment.full_name)}`}
                        alt={comment.full_name}
                        className="avatar avatar-sm"
                      />
                      <div>
                        <strong style={{ fontSize: '0.88rem' }}>{comment.full_name}</strong>{' '}
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          @{comment.username} &middot; {formatRelativeTime(comment.created_at)}
                        </span>
                      </div>
                    </Link>

                    {isAuthor && (
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            setEditingId(comment.id);
                            setEditingText(comment.content);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{ color: 'var(--danger)' }}
                          onClick={() => handleDeleteComment(comment.id)}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>

                  {editingId === comment.id ? (
                    <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                      <input
                        type="text"
                        className="form-input"
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                      />
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => handleSaveCommentEdit(comment.id)}
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <p style={{ margin: 0, fontSize: '0.92rem', paddingLeft: '42px' }}>
                      {comment.content}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
