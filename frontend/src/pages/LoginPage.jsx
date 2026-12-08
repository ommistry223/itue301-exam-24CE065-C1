import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

/**
 * Shared sign-in page for Patients and Doctors with role-based redirect.
 */
function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const user = await login(email, password);
      if (user.role === 'doctor') {
        navigate('/doctor', { replace: true });
      } else {
        navigate('/patient', { replace: true });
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
            <span className="badge">Secure JWT Access</span>
            <h1 className="auth-title">Sign In to MediSlot</h1>
            <p className="card-text">
              Patients can browse doctors, book morning slots, and manage visits.
              Doctors can manage availability and update patient consultation
              statuses.
            </p>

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
                New patients can{' '}
                <Link to="/register" className="text-link">
                  register a patient account
                </Link>{' '}
                in seconds.
              </p>
            </div>
          </div>

          <div className="card auth-card">
            <h2 className="card-title" style={{ fontSize: '1.25rem' }}>
              Account Sign In
            </h2>
            <p className="muted-small" style={{ marginBottom: '20px' }}>
              Enter your registered email and password.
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
              Don&rsquo;t have a patient account?{' '}
              <Link to="/register" className="text-link">
                Register now
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LoginPage;
