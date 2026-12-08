import DoctorDirectory from '../components/DoctorDirectory';

/**
 * Public clinic specialist directory page.
 */
function DoctorsPage() {
  return (
    <section className="section">
      <div className="container">
        <div className="page-header">
          <div>
            <span className="badge">MediSlot Specialists</span>
            <h1 className="section-title" style={{ marginTop: '10px' }}>
              Find a Clinic Doctor
            </h1>
            <p className="section-description">
              Browse verified specialists, compare in-person vs. video
              consultation fees, and book an available morning slot.
            </p>
          </div>
        </div>

        <DoctorDirectory />
      </div>
    </section>
  );
}

export default DoctorsPage;
