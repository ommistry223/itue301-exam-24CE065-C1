import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import {
  cancelAppointmentApi,
  fetchMyAppointmentsApi,
} from '../services/api';
import {
  APPOINTMENT_STATUSES,
  formatDisplayDate,
  getStatusBadgeClass,
} from '../utils/clinicHelpers';
import DoctorDirectory from '../components/DoctorDirectory';

/**
 * Patient Dashboard: manage personal appointments, filter history,
 * cancel eligible bookings, and book new appointments with specialists.
 */
function PatientDashboard() {
  const { user, token } = useAuth();

  const [activeTab, setActiveTab] = useState('appointments');
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const [statusFilter, setStatusFilter] = useState('');
  const [visitTypeFilter, setVisitTypeFilter] = useState('');
  const [cancellingId, setCancellingId] = useState('');

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchMyAppointmentsApi(
        {
          status: statusFilter,
          visitType: visitTypeFilter,
        },
        token
      );
      setAppointments(res.data || []);
    } catch (err) {
      setError(err.message || 'Unable to load your appointments.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, visitTypeFilter, token]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const stats = useMemo(() => {
    return {
      total: appointments.length,
      booked: appointments.filter((a) => a.status === 'booked').length,
      completed: appointments.filter((a) => a.status === 'completed').length,
      cancelled: appointments.filter((a) => a.status === 'cancelled').length,
    };
  }, [appointments]);

  async function handleCancel(appointmentId) {
    setCancellingId(appointmentId);
    setError('');
    setActionMessage('');
    try {
      await cancelAppointmentApi(appointmentId, token);
      setActionMessage('Appointment cancelled and slot released.');
      await loadAppointments();
    } catch (err) {
      setError(err.message || 'Unable to cancel appointment.');
    } finally {
      setCancellingId('');
    }
  }

  async function handleBookingSuccess(newAppointment) {
    setActionMessage(
      `Booked ${newAppointment.appointmentNo} with ${newAppointment.doctorId?.name || 'doctor'} on ${formatDisplayDate(newAppointment.date)} at ${newAppointment.timeSlot}.`
    );
    setActiveTab('appointments');
    await loadAppointments();
  }

  return (
    <section className="section">
      <div className="container">
        <div className="page-header">
          <div>
            <span className="badge">Patient Workspace</span>
            <h1 className="section-title" style={{ marginTop: '10px' }}>
              Welcome, {user?.name}
            </h1>
            <p className="section-description">
              View upcoming visits, filter appointment history, or book a new
              specialist slot.
            </p>
          </div>

          <div className="tab-group" role="tablist" aria-label="Patient sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'appointments'}
              className={`tab-btn ${
                activeTab === 'appointments' ? 'tab-btn-active' : ''
              }`}
              onClick={() => setActiveTab('appointments')}
            >
              My Appointments
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'book'}
              className={`tab-btn ${activeTab === 'book' ? 'tab-btn-active' : ''}`}
              onClick={() => setActiveTab('book')}
            >
              Book New Appointment
            </button>
          </div>
        </div>

        <div className="stats-grid">
          <div className="card stat-card">
            <span className="stat-label">Visible Appointments</span>
            <strong className="stat-value">{stats.total}</strong>
          </div>
          <div className="card stat-card">
            <span className="stat-label">Upcoming Booked</span>
            <strong className="stat-value">{stats.booked}</strong>
          </div>
          <div className="card stat-card">
            <span className="stat-label">Completed Visits</span>
            <strong className="stat-value">{stats.completed}</strong>
          </div>
          <div className="card stat-card">
            <span className="stat-label">Cancelled</span>
            <strong className="stat-value">{stats.cancelled}</strong>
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

        {activeTab === 'appointments' ? (
          <div className="directory-stack">
            <div className="card filter-bar">
              <div className="filter-grid filter-grid-2">
                <div className="form-group">
                  <label htmlFor="patient-status-filter" className="form-label">
                    Filter by Status
                  </label>
                  <select
                    id="patient-status-filter"
                    className="form-input"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="">All Statuses</option>
                    {APPOINTMENT_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="patient-visit-filter" className="form-label">
                    Filter by Visit Type
                  </label>
                  <select
                    id="patient-visit-filter"
                    className="form-input"
                    value={visitTypeFilter}
                    onChange={(e) => setVisitTypeFilter(e.target.value)}
                  >
                    <option value="">All Visit Types</option>
                    <option value="in-person">in-person</option>
                    <option value="video">video</option>
                  </select>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="card loading-card">
                <div className="spinner" aria-hidden="true" />
                <p className="card-text">Loading your appointments...</p>
              </div>
            ) : appointments.length === 0 ? (
              <div className="card empty-state">
                <h3 className="card-title">No appointments found</h3>
                <p className="card-text" style={{ marginBottom: '16px' }}>
                  {statusFilter || visitTypeFilter
                    ? 'Try clearing your status or visit type filters.'
                    : 'You have not booked any clinic visits yet.'}
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setActiveTab('book')}
                >
                  Browse Doctors &amp; Book
                </button>
              </div>
            ) : (
              <div className="card table-card">
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Ref No.</th>
                        <th>Doctor</th>
                        <th>Date</th>
                        <th>Slot</th>
                        <th>Visit Type</th>
                        <th>Fee</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.map((appt) => (
                        <tr key={appt._id}>
                          <td className="mono-cell">{appt.appointmentNo}</td>
                          <td>
                            <div className="cell-primary">
                              {appt.doctorId?.name || 'Doctor'}
                            </div>
                            <div className="cell-secondary">
                              {appt.doctorId?.specialization || ''}
                            </div>
                          </td>
                          <td>{formatDisplayDate(appt.date)}</td>
                          <td>{appt.timeSlot}</td>
                          <td>
                            <span className="slot-chip">{appt.visitType}</span>
                          </td>
                          <td>&#8377;{appt.fee}</td>
                          <td>
                            <span className={getStatusBadgeClass(appt.status)}>
                              {appt.status}
                            </span>
                          </td>
                          <td>
                            {appt.status === 'booked' ? (
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                disabled={cancellingId === appt._id}
                                onClick={() => handleCancel(appt._id)}
                              >
                                {cancellingId === appt._id
                                  ? 'Cancelling...'
                                  : 'Cancel'}
                              </button>
                            ) : (
                              <span className="muted-small">&mdash;</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        ) : (
          <DoctorDirectory onBookingSuccess={handleBookingSuccess} />
        )}
      </div>
    </section>
  );
}

export default PatientDashboard;
