const express = require('express');
const {
  getDoctors,
  updateDoctorAvailability,
} = require('../controllers/doctorController');
const { authGuard, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/v1/doctors
router.get('/', getDoctors);

// PATCH /api/v1/doctors/:id
router.patch('/:id', authGuard, authorize('doctor'), updateDoctorAvailability);

module.exports = router;
