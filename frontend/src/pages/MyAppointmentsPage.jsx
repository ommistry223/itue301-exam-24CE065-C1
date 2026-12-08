import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  cancelAppointmentApi,
  fetchMyAppointmentsApi,
} from '../services/api';
import { APPOINTMENT_STATUSES } from '../utils/clinicHelpers';
import AppointmentCard from '../components/AppointmentCard';

/**
 * Protected patient appointments page (/my-appointments).
 * Fetches GET /api/v1/appointments/my once on mount, filters client-side
 * by status and visitType, handles 401 by logging out to /, and updates
 * cancelled items in local state without a full re-fetch.
 */
function MyAppointmentsPage() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  useEffect(() => {
    let active = true;

    async function loadAppointments() {
      setLoading(true);
      setError('');
      try {
        const res = await fetchMyAppointmentsApi({}, token);
        if (!active) return;
        setAppointments(res.data || []);
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setError('Unable to load your appointments. Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAppointments();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  async function handleCancel(appointmentNo) {
    const target = appointments.find(
      (item) => item.appointmentNo === appointmentNo
    );
    if (!target) return;

    setError('');
    setActionMessage('');
    try {
      const res = await cancelAppointmentApi(target._id, token);
      const updated = res.data;

      // Update the cancelled appointment directly in state (no full re-fetch)
      setAppointments((prev) =>
        prev.map((item) =>
          item._id === updated._id ? { ...item, status: updated.status } : item
        )
      );
      setActionMessage(`Appointment ${appointmentNo} has been cancelled.`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Unable to cancel appointment.');
    }
  }

  // Combine both client-side filters on the already-fetched appointments array
  const filteredAppointments = appointments.filter(
    (item) =>
      (statusFilter === 'All' || item.status === statusFilter) &&
      (visitTypeFilter === 'All' || item.visitType === visitTypeFilter)
  );

  return (
    <section className="section">
      <div className="container">
        <div className="page-header">
          <div>
            <span className="badge">Patient Appointments</span>
            <h1 className="section-title" style={{ marginTop: '10px' }}>
              My Appointments ({user?.name})
            </h1>
            <p className="section-description">
              Track your booked clinic visits, filter by status or visit mode,
              and cancel eligible bookings.
            </p>
          </div>

          <Link to="/book" className="btn btn-primary">
            Book New Appointment
          </Link>
        </div>

        <div className="card filter-bar" style={{ marginBottom: '20px' }}>
          <div className="filter-grid filter-grid-2">
            <div className="form-group">
              <label htmlFor="my-status-filter" className="form-label">
                Filter by Status
              </label>
              <select
                id="my-status-filter"
                className="form-input"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All</option>
                {APPOINTMENT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="my-visit-filter" className="form-label">
                Filter by Visit Type
              </label>
              <select
                id="my-visit-filter"
                className="form-input"
                value={visitTypeFilter}
                onChange={(e) => setVisitTypeFilter(e.target.value)}
              >
                <option value="All">All</option>
                <option value="in-person">in-person</option>
                <option value="video">video</option>
              </select>
            </div>
          </div>
        </div>

        {actionMessage && (
          <div className="alert alert-success" role="status">
            {actionMessage}
          </div>
        )}

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="card loading-card" role="status">
            <div className="spinner" aria-hidden="true" />
            <p className="card-text">Loading your appointments...</p>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="card empty-state">
            <h2 className="card-title">No appointments found</h2>
            <p className="card-text" style={{ marginBottom: '16px' }}>
              {statusFilter !== 'All' || visitTypeFilter !== 'All'
                ? 'No appointments match the selected filters.'
                : 'You have not booked any appointments yet.'}
            </p>
            <Link to="/book" className="btn btn-primary">
              Book an Appointment
            </Link>
          </div>
        ) : (
          <div className="appointment-grid">
            {filteredAppointments.map((appt) => (
              <AppointmentCard
                key={appt._id}
                appointmentNo={appt.appointmentNo}
                doctorName={appt.doctorId?.name || 'Clinic Doctor'}
                date={appt.date}
                timeSlot={appt.timeSlot}
                visitType={appt.visitType}
                status={appt.status}
                fee={appt.fee}
                onCancel={handleCancel}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default MyAppointmentsPage;
