const EventEmitter = require('events');

// Shared event emitter for appointment lifecycle events
const appointmentEmitter = new EventEmitter();

module.exports = appointmentEmitter;
