import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchApiHealth, fetchDoctorsApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { TIME_SLOTS, calculateVisitFee } from '../utils/clinicHelpers';

/**
 * MediSlot Healthcare Landing Page connected to live backend health and
 * MongoDB doctor directory data (no hardcoded fake appointments).
 */
function LandingPage() {
  const { isAuthenticated, isDoctor, isPatient } = useAuth();
  const [health, setHealth] = useState({
    loading: true,
    online: false,
    database: 'checking',
    message: 'Checking API...',
  });
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    let active = true;

    async function loadOverview() {
      try {
        const [healthRes, doctorsRes] = await Promise.all([
          fetchApiHealth(),
          fetchDoctorsApi(),
        ]);
        if (!active) return;
        setHealth({
          loading: false,
          online: Boolean(healthRes.success),
          database: healthRes.database || 'disconnected',
          message: healthRes.message || 'MediSlot API is running',
        });
        setDoctors(doctorsRes.data || []);
      } catch {
        if (!active) return;
        setHealth({
          loading: false,
          online: false,
          database: 'unavailable',
          message: 'Backend API offline',
        });
      }
    }

    loadOverview();
    return () => {
      active = false;
    };
  }, []);

  const availableDoctorsCount = doctors.filter((d) => d.isAvailable).length;

  const primaryAction = isDoctor
    ? { to: '/doctor', label: 'Open Doctor Panel' }
    : isPatient
      ? { to: '/patient', label: 'Open Patient Dashboard' }
      : { to: '/doctors', label: 'Browse Specialists' };

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="badge">Multi-Speciality Clinic Platform</span>
            <h1 className="hero-title">
              Book Clinic &amp; Video Consultations in Minutes
            </h1>
            <p className="hero-subtitle">
              MediSlot connects patients with verified clinic specialists,
              protects every morning slot against double booking, and gives
              doctors real-time visit status control.
            </p>
            <div className="hero-actions">
              <Link to={primaryAction.to} className="btn btn-primary">
                {primaryAction.label}
              </Link>
              {!isAuthenticated ? (
                <Link to="/register" className="btn btn-secondary">
                  Create Patient Account
                </Link>
              ) : (
                <Link to="/doctors" className="btn btn-secondary">
                  View All Doctors
                </Link>
              )}
            </div>
          </div>

          <aside className="card status-card" aria-label="Live clinic status">
            <div className="status-card-header">
              <h2 className="status-card-title">Live Clinic Snapshot</h2>
              <span
                className={`status-pill ${
                  health.loading
                    ? 'status-pill-warning'
                    : health.online
                      ? 'status-pill-success'
                      : 'status-pill-error'
                }`}
              >
                {health.loading
                  ? 'Checking'
                  : health.online
                    ? 'API Online'
                    : 'API Offline'}
              </span>
            </div>

            <div className="status-rows">
              <div className="status-row">
                <span className="status-label">MongoDB Atlas</span>
                <span
                  className={`status-pill ${
                    health.database === 'connected'
                      ? 'status-pill-success'
                      : 'status-pill-warning'
                  }`}
                >
                  {health.database}
                </span>
              </div>
              <div className="status-row">
                <span className="status-label">Clinic Specialists</span>
                <span className="status-value">{doctors.length} registered</span>
              </div>
              <div className="status-row">
                <span className="status-label">Available Today</span>
                <span className="status-value">
                  {availableDoctorsCount} accepting bookings
                </span>
              </div>
              <div className="status-row">
                <span className="status-label">Morning Windows</span>
                <span className="status-value">09:00 &ndash; 12:30</span>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header-row">
            <div>
              <h2 className="section-title">Clinic Specialists</h2>
              <p className="section-description">
                Live specialist directory served from MongoDB with cached API
                responses.
              </p>
            </div>
            <Link to="/doctors" className="btn btn-secondary">
              Explore Directory
            </Link>
          </div>

          {doctors.length > 0 ? (
            <div className="doctor-grid">
              {doctors.map((doctor) => (
                <article key={doctor._id} className="card doctor-card">
                  <div className="doctor-card-top">
                    <div>
                      <span className="badge">{doctor.specialization}</span>
                      <h3 className="doctor-name">{doctor.name}</h3>
                      <p className="muted-small">{doctor.qualification}</p>
                    </div>
                    <span
                      className={`status-pill ${
                        doctor.isAvailable
                          ? 'status-pill-success'
                          : 'status-pill-error'
                      }`}
                    >
                      {doctor.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                  </div>

                  <div className="doctor-metrics">
                    <div className="metric-item">
                      <span className="metric-label">Experience</span>
                      <span className="metric-value">{doctor.experience} yrs</span>
                    </div>
                    <div className="metric-item">
                      <span className="metric-label">In-Person</span>
                      <span className="metric-value">
                        &#8377;{doctor.consultationFee}
                      </span>
                    </div>
                    <div className="metric-item">
                      <span className="metric-label">Video (80%)</span>
                      <span className="metric-value">
                        &#8377;{calculateVisitFee(doctor.consultationFee, 'video')}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="card empty-state">
              <p className="card-text">
                {health.loading
                  ? 'Loading specialist list from MediSlot API...'
                  : 'Connect the backend server to view live clinic specialists.'}
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="section section-muted">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">How MediSlot Works</h2>
            <p className="section-description">
              Structured workflows for both patient booking and doctor visit
              management.
            </p>
          </div>

          <div className="feature-grid">
            <article className="card">
              <div className="step-number">01</div>
              <h3 className="card-title">Search &amp; Compare Doctors</h3>
              <p className="card-text">
                Filter specialists by medical field or live availability before
                picking your preferred morning slot.
              </p>
            </article>

            <article className="card">
              <div className="step-number">02</div>
              <h3 className="card-title">In-Person or Video Visit</h3>
              <p className="card-text">
                Book an in-clinic visit at standard consultation fee or choose a
                video visit at 80% of the doctor&rsquo;s fee.
              </p>
            </article>

            <article className="card">
              <div className="step-number">03</div>
              <h3 className="card-title">Live Visit Progression</h3>
              <p className="card-text">
                Doctors track patients smoothly from booked through checked-in,
                in-consultation, and completed statuses.
              </p>
            </article>
          </div>

          <div className="schedule-banner">
            <div className="card">
              <h3 className="card-title">Morning Consultation Slots</h3>
              <p className="card-text">
                30-minute protected intervals with automatic slot release when an
                appointment is cancelled.
              </p>
              <div className="slot-list">
                {TIME_SLOTS.map((slot) => (
                  <span key={slot} className="slot-chip">
                    {slot}
                  </span>
                ))}
              </div>
            </div>

            <div className="card">
              <h3 className="card-title">Role-Based Clinic Portals</h3>
              <p className="card-text">
                Patients manage personal appointments and cancellations, while
                doctors control availability and consultation status.
              </p>
              <div className="hero-actions" style={{ marginTop: '14px' }}>
                <Link to="/login" className="btn btn-primary btn-sm">
                  Patient &amp; Doctor Login
                </Link>
                <Link to="/register" className="btn btn-secondary btn-sm">
                  New Patient Registration
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default LandingPage;
