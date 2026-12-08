const mongoose = require('mongoose');
const {
  ALLOWED_TIME_SLOTS,
  ALLOWED_VISIT_TYPES,
} = require('../utils/appointmentConstants');

/**
 * Parses a YYYY-MM-DD date string strictly and returns a UTC midnight Date,
 * or null if the date string is malformed or does not exist on the calendar.
 */
function parseStrictDate(dateValue) {
  if (typeof dateValue !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateValue.trim())) {
    return null;
  }

  const trimmed = dateValue.trim();
  const parsed = new Date(`${trimmed}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  // Ensure calendar dates like 2026-02-30 do not silently roll over
  if (parsed.toISOString().slice(0, 10) !== trimmed) {
    return null;
  }

  return parsed;
}

/**
 * Returns today's local calendar date normalized to UTC midnight for fair comparison.
 */
function getTodayDateUtc() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return new Date(`${year}-${month}-${day}T00:00:00.000Z`);
}

/**
 * Validates required booking fields, date, time slot, and visit type.
 */
function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !date || !timeSlot || !visitType) {
    return res.status(400).json({
      success: false,
      message: 'doctorId, date, timeSlot, and visitType are required.',
    });
  }

  if (!mongoose.Types.ObjectId.isValid(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid doctorId format.',
    });
  }

  const normalizedDate = parseStrictDate(date);
  if (!normalizedDate) {
    return res.status(400).json({
      success: false,
      message: 'Invalid date. Please use YYYY-MM-DD format.',
    });
  }

  if (normalizedDate < getTodayDateUtc()) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date cannot be in the past.',
    });
  }

  if (!ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `Invalid timeSlot. Allowed slots: ${ALLOWED_TIME_SLOTS.join(', ')}`,
    });
  }

  if (!ALLOWED_VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: `Invalid visitType. Allowed values: ${ALLOWED_VISIT_TYPES.join(', ')}`,
    });
  }

  req.normalizedAppointmentDate = normalizedDate;
  return next();
}

module.exports = validateAppointment;
