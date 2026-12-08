/**
 * Suspense fallback displayed while lazy-loaded pages are fetched.
 */
function LoadingSpinner({ label = 'Loading MediSlot workspace...' }) {
  return (
    <section className="section">
      <div className="container">
        <div className="card loading-card" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <p className="card-text">{label}</p>
        </div>
      </div>
    </section>
  );
}

export default LoadingSpinner;
