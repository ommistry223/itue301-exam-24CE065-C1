const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');

/**
 * Escapes special regular expression characters in user-supplied filter strings.
 */
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * GET /api/v1/doctors
 * Lists doctors with optional specialization and availability filters.
 */
async function getDoctors(req, res, next) {
  try {
    const filter = {};
    const { specialization } = req.query;
    const availabilityParam = req.query.isAvailable ?? req.query.available;

    if (specialization && String(specialization).trim() !== '') {
      filter.specialization = {
        $regex: new RegExp(escapeRegex(String(specialization).trim()), 'i'),
      };
    }

    if (availabilityParam !== undefined && availabilityParam !== '') {
      if (availabilityParam === 'true') {
        filter.isAvailable = true;
      } else if (availabilityParam === 'false') {
        filter.isAvailable = false;
      } else {
        return res.status(400).json({
          success: false,
          message: 'Availability filter must be true or false.',
        });
      }
    }

    const doctors = await Doctor.find(filter)
      .select('userId name specialization qualification experience consultationFee isAvailable')
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      message: 'Doctors fetched successfully',
      data: doctors,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/v1/doctors/:id
 * Allows an authenticated doctor to toggle only their own availability.
 */
async function updateDoctorAvailability(req, res, next) {
  try {
    const { id } = req.params;
    const { isAvailable } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid doctor ID format.',
      });
    }

    if (typeof isAvailable !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isAvailable must be a boolean (true or false).',
      });
    }

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    if (doctor.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only update your own availability.',
      });
    }

    doctor.isAvailable = isAvailable;
    await doctor.save();

    return res.status(200).json({
      success: true,
      message: 'Doctor availability updated successfully',
      data: doctor,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getDoctors,
  updateDoctorAvailability,
};
