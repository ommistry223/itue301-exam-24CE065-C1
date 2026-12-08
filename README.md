# MediSlot – Clinic Appointment Booking System

MediSlot is a full-stack multi-speciality clinic appointment booking and consultation management system built for the **CHARUSAT ITUE301 Advanced Web Development Frameworks** (Semester 5, Set B) practical examination.

> **Current Status:** Phase 2 (Backend, MongoDB Models, Seed Script, Authentication, Doctor & Appointment REST APIs, and Postman Collection) is implemented. Frontend integration (Phase 3+) has not been implemented yet.

---

## Technology Stack

- **Frontend:** React, Vite, JavaScript, React Router DOM, CSS *(Phase 1 placeholder only; full UI integration pending)*
- **Backend:** Node.js, Express.js, JavaScript (`bcryptjs`, `jsonwebtoken`, `dotenv`, `cors`)
- **Database:** MongoDB Atlas with Mongoose (`User`, `Doctor`, `Appointment` collections)
- **Planned Backend Enhancements (Later Phase):** `node-cache` (60s TTL), Node.js built-in `EventEmitter`
- **Development Tools:** npm, Git, GitHub, Postman

---

## Folder Structure

```text
medislot/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── Footer.jsx
│   │   │   └── Navbar.jsx
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx
│   │   │   └── PlaceholderPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── appointmentController.js
│   │   ├── authController.js
│   │   ├── doctorController.js
│   │   └── healthController.js
│   ├── events/
│   ├── listeners/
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
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   ├── doctorRoutes.js
│   │   └── healthRoutes.js
│   ├── seed/
│   │   └── seedDoctors.js
│   ├── utils/
│   │   └── appointmentConstants.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── report/
│   └── MediSlot_API.postman_collection.json
├── screenshots/
├── .env.example
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** (v18 or newer)
- **npm** (v9 or newer)
- **MongoDB Atlas** cluster (M0 free tier works; required for seeding and all DB-backed APIs)

---

## Installation Instructions

```bash
# 1. Install backend dependencies
cd medislot/backend
npm install

# 2. Install frontend dependencies
cd ../frontend
npm install
```

---

## Backend Environment Setup & MongoDB Atlas Configuration

1. Sign in to [MongoDB Atlas](https://www.mongodb.com/atlas) and open your cluster.
2. Under **Database Access**, create/verify a database user with read/write privileges.
3. Under **Network Access**, ensure your current IP address is whitelisted.
4. Click **Connect -> Drivers**, copy the SRV connection string, and replace `<db_username>` and `<db_password>` (removing the `<` and `>` angle brackets).
5. Copy `backend/.env.example` to `backend/.env` and set your real values:

```bash
cd medislot/backend
cp .env.example .env
```

Environment variables in `backend/.env`:
- `PORT=5000`
- `NODE_ENV=development`
- `MONGO_URI=<your_mongodb_atlas_connection_string>`
- `JWT_SECRET=<your_secure_jwt_secret>`
- `CLIENT_URL=http://localhost:5173`
- `SEED_DOCTOR_PASSWORD=Doctor@123` *(optional; defaults to `Doctor@123` during seeding)*

Never commit `.env` files to Git.

---

## Seeding Doctors

Run the repeatable seed script from `medislot/backend`:

```bash
cd medislot/backend
npm run seed
```

This creates three doctors and their linked `doctor` user accounts without overwriting existing records:
- **Dr. Aisha Patel** (`aisha.patel@medislot.com`) — Cardiologist, ₹800, `isAvailable: true`
- **Dr. Rahul Shah** (`rahul.shah@medislot.com`) — Dermatologist, ₹600, `isAvailable: true`
- **Dr. Neha Mehta** (`neha.mehta@medislot.com`) — General Physician, ₹500, `isAvailable: false`

Default development password for seeded doctor accounts: `Doctor@123` (or `SEED_DOCTOR_PASSWORD` from `backend/.env`).

---

## Running the Backend & Frontend

### Backend Server

```bash
cd medislot/backend
npm run dev      # Development with nodemon
# or
npm start        # Standard Node start
```

### Frontend Placeholder (Phase 1)

```bash
cd medislot/frontend
npm run dev
```

---

## REST API Reference (`/api/v1`)

### Health Check
- **`GET /api/v1/health`** — Returns server status and live Mongoose connection status (`connected`, `disconnected`, etc.).

### Authentication
1. **`POST /api/v1/auth/register`** — Registers a new patient account (`role` is always forced to `patient`).
   ```json
   {
     "name": "Test Patient",
     "email": "patient@example.com",
     "password": "Patient@123",
     "phone": "9876543210"
   }
   ```
2. **`POST /api/v1/auth/login`** — Authenticates patient, doctor, or admin and returns a 1-day JWT (`token`).
   ```json
   {
     "email": "patient@example.com",
     "password": "Patient@123"
   }
   ```

### Doctors
3. **`GET /api/v1/doctors`** — Lists doctors. Supports optional `?specialization=Cardiologist` and `?isAvailable=true`.
4. **`PATCH /api/v1/doctors/:id`** *(Doctor Bearer JWT)* — Updates only the logged-in doctor's own availability (`{ "isAvailable": true }`).

### Appointments
5. **`POST /api/v1/appointments`** *(Patient Bearer JWT)* — Books an appointment.
   ```json
   {
     "doctorId": "DOCTOR_OBJECT_ID",
     "date": "2026-12-15",
     "timeSlot": "09:00",
     "visitType": "video"
   }
   ```
   - Allowed `timeSlot`: `09:00`, `09:30`, `10:00`, `10:30`, `11:00`, `11:30`, `12:00`, `12:30`.
   - Allowed `visitType`: `in-person` (100% fee) or `video` (80% of consultation fee, rounded to nearest rupee).
   - Double booking for active appointments (`booked`, `checked-in`, `in-consultation`, `completed`) is prevented atomically via a MongoDB partial unique index returning HTTP `409`.
6. **`GET /api/v1/appointments/my`** *(Patient Bearer JWT)* — Lists the logged-in patient's appointments with populated doctor info. Supports `?status=...` and `?visitType=...`.
7. **`PATCH /api/v1/appointments/:id/cancel`** *(Patient Bearer JWT)* — Cancels a `booked` appointment owned by the patient and releases the slot.
8. **`PATCH /api/v1/appointments/:id/status`** *(Doctor Bearer JWT)* — Moves an assigned appointment forward: `booked` -> `checked-in` -> `in-consultation` -> `completed`.

---

## Testing Instructions

1. Ensure `MONGO_URI` and `JWT_SECRET` are valid in `medislot/backend/.env`.
2. Seed the doctors: `cd medislot/backend && npm run seed`.
3. Start the server: `npm run dev`.
4. Import [report/MediSlot_API.postman_collection.json](report/MediSlot_API.postman_collection.json) into Postman and follow the folder order (`Health` -> `Authentication` -> `Doctors` -> `Appointments`).

---

## Current Implementation Status

- **Completed (Phase 1):** Project structure, Vite + React landing placeholder, Express health endpoint, `.env.example`, `.gitignore`.
- **Completed (Phase 2):** `User`, `Doctor`, `Appointment` Mongoose models, repeatable doctor seed script, JWT auth & RBAC middleware, request logger, appointment validator, global error handler, all 8 REST endpoints, and Postman collection.
- **Pending (Phase 3+):** `node-cache` doctor caching (`X-Cache` headers), `EventEmitter` asynchronous appointment reminders, and full React frontend integration (`AuthContext`, `React.lazy`, patient & doctor UI).
