# MediSlot – Clinic Appointment Booking System

MediSlot is a full-stack multi-speciality clinic appointment booking and consultation management platform built for the **CHARUSAT ITUE301: Advanced Web Development Frameworks** Open-Book Practical Examination (B.Tech. Semester 5, AY 2026-27, Set B).

---

## Technology Stack

- **Frontend:** React, Vite, JavaScript, React Router DOM, CSS (`React.lazy` + `Suspense`, `AuthContext`)
- **Backend:** Node.js, Express.js, JavaScript (`jsonwebtoken`, `bcryptjs`, `node-cache`, Node.js `events`, `dotenv`, `cors`)
- **Database:** MongoDB Atlas with Mongoose (`User`, `Doctor`, `Appointment` collections)

---

## Folder Structure

```text
medislot/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── BookAppointmentModal.jsx
│   │   │   ├── DoctorDirectory.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── hooks/
│   │   │   └── useAuth.js
│   │   ├── pages/
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── DoctorPanel.jsx
│   │   │   ├── DoctorsPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── MyAppointmentsPage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/
│   │   │   └── clinicHelpers.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── config/database.js
│   ├── controllers/
│   ├── events/appointmentEvents.js
│   ├── listeners/reminderListener.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   ├── seed/seedDoctors.js
│   ├── utils/
│   │   ├── appointmentConstants.js
│   │   └── cache.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── report/
│   ├── 24CE065_SetB_Report.pdf
│   ├── MediSlot_API.postman_collection.json
│   └── MediSlot_Final_Report.md
├── screenshots/
├── .env.example
├── .gitignore
└── README.md
```

---

## MongoDB Atlas & Environment Setup

1. Create a MongoDB Atlas cluster, add a database user (with read/write permissions), and configure Network Access.
2. Copy the example environment files and populate your own credentials (never commit `.env`):
   ```bash
   cd medislot/backend && cp .env.example .env
   cd ../frontend && cp .env.example .env
   ```
3. In `backend/.env`:
   - `PORT=5000`
   - `MONGO_URI=mongodb+srv://<username>:<password>@<cluster-host>/medislot?retryWrites=true&w=majority`
   - `JWT_SECRET=<your_secret>`
   - `CLIENT_URL=http://localhost:5173`
4. In `frontend/.env`:
   - `VITE_API_URL=http://localhost:5000/api/v1`

---

## Installation & Startup Instructions

### 1. Backend Setup, Seeding & Startup

```bash
cd medislot/backend
npm install
npm run seed     # Seeds Dr. Aisha Patel, Dr. Rahul Shah, and Dr. Neha Mehta (unavailable)
npm start        # Starts backend with node server.js on http://localhost:5000
```

Seeded doctor development credentials (`SEED_DOCTOR_PASSWORD` defaults to `Doctor@123`):
- `aisha.patel@medislot.com` (Cardiologist, ₹800, `isAvailable: true`)
- `rahul.shah@medislot.com` (Dermatologist, ₹600, `isAvailable: true`)
- `neha.mehta@medislot.com` (General Physician, ₹500, `isAvailable: false`)

### 2. Frontend Setup & Startup

```bash
cd medislot/frontend
npm install
npm run dev      # Starts Vite dev server on http://localhost:5173
npm run build    # Production build emitting separate DoctorPanel chunk
```

---

## Frontend Routes

| Route | Component | Access |
|---|---|---|
| `/` | `LoginPage` | Public |
| `/register` | `RegisterPage` | Public |
| `/doctors` | `DoctorsPage` | Public |
| `/book` | `BookAppointmentPage` | Protected (`patient`) |
| `/my-appointments` | `MyAppointmentsPage` | Protected (`patient`) |
| `/doctor` | `DoctorPanel` (`React.lazy`) | Protected (`doctor`) |

---

## REST API Endpoints (`/api/v1`) & Richardson Maturity Model

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `GET` | `/api/v1/health` | Public | Server and live Mongoose status |
| `POST` | `/api/v1/auth/register` | Public | Register patient (bcrypt hash, role forced to `patient`) |
| `POST` | `/api/v1/auth/login` | Public | Verify credentials and issue JWT (`expiresIn: 1h`) |
| `GET` | `/api/v1/doctors` | Public | List doctors (`node-cache` 60s TTL, `X-Cache: HIT / MISS`) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle own `isAvailable` and invalidate doctor cache |
| `POST` | `/api/v1/appointments` | Patient | Book slot (`09:00`–`12:30`), calculate fee, emit `appointment-booked` |
| `GET` | `/api/v1/appointments/my` | Patient | List own appointments sorted newest first |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Patient (owner) | Cancel `booked` appointment and release slot |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor (owner) | Forward workflow: `booked` -> `checked-in` -> `in-consultation` -> `completed` |

**Richardson Maturity Model Level (Task 3):**
MediSlot reaches **Level 2 (Resources + HTTP Verbs + Status Codes)** of the Richardson Maturity Model because each entity exposes distinct resource URIs (`/doctors`, `/appointments/my`, `/appointments/:id/cancel`) manipulated with semantic HTTP verbs (`GET`, `POST`, `PATCH`) and accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`). It does not implement Level 3 HATEOAS hypermedia links inside JSON responses.

---

## Measured Performance Evidence

### Task 2: Lazy Loading Bundle Size Comparison (`npm run build`)

| Build Mode | Main JS Bundle (`index-*.js`) | Separate `DoctorPanel` Chunk |
|---|---|---|
| Before `React.lazy` (eager import) | `306.05 kB` (gzip: `93.43 kB`) | None (bundled into main JS) |
| After `React.lazy` + `Suspense` | `301.93 kB` (gzip: `93.23 kB`) | `6.41 kB` (gzip: `2.01 kB`, `DoctorPanel-DuwzjMOq.js`) |

### Task 5: `GET /api/v1/doctors` Cache Timing Table (`node-cache`, 60s TTL)

| Run | Cache Miss (`X-Cache: MISS`) | Cache Hit (`X-Cache: HIT`) |
|---|---|---|
| Run 1 | `46.14 ms` | `1.31 ms` |
| Run 2 | `42.49 ms` | `0.99 ms` |
| Run 3 | `38.49 ms` | `1.02 ms` |
| **Average** | **`42.37 ms`** | **`1.11 ms`** |

**Interpretation:** Serving the doctor directory from in-memory `node-cache` cuts response latency by ~97% (`42.37 ms` down to `1.11 ms`) because MongoDB Atlas network round-trips and query execution are completely skipped on cache hits.

---

## Task 5: Horizontal Scaling Analysis (3 Instances Behind a Load Balancer)

Running MediSlot as 3 independent Node.js instances behind a load balancer breaks all three in-process mechanisms: `node-cache` becomes inconsistent across instances (invalidating cache on Instance A leaves stale doctor availability on Instances B and C), the in-process `EventEmitter` only notifies listeners inside the instance handling the request (so reminders or metrics are fragmented and lost if that instance restarts), and an application-level `findOne` slot-clash check allows race conditions when two patients hit different instances simultaneously. To preserve **stateless service design**, replace `node-cache` with a shared **Redis** cache, replace the local `EventEmitter` with a durable message broker/queue (such as **BullMQ on Redis** or **RabbitMQ**), and enforce slot uniqueness atomically inside MongoDB using the **partial unique compound index** (and/or MongoDB transactions) on `{ doctorId, date, timeSlot }`.
