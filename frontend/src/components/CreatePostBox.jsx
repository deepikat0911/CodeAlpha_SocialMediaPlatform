import { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { postsAPI } from '../services/api';
import { ImageIcon } from './Icons';

export default function CreatePostBox({ onPostCreated }) {
  const { user } = useAuth();
  const [caption, setCaption] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be under 5MB.');
      return;
    }
    setError('');
    setImageFile(file);
    setImageUrlInput('');
    setPreviewUrl(URL.createObjectURL(file));
  };

  const clearImage = () => {
    setImageFile(null);
    setPreviewUrl('');
    setImageUrlInput('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!caption.trim() && !imageFile && !imageUrlInput.trim()) {
      setError('Write a caption or attach an image before posting.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('caption', caption.trim());
      if (imageFile) {
        formData.append('image', imageFile);
      } else if (imageUrlInput.trim()) {
        formData.append('image_url', imageUrlInput.trim());
      }

      const { data } = await postsAPI.createPost(formData);
      setCaption('');
      clearImage();
      setShowUrlInput(false);
      if (onPostCreated) onPostCreated(data.post);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to publish post.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="card composer-card" onSubmit={handleSubmit}>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="composer-top">
        <img
          src={user?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.full_name || 'U')}`}
          alt={user?.full_name}
          className="avatar"
        />
        <div style={{ flex: 1 }}>
          <textarea
            className="composer-textarea"
            placeholder={`What's on your mind, ${user?.full_name?.split(' ')[0] || 'there'}?`}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            maxLength={2000}
          />

          {showUrlInput && !imageFile && (
            <input
              type="url"
              className="form-input"
              placeholder="Paste an image URL (https://...)"
              value={imageUrlInput}
              onChange={(e) => {
                setImageUrlInput(e.target.value);
                setPreviewUrl(e.target.value);
              }}
              style={{ marginTop: '8px' }}
            />
          )}

          {previewUrl && (
            <div className="composer-preview">
              <img src={previewUrl} alt="Upload preview" onError={() => setPreviewUrl('')} />
              <button type="button" className="composer-remove-img" onClick={clearImage}>
                Remove
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="composer-footer">
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            hidden
          />
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <ImageIcon />
            <span>Upload Photo</span>
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setShowUrlInput((v) => !v)}
          >
            <span>Image URL</span>
          </button>
        </div>

        <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
          {submitting ? 'Publishing...' : 'Post'}
        </button>
      </div>
    </form>
  );
}
