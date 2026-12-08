const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getJwtSecret } = require('../middleware/authMiddleware');

/**
 * Formats user fields safely without exposing the password hash.
 */
function formatSafeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
  };
}

/**
 * POST /api/v1/auth/register
 * Registers a new patient account. Any role sent in the request body is ignored.
 */
async function registerPatient(req, res, next) {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.',
      });
    }

    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email is already registered.',
      });
    }

    const trimmedPhone =
      phone !== undefined && phone !== null ? String(phone).trim() : '';

    const userPayload = {
      name: String(name).trim(),
      email: normalizedEmail,
      password,
      role: 'patient',
    };

    if (trimmedPhone !== '') {
      userPayload.phone = trimmedPhone;
    }

    const user = await User.create(userPayload);

    return res.status(201).json({
      success: true,
      message: 'Patient registered successfully',
      data: formatSafeUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/v1/auth/login
 * Authenticates a user (patient, doctor, or admin) and issues a 1-day JWT.
 */
async function loginUser(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      getJwtSecret(),
      { expiresIn: '1h' }
    );

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: formatSafeUser(user),
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  registerPatient,
  loginUser,
};
