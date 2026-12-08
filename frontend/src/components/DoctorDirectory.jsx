import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchDoctorsApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { calculateVisitFee } from '../utils/clinicHelpers';
import BookAppointmentModal from './BookAppointmentModal';

/**
 * Reusable doctor directory supporting search, backend specialization &
 * availability filters, X-Cache status display, and patient booking.
 */
function DoctorDirectory({ onBookingSuccess }) {
  const { isAuthenticated, isPatient, isDoctor, token } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [cacheHeader, setCacheHeader] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [specializationFilter, setSpecializationFilter] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('');

  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [bookingBanner, setBookingBanner] = useState('');

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchDoctorsApi({
        specialization: specializationFilter,
        isAvailable: availabilityFilter,
      });
      setDoctors(res.data || []);
      setCacheHeader(res.cacheHeader || '');
    } catch (err) {
      setError(err.message || 'Unable to load doctors.');
    } finally {
      setLoading(false);
    }
  }, [specializationFilter, availabilityFilter]);

  useEffect(() => {
    loadDoctors();
    window.addEventListener('focus', loadDoctors);
    return () => window.removeEventListener('focus', loadDoctors);
  }, [loadDoctors]);

  const specializations = useMemo(() => {
    const base = ['Cardiologist', 'Dermatologist', 'General Physician'];
    const dynamic = doctors.map((doc) => doc.specialization).filter(Boolean);
    return Array.from(new Set([...base, ...dynamic]));
  }, [doctors]);

  const filteredDoctors = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return doctors;
    return doctors.filter(
      (doc) =>
        doc.name.toLowerCase().includes(query) ||
        doc.specialization.toLowerCase().includes(query) ||
        (doc.qualification || '').toLowerCase().includes(query)
    );
  }, [doctors, searchTerm]);

  function handleBookClick(doctor) {
    if (!isAuthenticated) {
      navigate('/');
      return;
    }
    if (isDoctor) {
      setError('Doctor accounts cannot book patient appointments. Please sign in as a patient.');
      return;
    }
    if (isPatient) {
      if (onBookingSuccess) {
        setBookingBanner('');
        setSelectedDoctor(doctor);
      } else {
        navigate(`/book?doctorId=${doctor._id}`);
      }
    }
  }

  function handleBooked(appointment) {
    setSelectedDoctor(null);
    setBookingBanner(
      `Appointment ${appointment.appointmentNo} confirmed with ${appointment.doctorId?.name || 'doctor'} at ${appointment.timeSlot}.`
    );
    if (onBookingSuccess) {
      onBookingSuccess(appointment);
    }
  }

  return (
    <div className="directory-stack">
      <div className="card filter-bar">
        <div className="filter-grid">
          <div className="form-group">
            <label htmlFor="doctor-search" className="form-label">
              Search Doctor
            </label>
            <input
              id="doctor-search"
              type="search"
              className="form-input"
              placeholder="Search by name or speciality..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="specialization-select" className="form-label">
              Specialization
            </label>
            <select
              id="specialization-select"
              className="form-input"
              value={specializationFilter}
              onChange={(e) => setSpecializationFilter(e.target.value)}
            >
              <option value="">All Specializations</option>
              {specializations.map((spec) => (
                <option key={spec} value={spec}>
                  {spec}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="availability-select" className="form-label">
              Availability
            </label>
            <select
              id="availability-select"
              className="form-input"
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
            >
              <option value="">All Doctors</option>
              <option value="true">Available Only</option>
              <option value="false">Currently Unavailable</option>
            </select>
          </div>
        </div>

        <div className="filter-meta-row">
          <span className="muted-small">
            Showing {filteredDoctors.length} specialist
            {filteredDoctors.length === 1 ? '' : 's'}
          </span>
          <div className="filter-meta-actions">
            {cacheHeader && (
              <span
                className={`status-pill ${
                  cacheHeader === 'HIT'
                    ? 'status-pill-success'
                    : 'status-pill-warning'
                }`}
                title="Response X-Cache header from backend node-cache"
              >
                X-Cache: {cacheHeader}
              </span>
            )}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={loadDoctors}
            >
              Refresh
            </button>
          </div>
        </div>
      </div>

      {bookingBanner && (
        <div className="alert alert-success" role="status">
          {bookingBanner}
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="card loading-card">
          <div className="spinner" aria-hidden="true" />
          <p className="card-text">Loading clinic specialists...</p>
        </div>
      ) : filteredDoctors.length === 0 ? (
        <div className="card empty-state">
          <h3 className="card-title">No doctors match your filters</h3>
          <p className="card-text">
            Try clearing the search query or selecting a different availability filter.
          </p>
        </div>
      ) : (
        <div className="doctor-grid">
          {filteredDoctors.map((doctor) => (
            <article key={doctor._id} className="card doctor-card">
              <div className="doctor-card-top">
                <div>
                  <span className="badge">{doctor.specialization}</span>
                  <h3 className="doctor-name">{doctor.name}</h3>
                  <p className="muted-small">
                    {doctor.qualification || 'Clinic Specialist'}
                  </p>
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
                  <span className="metric-value">&#8377;{doctor.consultationFee}</span>
                </div>
                <div className="metric-item">
                  <span className="metric-label">Video (80%)</span>
                  <span className="metric-value">
                    &#8377;{calculateVisitFee(doctor.consultationFee, 'video')}
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-full"
                disabled={!doctor.isAvailable}
                onClick={() => handleBookClick(doctor)}
              >
                {!doctor.isAvailable
                  ? 'Currently Unavailable'
                  : isAuthenticated
                    ? 'Book Appointment'
                    : 'Sign In to Book'}
              </button>
            </article>
          ))}
        </div>
      )}

      {selectedDoctor && (
        <BookAppointmentModal
          doctor={selectedDoctor}
          token={token}
          onClose={() => setSelectedDoctor(null)}
          onBooked={handleBooked}
        />
      )}
    </div>
  );
}

export default DoctorDirectory;
