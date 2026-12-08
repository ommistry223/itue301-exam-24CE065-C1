const { getDatabaseStatus } = require('../config/database');

/**
 * GET /api/v1/health
 * Returns server status, application message, and real Mongoose connection state.
 */
function getHealthStatus(req, res) {
  res.status(200).json({
    success: true,
    message: 'MediSlot API is running',
    database: getDatabaseStatus(),
  });
}

module.exports = {
  getHealthStatus,
};
