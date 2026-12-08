const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Reads and validates JWT_SECRET from environment variables.
 */
function getJwtSecret() {
  const secret = process.env.JWT_SECRET ? process.env.JWT_SECRET.trim() : '';
  if (!secret || secret === 'your_jwt_secret_here') {
    const error = new Error('JWT_SECRET is not configured on the server');
    error.statusCode = 500;
    throw error;
  }
  return secret;
}

/**
 * Verifies the Authorization Bearer JWT and attaches { id, role } (plus safe
 * profile context) to req.user.
 */
async function authGuard(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please provide a Bearer token.',
      });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token is missing.',
      });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User associated with this token no longer exists.',
      });
    }

    req.user = {
      id: user._id.toString(),
      _id: user._id,
      role: user.role,
      name: user.name,
      phone: user.phone,
    };
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired authentication token.',
      });
    }
    return next(error);
  }
}

/**
 * Restricts route access to users matching one of the permitted roles.
 * @param  {...string} allowedRoles Roles permitted to access the route
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You do not have permission for this action.',
      });
    }

    return next();
  };
}

module.exports = {
  getJwtSecret,
  authGuard,
  authorize,
};
