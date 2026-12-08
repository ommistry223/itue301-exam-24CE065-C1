# MediSlot – Clinic Appointment Booking System
## ITUE301 Advanced Web Development Frameworks (Semester 5, Set B) – Practical Examination Report

---

## 1. Project Overview

**MediSlot** is a full-stack multi-speciality clinic appointment booking and consultation management platform built using the MERN stack (MongoDB Atlas, Express.js, React + Vite, Node.js).

- **Patients** can register, log in, search and filter clinic specialists, book morning slots (`09:00`–`12:30`) for `in-person` (100% fee) or `video` (80% fee, rounded to the nearest rupee) visits, filter appointment history, and cancel `booked` appointments.
- **Doctors** can log in, toggle their clinic availability (automatically invalidating the cached doctor list), view assigned appointments, and progress visits forward through `booked` -> `checked-in` -> `in-consultation` -> `completed`.

---

## 2. Database Design (3 Collections)

1. **`User`** (`backend/models/User.js`): `name`, `email` (unique, lowercase), `password` (hashed via `bcryptjs`, `select: false`), `phone`, `role` (`patient`, `doctor`, `admin`), `timestamps`.
2. **`Doctor`** (`backend/models/Doctor.js`): `userId` (ObjectId ref `User`, unique), `name`, `specialization`, `qualification`, `experience`, `consultationFee` (`> 0`), `isAvailable` (`Boolean`), `timestamps`.
3. **`Appointment`** (`backend/models/Appointment.js`): `appointmentNo` (unique), `patientId` (ref `User`), `doctorId` (ref `Doctor`), `date`, `timeSlot` (`09:00`–`12:30`), `visitType` (`in-person`, `video`), `fee`, `status` (`booked`, `checked-in`, `in-consultation`, `completed`, `cancelled`), `timestamps`.
   - **Atomic Concurrency Protection:** A MongoDB partial unique index on `{ doctorId: 1, date: 1, timeSlot: 1 }` covering active statuses (`['booked', 'checked-in', 'in-consultation', 'completed']`) prevents simultaneous double booking (`HTTP 409`) while automatically releasing slots when an appointment transitions to `cancelled`.

---

## 3. Advanced Requirements Evidence

### A. Frontend Code Splitting (`React.lazy` + `Suspense`)
In `frontend/src/App.jsx`, `DoctorPanel` (along with secondary routes) is loaded lazily via `React.lazy(() => import('./pages/DoctorPanel'))` inside `<Suspense>`.

`npm run build` output:
- `dist/assets/index-D0JnzT2o.js` (280.07 kB)
- `dist/assets/DoctorPanel-nvTQTsgj.js` (6.41 kB — separate chunk)
- `dist/assets/PatientDashboard-X16T16Qk.js` (6.00 kB)
- `dist/assets/DoctorDirectory-C291VBq9.js` (8.51 kB)

### B. Backend Caching (`node-cache`, 60s TTL, `X-Cache` & Invalidation)
`GET /api/v1/doctors` caches responses in `backend/utils/cache.js` (`stdTTL: 60`) and sets `X-Cache: MISS` or `X-Cache: HIT`. `PATCH /api/v1/doctors/:id` calls `clearDoctorCache()` immediately after saving availability changes.

Observed timings on live server:
- **Cache MISS (3 runs, including post-invalidation):** `24.16ms`, `32.34ms`, `50.13ms` (`X-Cache: MISS`)
- **Cache HIT (3 consecutive runs):** `1.41ms`, `1.32ms`, `1.09ms` (`X-Cache: HIT`)

### C. Event-Driven Asynchronous Reminder (`EventEmitter`)
`appointmentController.bookAppointment` emits `'appointment-booked'` on `backend/events/appointmentEvents.js`. `backend/listeners/appointmentReminderListener.js` logs a simulated SMS reminder asynchronously after 2 seconds (`setTimeout(..., 2000)`) without delaying the `HTTP 201` response:
- `[HTTP] POST /api/v1/appointments -> 201 (169ms)`
- `[Reminder] Asynchronous SMS sent to UI Test Patient (9876543210): Appointment MS-20261209-19D890 with Dr. Aisha Patel (video) on 2026-12-09 at 11:00.`

---

## 4. Verification Summary

- **Backend Phase 2 API & Concurrency Suite:** `26/26` passed against live MongoDB Atlas (including concurrent `Promise.all` booking returning `[201, 409]`, cancelled slot re-booking, and strict forward status workflow).
- **Phase 3B Cache & EventEmitter Verification:** Confirmed 3 MISS timings, 3 HIT timings, cache invalidation on availability update, and asynchronous 2-second reminder log.
- **Full-Stack Browser E2E Verification (`http://localhost:5173`):** Verified Landing Page, Doctors search/filters & `X-Cache`, Patient registration & dashboard, Video appointment booking (`₹640`), Appointment cancellation, and Doctor Panel login & availability toggle with zero console or network errors.
