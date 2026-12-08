const mongoose = require('mongoose');

// Map Mongoose connection readyState codes to human-readable labels
const CONNECTION_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let listenersRegistered = false;

/**
 * Registers Mongoose connection lifecycle listeners once.
 * Never logs connection strings or credentials.
 */
function registerConnectionListeners() {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on('disconnected', () => {
    console.warn('[Database] MongoDB disconnected.');
  });

  mongoose.connection.on('error', (error) => {
    console.error('[Database] MongoDB connection error:', error.message);
  });
}

/**
 * Returns the live MongoDB connection status from Mongoose.
 * @returns {string} One of: disconnected, connected, connecting, disconnecting
 */
function getDatabaseStatus() {
  return CONNECTION_STATES[mongoose.connection.readyState] || 'disconnected';
}

/**
 * Connects to MongoDB Atlas using MONGO_URI from environment variables.
 * If MONGO_URI is not configured yet, logs a clear message and allows the
 * server to start so the health endpoint remains testable.
 */
async function connectDatabase() {
  const mongoUri = process.env.MONGO_URI ? process.env.MONGO_URI.trim() : '';

  if (!mongoUri || mongoUri === 'your_mongodb_atlas_connection_string') {
    console.log(
      '[Database] MongoDB has not been configured yet. Set MONGO_URI in backend/.env when ready.'
    );
    return false;
  }

  registerConnectionListeners();

  try {
    await mongoose.connect(mongoUri);
    console.log('[Database] Connected to MongoDB Atlas successfully.');
    return true;
  } catch (error) {
    console.error('[Database] MongoDB connection failed:', error.message);
    return false;
  }
}

module.exports = {
  connectDatabase,
  getDatabaseStatus,
};
