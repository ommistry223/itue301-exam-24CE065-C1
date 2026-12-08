import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  bookAppointmentApi,
  fetchBookedSlotsApi,
  fetchDoctorsApi,
} from '../services/api';
import {
  TIME_SLOTS,
  VISIT_TYPES,
  calculateVisitFee,
  getTodayDateString,
  isTimeSlotPast,
} from '../utils/clinicHelpers';

function getDefaultBookingDate() {
  const today = getTodayDateString();
  const anySlotOpenToday = TIME_SLOTS.some((slot) => !isTimeSlotPast(today, slot));
  if (anySlotOpenToday) {
    return today;
  }
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const year = tomorrow.getFullYear();
  const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const day = String(tomorrow.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Protected patient booking page (/book).
 * Uses controlled inputs for doctor, date, timeSlot, and visitType, and
 * derives "Payable fee" during render rather than storing it in state.
 */
function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorId, setDoctorId] = useState(
    () => searchParams.get('doctorId') || ''
  );
  const [date, setDate] = useState(() => getDefaultBookingDate());
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [bookedSlots, setBookedSlots] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedConfirmation, setBookedConfirmation] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadDoctors() {
      setLoadingDoctors(true);
      try {
        const res = await fetchDoctorsApi();
        if (!active) return;
        const list = res.data || [];
        setDoctors(list);

        if (!doctorId && list.length > 0) {
          const firstAvailable = list.find((d) => d.isAvailable) || list[0];
          setDoctorId(firstAvailable._id);
        }
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Unable to load doctors.');
      } finally {
        if (active) setLoadingDoctors(false);
      }
    }

    loadDoctors();
    window.addEventListener('focus', loadDoctors);
    return () => {
      active = false;
      window.removeEventListener('focus', loadDoctors);
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadTakenSlots() {
      if (!doctorId || !date) {
        setBookedSlots([]);
        return;
      }
      try {
        const res = await fetchBookedSlotsApi(doctorId, date);
        if (!active) return;
        setBookedSlots(res.data?.bookedSlots || []);
      } catch {
        if (!active) return;
        setBookedSlots([]);
      }
    }

    loadTakenSlots();
    return () => {
      active = false;
    };
  }, [doctorId, date]);

  // Derived during render from selected doctor and visitType (not stored in state)
  const selectedDoctor = doctors.find((doc) => doc._id === doctorId) || null;
  const payableFee = selectedDoctor
    ? calculateVisitFee(selectedDoctor.consultationFee, visitType)
    : 0;
  const allSlotsPassedForDate = TIME_SLOTS.every((slot) =>
    isTimeSlotPast(date, slot)
  );

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setBookedConfirmation(null);

    try {
      const response = await bookAppointmentApi(
        { doctorId, date, timeSlot, visitType },
        token
      );
      setBookedConfirmation(response.data);
      const slotsRes = await fetchBookedSlotsApi(doctorId, date);
      setBookedSlots(slotsRes.data?.bookedSlots || []);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Unable to book appointment.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="section">
      <div className="container">
        <div className="page-header">
          <div>
            <span className="badge">Patient Booking</span>
            <h1 className="section-title" style={{ marginTop: '10px' }}>
              Book a Clinic Appointment
            </h1>
            <p className="section-description">
              Select your specialist, preferred date, morning slot, and visit
              type. Video consultations apply an automatic 20% discount.
            </p>
          </div>
          <Link to="/my-appointments" className="btn btn-secondary">
            View My Appointments
          </Link>
        </div>

        <div className="booking-layout">
          <form onSubmit={handleSubmit} className="card auth-form">
            <div className="form-group">
              <label htmlFor="book-doctor" className="form-label">
                Select Doctor
              </label>
              <select
                id="book-doctor"
                className="form-input"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                disabled={loadingDoctors}
                required
              >
                {doctors.map((doc) => (
                  <option key={doc._id} value={doc._id}>
                    {doc.name} &mdash; {doc.specialization} (&#8377;
                    {doc.consultationFee})
                    {doc.isAvailable ? '' : ' [Unavailable]'}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-grid filter-grid-2">
              <div className="form-group">
                <label htmlFor="book-date" className="form-label">
                  Appointment Date
                </label>
                <input
                  id="book-date"
                  type="date"
                  className="form-input"
                  min={getTodayDateString()}
                  value={date}
                  onChange={(e) => {
                    const nextDate = e.target.value;
                    setDate(nextDate);
                    if (isTimeSlotPast(nextDate, timeSlot)) {
                      const nextOpen =
                        TIME_SLOTS.find((s) => !isTimeSlotPast(nextDate, s)) ||
                        '';
                      setTimeSlot(nextOpen);
                    }
                  }}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="book-slot" className="form-label">
                  Time Slot
                </label>
                <select
                  id="book-slot"
                  className="form-input"
                  value={allSlotsPassedForDate ? '' : timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  required
                >
                  {allSlotsPassedForDate && (
                    <option value="" disabled>
                      All slots passed for today
                    </option>
                  )}
                  {TIME_SLOTS.map((slot) => {
                    const isPast = isTimeSlotPast(date, slot);
                    const isTaken = bookedSlots.includes(slot);
                    return (
                      <option key={slot} value={slot} disabled={isPast}>
                        {slot}
                        {isPast
                          ? ' (Time Passed)'
                          : isTaken
                            ? ' (Already Booked)'
                            : ''}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="book-visit-type" className="form-label">
                Visit Type
              </label>
              <select
                id="book-visit-type"
                className="form-input"
                value={visitType}
                onChange={(e) => setVisitType(e.target.value)}
                required
              >
                {VISIT_TYPES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="fee-summary-bar" aria-live="polite">
              <span>Payable fee: &#8377;{payableFee}</span>
              <span className="muted-small">
                {visitType === 'video' ? '80% of consultation fee' : '100% clinic fee'}
              </span>
            </div>

            {error && (
              <div className="alert alert-error" role="alert">
                {error}
              </div>
            )}

            {bookedConfirmation && (
              <div className="alert alert-success" role="status">
                Appointment booked! Reference number:{' '}
                <strong>{bookedConfirmation.appointmentNo}</strong> (Fee: &#8377;
                {bookedConfirmation.fee}).{' '}
                <Link to="/my-appointments" className="text-link">
                  Go to My Appointments
                </Link>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={submitting || loadingDoctors || !doctorId}
            >
              {submitting ? 'Booking Appointment...' : 'Confirm Booking'}
            </button>
          </form>

          <aside className="card">
            <h2 className="card-title">Selected Specialist Details</h2>
            {selectedDoctor ? (
              <div className="status-rows" style={{ marginTop: '14px' }}>
                <div className="status-row">
                  <span className="status-label">Doctor</span>
                  <span className="status-value">{selectedDoctor.name}</span>
                </div>
                <div className="status-row">
                  <span className="status-label">Specialization</span>
                  <span className="status-value">
                    {selectedDoctor.specialization}
                  </span>
                </div>
                <div className="status-row">
                  <span className="status-label">Clinic Status</span>
                  <span
                    className={`status-pill ${
                      selectedDoctor.isAvailable
                        ? 'status-pill-success'
                        : 'status-pill-error'
                    }`}
                  >
                    {selectedDoctor.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </div>
                <div className="status-row">
                  <span className="status-label">In-Person Fee</span>
                  <span className="status-value">
                    &#8377;{selectedDoctor.consultationFee}
                  </span>
                </div>
                <div className="status-row">
                  <span className="status-label">Video Fee (80%)</span>
                  <span className="status-value">
                    &#8377;
                    {calculateVisitFee(selectedDoctor.consultationFee, 'video')}
                  </span>
                </div>
              </div>
            ) : (
              <p className="card-text">Loading specialist summary...</p>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}

export default BookAppointmentPage;
