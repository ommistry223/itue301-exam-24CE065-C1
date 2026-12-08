const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const { appCache, clearDoctorCache } = require('../utils/cache');

/**
 * Escapes special regular expression characters in user-supplied filter strings.
 */
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * GET /api/v1/doctors
 * Lists doctors with optional specialization and availability filters.
 * Uses a 60-second node-cache layer and sets the X-Cache (HIT / MISS) header.
 */
async function getDoctors(req, res, next) {
  try {
    const filter = {};
    const { specialization } = req.query;
    const availabilityParam = req.query.isAvailable ?? req.query.available;

    const specKey =
      specialization && String(specialization).trim() !== ''
        ? String(specialization).trim().toLowerCase()
        : 'all';

    if (specKey !== 'all') {
      filter.specialization = {
        $regex: new RegExp(escapeRegex(String(specialization).trim()), 'i'),
      };
    }

    let availKey = 'all';
    if (availabilityParam !== undefined && availabilityParam !== '') {
      if (availabilityParam === 'true') {
        filter.isAvailable = true;
        availKey = 'true';
      } else if (availabilityParam === 'false') {
        filter.isAvailable = false;
        availKey = 'false';
      } else {
        return res.status(400).json({
          success: false,
          message: 'Availability filter must be true or false.',
        });
      }
    }

    const cacheKey =
      specKey === 'all' && availKey === 'all'
        ? 'doctors:all'
        : `doctors:spec=${specKey}:avail=${availKey}`;
    const cachedDoctors = appCache.get(cacheKey);

    if (cachedDoctors !== undefined) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        message: 'Doctors fetched successfully',
        data: cachedDoctors,
      });
    }

    const doctors = await Doctor.find(filter)
      .select('userId name specialization qualification experience consultationFee isAvailable')
      .sort({ name: 1 })
      .lean();

    appCache.set(cacheKey, doctors);
    res.set('X-Cache', 'MISS');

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
 * Invalidates cached doctor responses immediately after updating MongoDB.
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

    // Clear cached doctor listings so patients see the latest availability
    clearDoctorCache();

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
