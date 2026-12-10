import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../context/AuthContext';
import { usersAPI } from '../services/api';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      const { data } = await usersAPI.updatePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      setMessage({ type: 'success', text: data.message });
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Unable to update password.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'Are you sure? This will permanently delete your account, posts, likes, and followers.'
    );
    if (!confirmed) return;

    try {
      await usersAPI.deleteAccount();
      logout();
      navigate('/');
    } catch (_) {}
  };

  return (
    <MainLayout>
      <h1 style={{ margin: '0 0 16px', fontSize: '1.45rem', fontWeight: 800 }}>Account Settings</h1>

      <div className="card" style={{ padding: '22px', marginBottom: '20px' }}>
        <h2 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 700 }}>Profile Overview</h2>
        <p style={{ margin: '0 0 14px', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          Signed in as <strong>{user?.full_name}</strong> (@{user?.username}) &middot; {user?.email}
        </p>
        <Link to="/profile/edit" className="btn btn-secondary btn-sm">
          Edit Profile Details &amp; Photos
        </Link>
      </div>

      <div className="card" style={{ padding: '22px', marginBottom: '20px' }}>
        <h2 style={{ margin: '0 0 14px', fontSize: '1.1rem', fontWeight: 700 }}>Change Password</h2>

        {message.text && (
          <div className={`alert ${message.type === 'error' ? 'alert-error' : 'alert-success'}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handlePasswordChange}>
          <div className="form-group">
            <label className="form-label" htmlFor="current_password">Current Password</label>
            <input
              id="current_password"
              type="password"
              className="form-input"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="new_password">New Password (min 6 characters)</label>
            <input
              id="new_password"
              type="password"
              className="form-input"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
            {saving ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

      <div className="card" style={{ padding: '22px', borderColor: '#fecaca' }}>
        <h2 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 700, color: 'var(--danger)' }}>
          Danger Zone
        </h2>
        <p style={{ margin: '0 0 14px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Permanently delete your ConnectSphere account and all associated content.
        </p>
        <button type="button" className="btn btn-danger btn-sm" onClick={handleDeleteAccount}>
          Delete Account
        </button>
      </div>
    </MainLayout>
  );
}
