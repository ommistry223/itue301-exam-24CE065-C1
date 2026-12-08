const express = require('express');
const {
  bookAppointment,
  getMyAppointments,
  getDoctorAppointments,
  getBookedSlots,
  cancelAppointment,
  updateAppointmentStatus,
} = require('../controllers/appointmentController');
const { authGuard, authorize } = require('../middleware/authMiddleware');
const validateAppointment = require('../middleware/validateAppointment');

const router = express.Router();

// POST /api/v1/appointments
router.post('/', authGuard, authorize('patient'), validateAppointment, bookAppointment);

// GET /api/v1/appointments/my
router.get('/my', authGuard, authorize('patient'), getMyAppointments);

// GET /api/v1/appointments/doctor
router.get('/doctor', authGuard, authorize('doctor'), getDoctorAppointments);

// GET /api/v1/appointments/slots
router.get('/slots', getBookedSlots);

// PATCH /api/v1/appointments/:id/cancel
router.patch('/:id/cancel', authGuard, authorize('patient'), cancelAppointment);

// PATCH /api/v1/appointments/:id/status
router.patch('/:id/status', authGuard, authorize('doctor'), updateAppointmentStatus);

module.exports = router;
