import { Link } from 'react-router-dom';

/**
 * Top navigation bar for MediSlot.
 * Navigation targets are wired through React Router for upcoming phases.
 */
function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" aria-label="MediSlot Home">
          <span className="brand-mark" aria-hidden="true">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 5v14" />
              <path d="M5 12h14" />
            </svg>
          </span>
          <span>MediSlot</span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          <Link to="/" className="nav-link">
            Home
          </Link>
          <Link to="/doctors" className="nav-link">
            Doctors
          </Link>
          <Link to="/appointments" className="nav-link">
            My Appointments
          </Link>
          <Link to="/doctor-portal" className="nav-link">
            Doctor Portal
          </Link>
        </nav>

        <div className="nav-actions">
          <Link to="/login" className="btn btn-secondary">
            Sign In
          </Link>
          <Link to="/register" className="btn btn-primary">
            Register
          </Link>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
