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
 * Formats an ISO date string into a readable clinic date (e.g. 15 Dec 2026).
 */
export function formatDisplayDate(dateValue) {
  if (!dateValue) return '-';
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return '-';
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * Mirrors backend fee logic for previewing video vs in-person pricing.
 */
export function calculateVisitFee(consultationFee, visitType) {
  const baseFee = Number(consultationFee) || 0;
  if (visitType === 'video') {
    return Math.round(baseFee * 0.8);
  }
  return baseFee;
}

/**
 * Maps appointment status values to CSS badge modifiers.
 */
export function getStatusBadgeClass(status) {
  switch (status) {
    case 'booked':
      return 'status-pill status-pill-info';
    case 'checked-in':
      return 'status-pill status-pill-warning';
    case 'in-consultation':
      return 'status-pill status-pill-primary';
    case 'completed':
      return 'status-pill status-pill-success';
    case 'cancelled':
      return 'status-pill status-pill-error';
    default:
      return 'status-pill status-pill-warning';
  }
}
