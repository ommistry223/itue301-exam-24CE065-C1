const EventEmitter = require('events');

/**
 * Custom EventEmitter subclass for MediSlot appointment lifecycle events.
 */
class AppointmentEvents extends EventEmitter {}

module.exports = new AppointmentEvents();
