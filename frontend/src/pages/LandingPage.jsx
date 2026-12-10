import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

export default function LandingPage() {
  const { isAuthenticated, loading } = useAuth();

  if (!loading && isAuthenticated) {
    return <Navigate to="/feed" replace />;
  }

  return (
    <div className="landing-wrapper">
      <Navbar />
      <section className="landing-hero">
        <div>
          <div className="hero-pill">ConnectSphere 2.0 &middot; Built for Authentic Communities</div>
          <h1 className="hero-title">
            Where meaningful conversations <span className="hero-gradient-text">come alive.</span>
          </h1>
          <p className="hero-subtitle">
            Share visual stories, follow builders and creators you admire, and engage in thoughtful discussions without algorithmic noise.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn-primary">
              Create Free Account
            </Link>
            <Link to="/login" className="btn btn-secondary">
              Sign In to Feed
            </Link>
          </div>

          <div style={{ display: 'flex', gap: '28px', marginTop: '36px', flexWrap: 'wrap' }}>
            <div>
              <strong style={{ fontSize: '1.35rem', display: 'block' }}>Real-Time</strong>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Likes, threads &amp; alerts</span>
            </div>
            <div>
              <strong style={{ fontSize: '1.35rem', display: 'block' }}>PostgreSQL</strong>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>ACID-backed persistence</span>
            </div>
            <div>
              <strong style={{ fontSize: '1.35rem', display: 'block' }}>Zero Noise</strong>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Chronological &amp; curated feeds</span>
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: '24px', boxShadow: 'var(--shadow-lg)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80"
              alt="Alex Rivera"
              className="avatar"
            />
            <div>
              <div style={{ fontWeight: 700 }}>Alex Rivera</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>@alexrivera &middot; 2h ago</div>
            </div>
          </div>
          <p style={{ margin: '0 0 14px', fontSize: '0.96rem' }}>
            Morning light hitting the studio desk right before our design system critique. Clean typography and generous whitespace always win.
          </p>
          <img
            src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80"
            alt="Workspace preview"
            style={{ borderRadius: '12px', marginBottom: '14px', height: '210px', width: '100%', objectFit: 'cover' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <span>&#10084;&#65039; 128 Likes</span>
            <span>&#128172; 24 Comments</span>
          </div>
        </div>
      </section>
    </div>
  );
}
