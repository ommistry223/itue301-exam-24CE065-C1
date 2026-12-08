const appointmentEmitter = require('../events/appointmentEvents');

/**
 * Registers an asynchronous listener for booked appointments.
 * Simulates sending an SMS reminder 2 seconds after booking without blocking
 * the HTTP response returned to the patient.
 */
appointmentEmitter.on('appointment-booked', (payload) => {
  const {
    appointmentNo,
    patientName,
    patientPhone,
    doctorName,
    date,
    timeSlot,
    visitType,
  } = payload;

  setTimeout(() => {
    const formattedDate =
      date instanceof Date ? date.toISOString().slice(0, 10) : String(date);
    const contact = patientPhone || 'no phone on file';

    console.log(
      `[Reminder] Asynchronous SMS sent to ${patientName} (${contact}): Appointment ${appointmentNo} with ${doctorName} (${visitType}) on ${formattedDate} at ${timeSlot}.`
    );
  }, 2000);
});
