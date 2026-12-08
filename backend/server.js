const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDatabase } = require('./config/database');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');
const requestLogger = require('./middleware/requestLogger');
const healthRoutes = require('./routes/healthRoutes');
const authRoutes = require('./routes/authRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');

// Register EventEmitter listeners for asynchronous appointment reminders
require('./listeners/appointmentReminderListener');

// Load environment variables from backend/.env if present
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// Core middleware
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
    exposedHeaders: ['X-Cache'],
  })
);
app.use(express.json());
app.use(requestLogger);

// API v1 routes
app.use('/api/v1/health', healthRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/doctors', doctorRoutes);
app.use('/api/v1/appointments', appointmentRoutes);

// 404 and global error handlers
app.use(notFoundHandler);
app.use(errorHandler);

/**
 * Starts the Express HTTP server and initializes the database connection.
 */
async function startServer() {
  const connected = await connectDatabase();

  // Ensure unique and partial indexes exist before accepting bookings
  if (connected) {
    try {
      await Promise.all([User.init(), Doctor.init(), Appointment.init()]);
    } catch (error) {
      console.error('[Database] Index initialization warning:', error.message);
    }
  }

  app.listen(PORT, () => {
    console.log(`[Server] MediSlot API running on http://localhost:${PORT}`);
  });
}

startServer();
