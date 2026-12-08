import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LandingPage from './pages/LandingPage';
import PlaceholderPage from './pages/PlaceholderPage';

/**
 * Root application layout and Phase 1 route configuration.
 */
function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/doctors"
            element={
              <PlaceholderPage
                title="Doctors Directory"
                description="Doctor listings, consultation fees, and cached availability will be implemented in the next phase."
              />
            }
          />
          <Route
            path="/appointments"
            element={
              <PlaceholderPage
                title="My Appointments"
                description="Patient appointment booking, filtering, and cancellation will be added after backend models and authentication are ready."
              />
            }
          />
          <Route
            path="/doctor-portal"
            element={
              <PlaceholderPage
                title="Doctor Portal"
                description="Doctor availability controls and appointment status transitions will be implemented in the doctor workflow phase."
              />
            }
          />
          <Route
            path="/login"
            element={
              <PlaceholderPage
                title="Sign In"
                description="JWT-based patient and doctor authentication will be added in the authentication phase."
              />
            }
          />
          <Route
            path="/register"
            element={
              <PlaceholderPage
                title="Patient Registration"
                description="Patient account creation with secure password hashing will be added in the authentication phase."
              />
            }
          />
          <Route
            path="*"
            element={
              <PlaceholderPage
                title="Page Not Found"
                description="The requested route does not exist yet in this Phase 1 foundation."
              />
            }
          />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
