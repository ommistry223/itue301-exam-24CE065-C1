const mongoose = require('mongoose');
const {
  ALLOWED_TIME_SLOTS,
  ALLOWED_VISIT_TYPES,
  APPOINTMENT_STATUSES,
  ACTIVE_APPOINTMENT_STATUSES,
} = require('../utils/appointmentConstants');

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: {
      type: String,
      required: [true, 'Appointment number is required'],
      unique: true,
      trim: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Patient ID is required'],
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: [true, 'Doctor ID is required'],
    },
    date: {
      type: Date,
      required: [true, 'Appointment date is required'],
    },
    timeSlot: {
      type: String,
      required: [true, 'Time slot is required'],
      enum: {
        values: ALLOWED_TIME_SLOTS,
        message: `Time slot must be one of: ${ALLOWED_TIME_SLOTS.join(', ')}`,
      },
    },
    visitType: {
      type: String,
      enum: {
        values: ALLOWED_VISIT_TYPES,
        message: 'Visit type must be in-person or video',
      },
      default: 'in-person',
    },
    fee: {
      type: Number,
      required: [true, 'Appointment fee is required'],
      min: [0, 'Fee cannot be negative'],
    },
    status: {
      type: String,
      enum: {
        values: APPOINTMENT_STATUSES,
        message: 'Invalid appointment status',
      },
      default: 'booked',
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Partial unique compound index prevents concurrent double booking for active
 * appointments while automatically releasing cancelled slots.
 */
appointmentSchema.index(
  { doctorId: 1, date: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ACTIVE_APPOINTMENT_STATUSES },
    },
  }
);

// Compound index for listing a patient's appointments sorted newest first
appointmentSchema.index({ patientId: 1, date: -1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
