import { Suspense, lazy } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import LoadingSpinner from './components/LoadingSpinner';
import LandingPage from './pages/LandingPage';

// Lazy-loaded pages (DoctorPanel emits its own separate production chunk)
const DoctorsPage = lazy(() => import('./pages/DoctorsPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const PatientDashboard = lazy(() => import('./pages/PatientDashboard'));
const DoctorPanel = lazy(() => import('./pages/DoctorPanel'));

/**
 * Root MediSlot application shell with React.lazy + Suspense and role-protected routes.
 */
function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/doctors" element={<DoctorsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/patient"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <PatientDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor"
              element={
                <ProtectedRoute allowedRoles={['doctor']}>
                  <DoctorPanel />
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
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

export default App;
