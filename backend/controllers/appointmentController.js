const crypto = require('crypto');
const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const appointmentEmitter = require('../events/appointmentEvents');
const {
  ALLOWED_VISIT_TYPES,
  APPOINTMENT_STATUSES,
  ACTIVE_APPOINTMENT_STATUSES,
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
 * Builds validated status and visitType query filters for appointment lists.
 */
function buildAppointmentFilters(query, res) {
  const filter = {};
  const { status, visitType } = query;

  if (status && String(status).trim() !== '') {
    const normalizedStatus = String(status).trim();
    if (!APPOINTMENT_STATUSES.includes(normalizedStatus)) {
      res.status(400).json({
        success: false,
        message: `Invalid status filter. Allowed values: ${APPOINTMENT_STATUSES.join(', ')}`,
      });
      return null;
    }
    filter.status = normalizedStatus;
  }

  if (visitType && String(visitType).trim() !== '') {
    const normalizedVisitType = String(visitType).trim();
    if (!ALLOWED_VISIT_TYPES.includes(normalizedVisitType)) {
      res.status(400).json({
        success: false,
        message: `Invalid visitType filter. Allowed values: ${ALLOWED_VISIT_TYPES.join(', ')}`,
      });
      return null;
    }
    filter.visitType = normalizedVisitType;
  }

  return filter;
}

/**
 * POST /api/v1/appointments
 * Books a new appointment for an authenticated patient and emits an
 * asynchronous reminder event.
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

    // Trigger asynchronous SMS reminder without delaying HTTP 201 response
    appointmentEmitter.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      patientName: req.user.name,
      patientPhone: req.user.phone,
      doctorName: doctor.name,
      date: appointment.date,
      timeSlot: appointment.timeSlot,
      visitType: appointment.visitType,
    });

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
 * Lists appointments belonging to the authenticated patient.
 */
async function getMyAppointments(req, res, next) {
  try {
    const extraFilters = buildAppointmentFilters(req.query, res);
    if (!extraFilters) return;

    const appointments = await Appointment.find({
      patientId: req.user._id,
      ...extraFilters,
    })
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
 * GET /api/v1/appointments/doctor
 * Lists appointments assigned to the authenticated doctor.
 */
async function getDoctorAppointments(req, res, next) {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor profile not found for this account.',
      });
    }

    const extraFilters = buildAppointmentFilters(req.query, res);
    if (!extraFilters) return;

    const appointments = await Appointment.find({
      doctorId: doctor._id,
      ...extraFilters,
    })
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization consultationFee isAvailable')
      .sort({ date: 1, timeSlot: 1 });

    return res.status(200).json({
      success: true,
      message: 'Doctor appointments fetched successfully',
      data: appointments,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/v1/appointments/slots?doctorId=...&date=YYYY-MM-DD
 * Returns already booked time slots for a doctor and date without exposing
 * any patient details.
 */
async function getBookedSlots(req, res, next) {
  try {
    const { doctorId, date } = req.query;

    if (!doctorId || !date) {
      return res.status(400).json({
        success: false,
        message: 'doctorId and date query parameters are required.',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(doctorId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid doctorId format.',
      });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date).trim())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date. Please use YYYY-MM-DD format.',
      });
    }

    const normalizedDate = new Date(`${String(date).trim()}T00:00:00.000Z`);
    const activeAppointments = await Appointment.find({
      doctorId,
      date: normalizedDate,
      status: { $in: ACTIVE_APPOINTMENT_STATUSES },
    })
      .select('timeSlot')
      .lean();

    const bookedSlots = activeAppointments.map((item) => item.timeSlot);

    return res.status(200).json({
      success: true,
      message: 'Booked slots fetched successfully',
      data: {
        doctorId,
        date: String(date).trim(),
        bookedSlots,
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/v1/appointments/:id/cancel
 * Cancels a booked appointment owned by the authenticated patient.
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
  getDoctorAppointments,
  getBookedSlots,
  cancelAppointment,
  updateAppointmentStatus,
};
