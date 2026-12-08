import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

/**
 * Patient registration page (/register).
 * Registers a patient account and signs in to /my-appointments.
 */
function RegisterPage() {
  const { registerPatient } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await registerPatient(formData);
      navigate('/my-appointments', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to register patient account.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="section">
      <div className="container">
        <div className="auth-layout">
          <div className="auth-info card">
            <span className="badge">Patient Portal</span>
            <h1 className="auth-title">Create Your Patient Account</h1>
            <p className="card-text">
              Register once to book in-person or video consultations with
              MediSlot specialists, track your upcoming visits, and cancel
              eligible slots anytime.
            </p>
            <ul className="benefit-list">
              <li>Instant slot confirmation with unique appointment number</li>
              <li>20% discount automatically applied on video consultations</li>
              <li>Real-time status tracking from check-in to completion</li>
            </ul>
          </div>

          <div className="card auth-card">
            <h2 className="card-title" style={{ fontSize: '1.25rem' }}>
              Patient Registration
            </h2>
            <p className="muted-small" style={{ marginBottom: '20px' }}>
              Enter your details below (10-digit phone number required if provided).
            </p>

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label htmlFor="reg-name" className="form-label">
                  Full Name
                </label>
                <input
                  id="reg-name"
                  name="name"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Aarav Desai"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="reg-email" className="form-label">
                  Email Address
                </label>
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  className="form-input"
                  placeholder="patient@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="reg-phone" className="form-label">
                  Phone Number (10 digits)
                </label>
                <input
                  id="reg-phone"
                  name="phone"
                  type="tel"
                  pattern="\d{10}"
                  title="Enter a 10-digit phone number"
                  className="form-input"
                  placeholder="9876543210"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="reg-password" className="form-label">
                  Password (min. 6 characters)
                </label>
                <input
                  id="reg-password"
                  name="password"
                  type="password"
                  className="form-input"
                  placeholder="Create a strong password"
                  minLength={6}
                  value={formData.password}
                  onChange={handleChange}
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
                {submitting ? 'Creating Account...' : 'Create Patient Account'}
              </button>
            </form>

            <p className="auth-footer-text">
              Already registered?{' '}
              <Link to="/" className="text-link">
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default RegisterPage;
