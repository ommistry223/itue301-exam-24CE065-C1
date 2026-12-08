import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { fetchApiHealth, fetchDoctorsApi } from '../services/api';

/**
 * MediSlot entry page (/) combining clinic overview & JWT sign-in.
 * Redirects patients to /my-appointments and doctors to /doctor.
 */
function LoginPage() {
  const { isAuthenticated, role, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [health, setHealth] = useState({
    online: false,
    database: 'checking',
  });
  const [doctorsCount, setDoctorsCount] = useState(0);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(role === 'doctor' ? '/doctor' : '/my-appointments', {
        replace: true,
      });
    }
  }, [isAuthenticated, role, navigate]);

  useEffect(() => {
    let active = true;
    async function loadSummary() {
      try {
        const [h, d] = await Promise.all([fetchApiHealth(), fetchDoctorsApi()]);
        if (!active) return;
        setHealth({
          online: Boolean(h.success),
          database: h.database || 'disconnected',
        });
        setDoctorsCount((d.data || []).length);
      } catch {
        if (!active) return;
        setHealth({ online: false, database: 'offline' });
      }
    }
    loadSummary();
    window.addEventListener('focus', loadSummary);
    return () => {
      active = false;
      window.removeEventListener('focus', loadSummary);
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const user = await login(email, password);
      if (user.role === 'doctor') {
        navigate('/doctor', { replace: true });
      } else {
        navigate('/my-appointments', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="section">
      <div className="container">
        <div className="auth-layout">
          <div className="auth-info card">
            <span className="badge">MediSlot Multi-Speciality Clinic</span>
            <h1 className="auth-title">
              Online Clinic Scheduling &amp; Consultation Portal
            </h1>
            <p className="card-text">
              Patients can book morning clinic or video consultations with
              slot-clash protection and manage bookings. Doctors manage
              availability and guide patients through consultation statuses.
            </p>

            <div className="status-rows" style={{ marginTop: '18px' }}>
              <div className="status-row">
                <span className="status-label">API &amp; MongoDB Atlas</span>
                <span
                  className={`status-pill ${
                    health.database === 'connected'
                      ? 'status-pill-success'
                      : 'status-pill-warning'
                  }`}
                >
                  {health.online ? health.database : 'offline'}
                </span>
              </div>
              <div className="status-row">
                <span className="status-label">Registered Specialists</span>
                <span className="status-value">{doctorsCount} doctors</span>
              </div>
              <div className="status-row">
                <span className="status-label">Morning Slots</span>
                <span className="status-value">09:00 &ndash; 12:30</span>
              </div>
            </div>

            <div className="seed-hint-box">
              <h2 className="seed-hint-title">Seeded Doctor Accounts</h2>
              <ul className="seed-hint-list">
                <li>
                  <code>aisha.patel@medislot.com</code> (Cardiologist)
                </li>
                <li>
                  <code>rahul.shah@medislot.com</code> (Dermatologist)
                </li>
                <li>
                  <code>neha.mehta@medislot.com</code> (General Physician)
                </li>
              </ul>
              <p className="muted-small">
                Browse specialists first on{' '}
                <Link to="/doctors" className="text-link">
                  Doctors Directory
                </Link>{' '}
                or{' '}
                <Link to="/register" className="text-link">
                  Register a new patient
                </Link>
                .
              </p>
            </div>
          </div>

          <div className="card auth-card">
            <h2 className="card-title" style={{ fontSize: '1.3rem' }}>
              Sign In to MediSlot
            </h2>
            <p className="muted-small" style={{ marginBottom: '20px' }}>
              Sign in with your Patient or Doctor credentials.
            </p>

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label htmlFor="login-email" className="form-label">
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="login-password" className="form-label">
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  className="form-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              {error && (
                <div className="alert alert-error" role="alert">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary btn-full"
                disabled={submitting}
              >
                {submitting ? 'Signing In...' : 'Sign In'}
              </button>
            </form>

            <p className="auth-footer-text">
              New patient?{' '}
              <Link to="/register" className="text-link">
                Create a patient account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LoginPage;
