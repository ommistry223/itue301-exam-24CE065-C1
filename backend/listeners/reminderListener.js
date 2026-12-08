const appointmentEmitter = require('../events/appointmentEvents');

/**
 * Registers the asynchronous reminder listener on the shared EventEmitter.
 * Simulates a 2-second SMS reminder without blocking HTTP responses, and
 * catches errors safely so the server never crashes.
 */
appointmentEmitter.on('appointment-booked', (payload) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = payload || {};
    const formattedDate =
      date instanceof Date ? date.toISOString().slice(0, 10) : String(date || '');

    console.log(
      `[REMINDER] start ${new Date().toISOString()} | appointmentNo=${appointmentNo} | doctor=${doctorName} | date=${formattedDate} | timeSlot=${timeSlot}`
    );

    setTimeout(() => {
      try {
        console.log(
          `[REMINDER] done ${new Date().toISOString()} | appointmentNo=${appointmentNo} | doctor=${doctorName} | date=${formattedDate} | timeSlot=${timeSlot}`
        );
      } catch (innerError) {
        console.error('[REMINDER] error during delayed reminder:', innerError.message);
      }
    }, 2000);
  } catch (error) {
    console.error('[REMINDER] listener error:', error.message);
  }
});
