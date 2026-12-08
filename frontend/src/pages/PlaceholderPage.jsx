import { Link } from 'react-router-dom';

/**
 * Clean route placeholder for pages that will be implemented in later phases.
 */
function PlaceholderPage({ title, description }) {
  return (
    <section className="section">
      <div className="container">
        <div className="card placeholder-box">
          <span className="badge">Upcoming Phase</span>
          <h1 className="section-title" style={{ marginTop: '14px' }}>
            {title}
          </h1>
          <p className="card-text" style={{ marginBottom: '22px' }}>
            {description}
          </p>
          <Link to="/" className="btn btn-primary">
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}

export default PlaceholderPage;
