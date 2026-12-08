export const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

export const VISIT_TYPES = [
  { value: 'in-person', label: 'In-Person Visit' },
  { value: 'video', label: 'Video Consultation (20% Off)' },
];

export const APPOINTMENT_STATUSES = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

export const NEXT_DOCTOR_ACTION = {
  booked: { nextStatus: 'checked-in', label: 'Check In' },
  'checked-in': { nextStatus: 'in-consultation', label: 'Start Consultation' },
  'in-consultation': { nextStatus: 'completed', label: 'Complete Visit' },
};

/**
 * Returns today's local date in YYYY-MM-DD format for date input min bounds.
 */
export function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns true if the given HH:MM slot on the selected YYYY-MM-DD date has
 * already passed in local time.
 */
export function isTimeSlotPast(dateStr, timeSlot) {
  if (!dateStr || !timeSlot || dateStr !== getTodayDateString()) {
    return false;
  }
  const [hour, minute] = timeSlot.split(':').map(Number);
  const slotMinutes = hour * 60 + minute;
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  return slotMinutes <= nowMinutes;
}

/**
 * Formats an ISO date string as DD/MM/YYYY in UTC to match appointment dates.
 */
export function formatDateDDMMYYYY(dateValue) {
  if (!dateValue) return '-';
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return '-';
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Computes consultation fee (80% rounded to nearest rupee for video visits).
 */
export function calculateVisitFee(consultationFee, visitType) {
  const baseFee = Number(consultationFee) || 0;
  if (visitType === 'video') {
    return Math.round(baseFee * 0.8);
  }
  return baseFee;
}

/**
 * Maps appointment status values to CSS badge classes.
 */
export function getStatusBadgeClass(status) {
  switch (status) {
    case 'booked':
      return 'status-pill status-pill-info';
    case 'checked-in':
      return 'status-pill status-pill-primary';
    case 'in-consultation':
      return 'status-pill status-pill-warning';
    case 'completed':
      return 'status-pill status-pill-success';
    case 'cancelled':
      return 'status-pill status-pill-grey';
    default:
      return 'status-pill status-pill-grey';
  }
}
