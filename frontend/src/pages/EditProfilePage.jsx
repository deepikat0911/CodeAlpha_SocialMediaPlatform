import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../context/AuthContext';
import { usersAPI } from '../services/api';

export default function EditProfilePage() {
  const { user, updateUserState } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    username: user?.username || '',
    bio: user?.bio || '',
    location: user?.location || '',
    website: user?.website || '',
    avatar_url: user?.avatar_url || '',
    cover_url: user?.cover_url || '',
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, val]) => formData.append(key, val));
      if (avatarFile) formData.append('avatar', avatarFile);
      if (coverFile) formData.append('cover_image', coverFile);

      const { data } = await usersAPI.updateProfile(formData);
      updateUserState(data.user);
      setSuccess('Profile updated!');
      setTimeout(() => navigate(`/profile/${data.user.username}`), 700);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <MainLayout>
      <div className="card" style={{ padding: '24px' }}>
        <h1 style={{ margin: '0 0 6px', fontSize: '1.4rem', fontWeight: 800 }}>Edit Profile</h1>
        <p style={{ margin: '0 0 20px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Customize how you appear across ConnectSphere.
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="full_name">Full Name</label>
            <input
              id="full_name"
              name="full_name"
              className="form-input"
              value={form.full_name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              className="form-input"
              value={form.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="bio">Bio (max 300 chars)</label>
            <textarea
              id="bio"
              name="bio"
              className="form-textarea"
              maxLength={300}
              value={form.bio}
              onChange={handleChange}
              placeholder="Tell people about yourself..."
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="location">Location</label>
              <input
                id="location"
                name="location"
                className="form-input"
                placeholder="San Francisco, CA"
                value={form.location}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="website">Website</label>
              <input
                id="website"
                name="website"
                className="form-input"
                placeholder="https://yoursite.com"
                value={form.website}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="avatar">Upload New Profile Picture</label>
            <input
              id="avatar"
              type="file"
              accept="image/*"
              className="form-input"
              onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="cover_image">Upload New Cover Banner</label>
            <input
              id="cover_image"
              type="file"
              accept="image/*"
              className="form-input"
              onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '18px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate(-1)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </MainLayout>
  );
}
