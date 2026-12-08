import { Suspense, lazy } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import LoadingSpinner from './components/LoadingSpinner';
import LoginPage from './pages/LoginPage';
import BookAppointmentPage from './pages/BookAppointmentPage';
import MyAppointmentsPage from './pages/MyAppointmentsPage';
import DoctorsPage from './pages/DoctorsPage';
import RegisterPage from './pages/RegisterPage';

// Lazy-load DoctorPanel so Vite emits a separate bundle chunk for /doctor
const DoctorPanel = lazy(() => import('./pages/DoctorPanel'));

/**
 * Root MediSlot application shell with exam-specified routes and lazy-loaded DoctorPanel.
 */
function App() {
  return (
    <div className="app-shell">
      <NavBar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/login" element={<Navigate to="/" replace />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/doctors" element={<DoctorsPage />} />
          <Route
            path="/book"
            element={
              <ProtectedRoute allowedRoles={['patient']}>
                <BookAppointmentPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-appointments"
            element={
              <ProtectedRoute allowedRoles={['patient']}>
                <MyAppointmentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient"
            element={<Navigate to="/my-appointments" replace />}
          />
          <Route
            path="/doctor"
            element={
              <ProtectedRoute allowedRoles={['doctor']}>
                <Suspense
                  fallback={<LoadingSpinner label="Loading doctor tools…" />}
                >
                  <DoctorPanel />
                </Suspense>
              </ProtectedRoute>
            }
          />
          <Route
            path="*"
            element={
              <section className="section">
                <div className="container">
                  <div className="card placeholder-box">
                    <span className="badge">404</span>
                    <h1 className="section-title" style={{ marginTop: '14px' }}>
                      Page Not Found
                    </h1>
                    <p className="card-text" style={{ marginBottom: '20px' }}>
                      The requested MediSlot page does not exist.
                    </p>
                    <Link to="/" className="btn btn-primary">
                      Return Home
                    </Link>
                  </div>
                </div>
              </section>
            }
          />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
