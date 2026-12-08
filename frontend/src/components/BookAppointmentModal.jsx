import { useEffect, useState } from 'react';
import { bookAppointmentApi, fetchBookedSlotsApi } from '../services/api';
import {
  TIME_SLOTS,
  VISIT_TYPES,
  calculateVisitFee,
  getTodayDateString,
  isTimeSlotPast,
} from '../utils/clinicHelpers';

/**
 * Interactive appointment booking modal connecting to live slot availability
 * and server-side fee calculation / double-booking protection.
 */
function BookAppointmentModal({ doctor, token, onClose, onBooked }) {
  const [date, setDate] = useState(() => getTodayDateString());
  const [timeSlot, setTimeSlot] = useState('');
  const [visitType, setVisitType] = useState('in-person');
  const [bookedSlots, setBookedSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadSlots() {
      if (!doctor?._id || !date) return;
      setLoadingSlots(true);
      setError('');
      try {
        const res = await fetchBookedSlotsApi(doctor._id, date);
        if (!active) return;
        const taken = res.data?.bookedSlots || [];
        setBookedSlots(taken);
        // Reset selected slot if it is already taken on this date
        setTimeSlot((prev) => (taken.includes(prev) ? '' : prev));
      } catch (err) {
        if (!active) return;
        setBookedSlots([]);
        setError(err.message);
      } finally {
        if (active) setLoadingSlots(false);
      }
    }

    loadSlots();
    return () => {
      active = false;
    };
  }, [doctor?._id, date]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!timeSlot) {
      setError('Please select an available morning time slot.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const response = await bookAppointmentApi(
        {
          doctorId: doctor._id,
          date,
          timeSlot,
          visitType,
        },
        token
      );
      onBooked(response.data);
    } catch (err) {
      setError(err.message || 'Unable to book appointment.');
    } finally {
      setSubmitting(false);
    }
  }

  const previewFee = calculateVisitFee(doctor.consultationFee, visitType);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="modal-card card">
        <div className="modal-header">
          <div>
            <span className="badge">{doctor.specialization}</span>
            <h2 id="booking-modal-title" className="modal-title">
              Book with {doctor.name}
            </h2>
            <p className="card-text">
              {doctor.qualification} &bull; {doctor.experience} yrs experience
            </p>
          </div>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            aria-label="Close booking dialog"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="appointment-date" className="form-label">
              Appointment Date
            </label>
            <input
              id="appointment-date"
              type="date"
              className="form-input"
              min={getTodayDateString()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Visit Type</label>
            <div className="visit-toggle-grid">
              {VISIT_TYPES.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`choice-card ${
                    visitType === option.value ? 'choice-card-active' : ''
                  }`}
                  onClick={() => setVisitType(option.value)}
                >
                  <span className="choice-title">{option.label}</span>
                  <span className="choice-price">
                    &#8377;{calculateVisitFee(doctor.consultationFee, option.value)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <div className="slot-header-row">
              <label className="form-label">Morning Time Slot</label>
              {loadingSlots && (
                <span className="muted-small">Checking availability...</span>
              )}
            </div>
            <div className="slot-picker-grid">
              {TIME_SLOTS.map((slot) => {
                const isTaken = bookedSlots.includes(slot);
                const isPast = isTimeSlotPast(date, slot);
                const isDisabled = isTaken || isPast;
                const isSelected = !isDisabled && timeSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={isDisabled}
                    className={`slot-btn ${isSelected ? 'slot-btn-active' : ''} ${
                      isDisabled ? 'slot-btn-taken' : ''
                    }`}
                    onClick={() => setTimeSlot(slot)}
                  >
                    <span>{slot}</span>
                    {isPast ? (
                      <span className="slot-taken-tag">Passed</span>
                    ) : isTaken ? (
                      <span className="slot-taken-tag">Booked</span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="fee-summary-bar">
            <span>Estimated Consultation Fee</span>
            <strong>&#8377;{previewFee}</strong>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || !timeSlot}
            >
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default BookAppointmentModal;
