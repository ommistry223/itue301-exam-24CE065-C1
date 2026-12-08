const crypto = require('crypto');
const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const {
  ALLOWED_VISIT_TYPES,
  APPOINTMENT_STATUSES,
  ALLOWED_STATUS_TRANSITIONS,
} = require('../utils/appointmentConstants');

/**
 * Generates a unique human-readable appointment reference number.
 */
function generateAppointmentNumber(dateObj) {
  const datePart = dateObj.toISOString().slice(0, 10).replace(/-/g, '');
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `MS-${datePart}-${suffix}`;
}

/**
 * POST /api/v1/appointments
 * Books a new appointment for an authenticated patient.
 * Server computes fee and relies on MongoDB's partial unique index to block
 * concurrent double bookings atomically.
 */
async function bookAppointment(req, res, next) {
  try {
    const { doctorId, timeSlot, visitType } = req.body;
    const appointmentDate = req.normalizedAppointmentDate;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    if (!doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Selected doctor is currently unavailable for appointments.',
      });
    }

    // Calculate fee server-side; never trust client-submitted fee values
    const calculatedFee =
      visitType === 'video'
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    const appointment = await Appointment.create({
      appointmentNo: generateAppointmentNumber(appointmentDate),
      patientId: req.user._id,
      doctorId: doctor._id,
      date: appointmentDate,
      timeSlot,
      visitType,
      fee: calculatedFee,
      status: 'booked',
    });

    await appointment.populate(
      'doctorId',
      'name specialization qualification experience consultationFee isAvailable'
    );

    return res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      data: appointment,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'This appointment slot is already booked.',
      });
    }
    return next(error);
  }
}

/**
 * GET /api/v1/appointments/my
 * Lists appointments belonging to the authenticated patient with optional
 * status and visitType filters.
 */
async function getMyAppointments(req, res, next) {
  try {
    const filter = { patientId: req.user._id };
    const { status, visitType } = req.query;

    if (status && String(status).trim() !== '') {
      const normalizedStatus = String(status).trim();
      if (!APPOINTMENT_STATUSES.includes(normalizedStatus)) {
        return res.status(400).json({
          success: false,
          message: `Invalid status filter. Allowed values: ${APPOINTMENT_STATUSES.join(', ')}`,
        });
      }
      filter.status = normalizedStatus;
    }

    if (visitType && String(visitType).trim() !== '') {
      const normalizedVisitType = String(visitType).trim();
      if (!ALLOWED_VISIT_TYPES.includes(normalizedVisitType)) {
        return res.status(400).json({
          success: false,
          message: `Invalid visitType filter. Allowed values: ${ALLOWED_VISIT_TYPES.join(', ')}`,
        });
      }
      filter.visitType = normalizedVisitType;
    }

    const appointments = await Appointment.find(filter)
      .populate(
        'doctorId',
        'name specialization qualification experience consultationFee isAvailable'
      )
      .sort({ date: 1, timeSlot: 1 });

    return res.status(200).json({
      success: true,
      message: 'Appointments fetched successfully',
      data: appointments,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/v1/appointments/:id/cancel
 * Cancels a booked appointment owned by the authenticated patient,
 * releasing the slot for future bookings while keeping the record.
 */
async function cancelAppointment(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid appointment ID format.',
      });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    if (appointment.patientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only cancel your own appointments.',
      });
    }

    if (appointment.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'This appointment is already cancelled.',
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel an appointment with status '${appointment.status}'.`,
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    return res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully',
      data: appointment,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/v1/appointments/:id/status
 * Advances an assigned appointment through the forward visit workflow:
 * booked -> checked-in -> in-consultation -> completed.
 */
async function updateAppointmentStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status: nextStatus } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid appointment ID format.',
      });
    }

    if (!nextStatus || !APPOINTMENT_STATUSES.includes(nextStatus)) {
      return res.status(400).json({
        success: false,
        message: `Valid status is required (${APPOINTMENT_STATUSES.join(', ')}).`,
      });
    }

    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) {
      return res.status(403).json({
        success: false,
        message: 'Doctor profile not found for this account.',
      });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    if (appointment.doctorId.toString() !== doctor._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only update appointments assigned to you.',
      });
    }

    if (appointment.status === 'cancelled' || appointment.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: `Cannot update status of a ${appointment.status} appointment.`,
      });
    }

    const expectedNextStatus = ALLOWED_STATUS_TRANSITIONS[appointment.status];
    if (nextStatus !== expectedNextStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${appointment.status}' to '${nextStatus}'. Expected '${expectedNextStatus}'.`,
      });
    }

    appointment.status = nextStatus;
    await appointment.save();

    return res.status(200).json({
      success: true,
      message: 'Appointment status updated successfully',
      data: appointment,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus,
};
