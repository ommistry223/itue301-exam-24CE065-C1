import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import {
  fetchDoctorAppointmentsApi,
  fetchDoctorsApi,
  updateAppointmentStatusApi,
  updateDoctorAvailabilityApi,
} from '../services/api';
import {
  APPOINTMENT_STATUSES,
  NEXT_DOCTOR_ACTION,
  formatDateDDMMYYYY,
  getStatusBadgeClass,
} from '../utils/clinicHelpers';

/**
 * Doctor Dashboard (lazy-loaded as a separate DoctorPanel Vite chunk).
 * Displays doctor profile, availability toggle (with backend cache invalidation),
 * and assigned patient appointments with forward-only visit status controls.
 */
function DoctorPanel() {
  const { user, token } = useAuth();

  const [doctorProfile, setDoctorProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingAvailability, setTogglingAvailability] = useState(false);
  const [updatingId, setUpdatingId] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [visitTypeFilter, setVisitTypeFilter] = useState('');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const loadDoctorWorkspace = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [doctorsRes, apptsRes] = await Promise.all([
        fetchDoctorsApi(),
        fetchDoctorAppointmentsApi(
          { status: statusFilter, visitType: visitTypeFilter },
          token
        ),
      ]);

      const allDoctors = doctorsRes.data || [];
      const ownProfile =
        allDoctors.find(
          (doc) => String(doc.userId) === String(user?.id || user?._id)
        ) || null;

      setDoctorProfile(ownProfile);
      setAppointments(apptsRes.data || []);
    } catch (err) {
      setError(err.message || 'Unable to load doctor workspace.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, visitTypeFilter, token, user?.id, user?._id]);

  useEffect(() => {
    loadDoctorWorkspace();
  }, [loadDoctorWorkspace]);

  const stats = useMemo(() => {
    return {
      total: appointments.length,
      booked: appointments.filter((a) => a.status === 'booked').length,
      active: appointments.filter(
        (a) => a.status === 'checked-in' || a.status === 'in-consultation'
      ).length,
      completed: appointments.filter((a) => a.status === 'completed').length,
    };
  }, [appointments]);

  async function handleToggleAvailability() {
    if (!doctorProfile) return;
    const nextValue = !doctorProfile.isAvailable;
    setTogglingAvailability(true);
    setError('');
    setFeedback('');
    try {
      const res = await updateDoctorAvailabilityApi(
        doctorProfile._id,
        nextValue,
        token
      );
      setDoctorProfile(res.data);
      setFeedback(
        `Availability updated to ${res.data.isAvailable ? 'Available' : 'Unavailable'} (doctor directory cache cleared).`
      );
    } catch (err) {
      setError(err.message || 'Failed to update availability.');
    } finally {
      setTogglingAvailability(false);
    }
  }

  async function handleAdvanceStatus(appointmentId, nextStatus) {
    setUpdatingId(appointmentId);
    setError('');
    setFeedback('');
    try {
      const res = await updateAppointmentStatusApi(
        appointmentId,
        nextStatus,
        token
      );
      setFeedback(
        `Appointment ${res.data.appointmentNo} moved to '${res.data.status}'.`
      );
      await loadDoctorWorkspace();
    } catch (err) {
      setError(err.message || 'Failed to update appointment status.');
    } finally {
      setUpdatingId('');
    }
  }

  return (
    <section className="section">
      <div className="container">
        <div className="page-header">
          <div>
            <span className="badge">Doctor Portal</span>
            <h1 className="section-title" style={{ marginTop: '10px' }}>
              {doctorProfile?.name || user?.name}
            </h1>
            <p className="section-description">
              {doctorProfile
                ? `${doctorProfile.specialization} • ${doctorProfile.qualification} • ${doctorProfile.experience} yrs experience • ₹${doctorProfile.consultationFee} base fee`
                : 'Manage your clinic availability and assigned patient consultations.'}
            </p>
          </div>

          {doctorProfile && (
            <div className="availability-control card">
              <div className="availability-meta">
                <span className="muted-small">Clinic Status</span>
                <span
                  className={`status-pill ${
                    doctorProfile.isAvailable
                      ? 'status-pill-success'
                      : 'status-pill-error'
                  }`}
                >
                  {doctorProfile.isAvailable ? 'Available' : 'Unavailable'}
                </span>
              </div>
              <button
                type="button"
                className={`btn ${
                  doctorProfile.isAvailable ? 'btn-secondary' : 'btn-primary'
                }`}
                disabled={togglingAvailability}
                onClick={handleToggleAvailability}
              >
                {togglingAvailability
                  ? 'Updating...'
                  : doctorProfile.isAvailable
                    ? 'Set Unavailable'
                    : 'Set Available'}
              </button>
            </div>
          )}
        </div>

        <div className="stats-grid">
          <div className="card stat-card">
            <span className="stat-label">Assigned Appointments</span>
            <strong className="stat-value">{stats.total}</strong>
          </div>
          <div className="card stat-card">
            <span className="stat-label">Waiting Check-In</span>
            <strong className="stat-value">{stats.booked}</strong>
          </div>
          <div className="card stat-card">
            <span className="stat-label">In Progress</span>
            <strong className="stat-value">{stats.active}</strong>
          </div>
          <div className="card stat-card">
            <span className="stat-label">Completed</span>
            <strong className="stat-value">{stats.completed}</strong>
          </div>
        </div>

        {feedback && (
          <div className="alert alert-success" role="status">
            {feedback}
          </div>
        )}

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <div className="directory-stack">
          <div className="card filter-bar">
            <div className="filter-grid filter-grid-2">
              <div className="form-group">
                <label htmlFor="doctor-status-filter" className="form-label">
                  Filter by Status
                </label>
                <select
                  id="doctor-status-filter"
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
                <label htmlFor="doctor-visit-filter" className="form-label">
                  Filter by Visit Type
                </label>
                <select
                  id="doctor-visit-filter"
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
              <p className="card-text">Loading assigned appointments...</p>
            </div>
          ) : appointments.length === 0 ? (
            <div className="card empty-state">
              <h3 className="card-title">No assigned appointments</h3>
              <p className="card-text">
                {statusFilter || visitTypeFilter
                  ? 'No appointments match the selected filters.'
                  : 'Patients have not booked any slots with you yet.'}
              </p>
            </div>
          ) : (
            <div className="card table-card">
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Ref No.</th>
                      <th>Patient</th>
                      <th>Date</th>
                      <th>Slot</th>
                      <th>Visit Type</th>
                      <th>Fee</th>
                      <th>Status</th>
                      <th>Next Step</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((appt) => {
                      const nextAction = NEXT_DOCTOR_ACTION[appt.status];
                      return (
                        <tr key={appt._id}>
                          <td className="mono-cell">{appt.appointmentNo}</td>
                          <td>
                            <div className="cell-primary">
                              {appt.patientId?.name || 'Patient'}
                            </div>
                            <div className="cell-secondary">
                              {appt.patientId?.phone || appt.patientId?.email || ''}
                            </div>
                          </td>
                          <td>{formatDateDDMMYYYY(appt.date)}</td>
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
                            {nextAction ? (
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                disabled={updatingId === appt._id}
                                onClick={() =>
                                  handleAdvanceStatus(
                                    appt._id,
                                    nextAction.nextStatus
                                  )
                                }
                              >
                                {updatingId === appt._id
                                  ? 'Updating...'
                                  : nextAction.label}
                              </button>
                            ) : (
                              <span className="muted-small">
                                {appt.status === 'completed'
                                  ? 'Completed'
                                  : 'Closed'}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default DoctorPanel;
