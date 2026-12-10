import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { postsAPI } from '../services/api';
import { HeartIcon, CommentIcon } from './Icons';

export function formatRelativeTime(isoDate) {
  const diffSec = Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000);
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
  return new Date(isoDate).toLocaleDateString();
}

export default function PostCard({ post, onDeleted, onUpdated }) {
  const { user, isAuthenticated } = useAuth();
  const [liked, setLiked] = useState(Boolean(post.is_liked));
  const [likesCount, setLikesCount] = useState(post.likes_count || 0);
  const [editing, setEditing] = useState(false);
  const [editCaption, setEditCaption] = useState(post.caption || '');
  const [saving, setSaving] = useState(false);

  const isOwner = user && Number(user.id) === Number(post.user_id);

  const handleLikeToggle = async () => {
    if (!isAuthenticated) return;
    const nextLiked = !liked;
    setLiked(nextLiked);
    setLikesCount((c) => (nextLiked ? c + 1 : Math.max(0, c - 1)));

    try {
      const { data } = nextLiked
        ? await postsAPI.likePost(post.id)
        : await postsAPI.unlikePost(post.id);
      setLikesCount(data.likes_count);
      setLiked(data.is_liked);
    } catch (_) {
      setLiked(!nextLiked);
      setLikesCount(post.likes_count || 0);
    }
  };

  const handleSaveEdit = async () => {
    setSaving(true);
    try {
      const { data } = await postsAPI.updatePost(post.id, { caption: editCaption });
      setEditing(false);
      if (onUpdated) onUpdated(data.post);
    } catch (_) {
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post permanently?')) return;
    try {
      await postsAPI.deletePost(post.id);
      if (onDeleted) onDeleted(post.id);
    } catch (_) {}
  };

  return (
    <article className="card post-card">
      <div className="post-header">
        <Link to={`/profile/${post.username}`} className="post-author">
          <img
            src={post.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(post.full_name)}`}
            alt={post.full_name}
            className="avatar"
          />
          <div>
            <span className="post-author-name">{post.full_name}</span>
            <span className="post-meta">
              @{post.username} &middot; {formatRelativeTime(post.created_at)}
            </span>
          </div>
        </Link>

        {isOwner && (
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setEditing((v) => !v)}
            >
              {editing ? 'Cancel' : 'Edit'}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ color: 'var(--danger)' }}
              onClick={handleDelete}
            >
              Delete
            </button>
          </div>
        )}
      </div>

      {editing ? (
        <div style={{ marginBottom: '14px' }}>
          <textarea
            className="form-textarea"
            value={editCaption}
            onChange={(e) => setEditCaption(e.target.value)}
            rows={3}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '8px' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleSaveEdit}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      ) : (
        post.caption && <p className="post-caption">{post.caption}</p>
      )}

      {post.image_url && (
        <Link to={`/posts/${post.id}`} className="post-image-wrap" style={{ display: 'block' }}>
          <img src={post.image_url} alt="Post attachment" loading="lazy" />
        </Link>
      )}

      <div className="post-actions">
        <button
          type="button"
          className={`action-btn ${liked ? 'liked' : ''}`}
          onClick={handleLikeToggle}
          aria-label="Like post"
        >
          <HeartIcon filled={liked} />
          <span>{likesCount}</span>
        </button>

        <Link to={`/posts/${post.id}`} className="action-btn">
          <CommentIcon />
          <span>{post.comments_count || 0}</span>
        </Link>

        <Link
          to={`/posts/${post.id}`}
          className="action-btn"
          style={{ marginLeft: 'auto', fontSize: '0.82rem' }}
        >
          View thread &rarr;
        </Link>
      </div>
    </article>
  );
}
