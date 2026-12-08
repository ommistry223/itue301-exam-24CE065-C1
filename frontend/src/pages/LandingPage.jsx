import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchApiHealth } from '../services/api';

const MORNING_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

/**
 * Phase 1 landing page placeholder introducing MediSlot's design direction
 * and live backend connectivity status without hardcoded mock clinic data.
 */
function LandingPage() {
  const [healthState, setHealthState] = useState({
    loading: true,
    reachable: false,
    database: 'unknown',
    message: 'Checking backend API...',
  });

  useEffect(() => {
    let isMounted = true;

    async function checkBackend() {
      try {
        const data = await fetchApiHealth();
        if (!isMounted) return;
        setHealthState({
          loading: false,
          reachable: Boolean(data.success),
          database: data.database || 'disconnected',
          message: data.message || 'MediSlot API is running',
        });
      } catch {
        if (!isMounted) return;
        setHealthState({
          loading: false,
          reachable: false,
          database: 'unavailable',
          message: 'Backend server is offline',
        });
      }
    }

    checkBackend();

    return () => {
      isMounted = false;
    };
  }, []);

  const apiPillClass = healthState.loading
    ? 'status-pill status-pill-warning'
    : healthState.reachable
      ? 'status-pill status-pill-success'
      : 'status-pill status-pill-error';

  const dbPillClass =
    healthState.database === 'connected'
      ? 'status-pill status-pill-success'
      : 'status-pill status-pill-warning';

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="badge">Multi-Speciality Clinic Platform</span>
            <h1 className="hero-title">
              Streamlined Clinic Scheduling for Patients and Doctors
            </h1>
            <p className="hero-subtitle">
              MediSlot brings online specialist discovery, slot-protected
              appointment booking, and structured consultation workflows into one
              clean healthcare workspace.
            </p>
            <div className="hero-actions">
              <Link to="/doctors" className="btn btn-primary">
                Explore Doctors
              </Link>
              <Link to="/login" className="btn btn-secondary">
                Sign In to Portal
              </Link>
            </div>
          </div>

          <aside className="card status-card" aria-label="System foundation status">
            <div className="status-card-header">
              <h2 className="status-card-title">Platform Foundation Status</h2>
              <span className={apiPillClass}>
                {healthState.loading
                  ? 'Checking'
                  : healthState.reachable
                    ? 'API Online'
                    : 'API Offline'}
              </span>
            </div>

            <div className="status-rows">
              <div className="status-row">
                <span className="status-label">Frontend Client</span>
                <span className="status-value">React + Vite Ready</span>
              </div>
              <div className="status-row">
                <span className="status-label">Backend Service</span>
                <span className="status-value">{healthState.message}</span>
              </div>
              <div className="status-row">
                <span className="status-label">MongoDB Atlas</span>
                <span className={dbPillClass}>{healthState.database}</span>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Designed for Real Clinic Workflows</h2>
            <p className="section-description">
              Built with clean separation between patient booking, doctor
              consultation management, and fast API delivery.
            </p>
          </div>

          <div className="feature-grid">
            <article className="card">
              <div className="feature-icon" aria-hidden="true">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </div>
              <h3 className="card-title">Patient Booking</h3>
              <p className="card-text">
                Register securely, browse available clinic specialists, choose
                in-person or video visits, and manage personal appointments.
              </p>
            </article>

            <article className="card">
              <div className="feature-icon" aria-hidden="true">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                </svg>
              </div>
              <h3 className="card-title">Doctor Workspace</h3>
              <p className="card-text">
                Dedicated doctor access to toggle availability and advance
                appointments from booked through consultation completion.
              </p>
            </article>

            <article className="card">
              <div className="feature-icon" aria-hidden="true">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <h3 className="card-title">Slot Integrity</h3>
              <p className="card-text">
                Prevents double bookings per doctor, date, and time slot while
                automatically freeing cancelled slots for other patients.
              </p>
            </article>
          </div>

          <div className="schedule-banner">
            <div className="card">
              <h3 className="card-title">Standard Morning Consultation Slots</h3>
              <p className="card-text">
                Fixed 30-minute clinic intervals prepared for upcoming booking
                validation.
              </p>
              <div className="slot-list">
                {MORNING_SLOTS.map((slot) => (
                  <span key={slot} className="slot-chip">
                    {slot}
                  </span>
                ))}
              </div>
            </div>

            <div className="card">
              <h3 className="card-title">Supported Visit Modes</h3>
              <p className="card-text">
                Patients will be able to select between standard clinic visits
                and discounted video consultations (80% of the specialist fee,
                rounded to the nearest rupee).
              </p>
              <div className="slot-list">
                <span className="slot-chip">In-Person Visit (100% Fee)</span>
                <span className="slot-chip">Video Consultation (80% Fee)</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default LandingPage;
