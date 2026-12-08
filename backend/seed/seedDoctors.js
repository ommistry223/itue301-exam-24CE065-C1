const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const { connectDatabase } = require('../config/database');
const User = require('../models/User');
const Doctor = require('../models/Doctor');

// Load backend/.env regardless of the directory where the command is run
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const DEFAULT_SEED_PASSWORD = process.env.SEED_DOCTOR_PASSWORD || 'Doctor@123';

const SEED_DOCTORS = [
  {
    name: 'Dr. Aisha Patel',
    email: 'aisha.patel@medislot.com',
    phone: '9876500001',
    specialization: 'Cardiologist',
    qualification: 'MD, DM (Cardiology)',
    experience: 12,
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Rahul Shah',
    email: 'rahul.shah@medislot.com',
    phone: '9876500002',
    specialization: 'Dermatologist',
    qualification: 'MBBS, MD (Dermatology)',
    experience: 8,
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: 'Dr. Neha Mehta',
    email: 'neha.mehta@medislot.com',
    phone: '9876500003',
    specialization: 'General Physician',
    qualification: 'MBBS, MD (General Medicine)',
    experience: 10,
    consultationFee: 500,
    isAvailable: false,
  },
];

/**
 * Idempotently seeds doctor user accounts and doctor profiles.
 * Existing user passwords and doctor records are preserved.
 */
async function seedDoctors() {
  const connected = await connectDatabase();
  if (!connected) {
    console.error('[Seed] Cannot seed doctors without an active MongoDB connection.');
    process.exit(1);
  }

  try {
    for (const item of SEED_DOCTORS) {
      let user = await User.findOne({ email: item.email });

      if (!user) {
        user = await User.create({
          name: item.name,
          email: item.email,
          password: DEFAULT_SEED_PASSWORD,
          phone: item.phone,
          role: 'doctor',
        });
        console.log(`[Seed] Created user account for ${item.name} (${item.email})`);
      } else {
        console.log(`[Seed] User account already exists for ${item.email}, skipping user creation.`);
      }

      const existingDoctor = await Doctor.findOne({ userId: user._id });

      if (!existingDoctor) {
        await Doctor.create({
          userId: user._id,
          name: item.name,
          specialization: item.specialization,
          qualification: item.qualification,
          experience: item.experience,
          consultationFee: item.consultationFee,
          isAvailable: item.isAvailable,
        });
        console.log(`[Seed] Created doctor profile: ${item.name} (${item.specialization})`);
      } else {
        console.log(`[Seed] Doctor profile already exists for ${item.name}, skipping.`);
      }
    }

    console.log('[Seed] Doctor seeding completed.');
  } catch (error) {
    console.error('[Seed] Error seeding doctors:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDoctors();
