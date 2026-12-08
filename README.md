# MediSlot – Clinic Appointment Booking System

MediSlot is a full-stack MERN multi-speciality clinic appointment booking and consultation management system built for the **CHARUSAT ITUE301 Advanced Web Development Frameworks** (Semester 5, Set B) practical examination.

> **Current Status:** Phases 1, 2, and 3 (Full Frontend, Backend REST API, MongoDB Atlas, `node-cache`, `EventEmitter`, and `React.lazy` Code Splitting) are complete and verified.

---

## Technology Stack

- **Frontend:** React, Vite, JavaScript, React Router DOM, CSS (`React.lazy` + `Suspense`, `AuthContext`)
- **Backend:** Node.js, Express.js, JavaScript (`bcryptjs`, `jsonwebtoken`, `node-cache`, Node.js `EventEmitter`, `dotenv`, `cors`)
- **Database:** MongoDB Atlas with Mongoose (`User`, `Doctor`, `Appointment` collections)
- **Tools:** npm, Git, GitHub, Postman

---

## Folder Structure

```text
medislot/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── BookAppointmentModal.jsx
│   │   │   ├── DoctorDirectory.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── hooks/
│   │   │   └── useAuth.js
│   │   ├── pages/
│   │   │   ├── DoctorPanel.jsx
│   │   │   ├── DoctorsPage.jsx
│   │   │   ├── LandingPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── PatientDashboard.jsx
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
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── appointmentReminderListener.js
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
│   │   ├── appointmentConstants.js
│   │   └── cache.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── report/
│   ├── MediSlot_API.postman_collection.json
│   └── MediSlot_Final_Report.md
├── screenshots/
├── .env.example
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** (v18 or newer)
- **npm** (v9 or newer)
- **MongoDB Atlas** cluster (M0 free tier works)

---

## Installation & Environment Setup

```bash
# Install backend dependencies
cd medislot/backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

Copy `.env.example` files and fill in your credentials (never commit `.env` files):

```bash
cd medislot/backend
cp .env.example .env

cd ../frontend
cp .env.example .env
```

`backend/.env` variables:
- `PORT=5000`
- `NODE_ENV=development`
- `MONGO_URI=mongodb+srv://<username>:<password>@<cluster-host>/medislot?retryWrites=true&w=majority`
- `JWT_SECRET=<your_jwt_secret>`
- `CLIENT_URL=http://localhost:5173`

`frontend/.env` variables:
- `VITE_API_URL=http://localhost:5000/api/v1`

---

## Seeding Doctors

```bash
cd medislot/backend
npm run seed
```

Seeds three doctors and linked `doctor` accounts idempotently (default password: `Doctor@123`):
- **Dr. Aisha Patel** (`aisha.patel@medislot.com`) — Cardiologist, ₹800, `isAvailable: true`
- **Dr. Rahul Shah** (`rahul.shah@medislot.com`) — Dermatologist, ₹600, `isAvailable: true`
- **Dr. Neha Mehta** (`neha.mehta@medislot.com`) — General Physician, ₹500, `isAvailable: false`

---

## Running the Full-Stack Application

### 1. Start the Backend Server

```bash
cd medislot/backend
npm run dev      # Development with nodemon
# or
npm start        # Production mode
```

### 2. Start / Build the Frontend

```bash
cd medislot/frontend
npm run dev      # Vite dev server at http://localhost:5173
npm run build    # Production bundle (emits separate DoctorPanel chunk)
```

---

## Frontend Routes

| Route | Access | Description |
|---|---|---|
| `/` | Public | MediSlot landing page with live clinic snapshot & specialists |
| `/doctors` | Public | Searchable & filterable specialist directory (`X-Cache` visible) |
| `/login` | Public | Patient & Doctor JWT sign-in |
| `/register` | Public | Patient account registration |
| `/patient` | Patient | Summary stats, personal appointment history/filters, booking & cancellation |
| `/doctor` | Doctor (`React.lazy`) | Doctor profile, availability toggle, assigned appointments & status workflow |

---

## Backend REST API (`/api/v1`)

- `GET /api/v1/health` — Live server and Mongoose database status.
- `POST /api/v1/auth/register` — Registers a patient (`role` forced to `patient`).
- `POST /api/v1/auth/login` — Authenticates user and returns a 1-day JWT.
- `GET /api/v1/doctors` — Lists doctors (supports `?specialization=...&isAvailable=...`), cached via `node-cache` (60s TTL) with `X-Cache: HIT / MISS` header.
- `PATCH /api/v1/doctors/:id` — Doctor updates only their own `isAvailable` status and invalidates the doctor cache.
- `POST /api/v1/appointments` — Patient books an appointment (`09:00`–`12:30`, `in-person` 100% or `video` 80% rounded fee, atomic conflict detection via partial unique index returning `409`, emits `'appointment-booked'` for 2-second async reminder).
- `GET /api/v1/appointments/my` — Patient views personal appointments (`?status=...&visitType=...`).
- `GET /api/v1/appointments/doctor` — Doctor views assigned appointments with patient details.
- `GET /api/v1/appointments/slots` — Returns booked slots for a given `doctorId` and `date`.
- `PATCH /api/v1/appointments/:id/cancel` — Patient cancels a `booked` appointment and releases the slot.
- `PATCH /api/v1/appointments/:id/status` — Doctor moves assigned appointment forward: `booked` -> `checked-in` -> `in-consultation` -> `completed`.

---

## Postman Collection & Report

- Postman collection: [report/MediSlot_API.postman_collection.json](file:///home/ommistry223/Pictures/AWF_EXAM/medislot/report/MediSlot_API.postman_collection.json)
- Practical exam report: [report/MediSlot_Final_Report.md](file:///home/ommistry223/Pictures/AWF_EXAM/medislot/report/MediSlot_Final_Report.md)
