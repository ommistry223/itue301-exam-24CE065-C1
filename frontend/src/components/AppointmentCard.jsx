import { formatDateDDMMYYYY } from '../utils/clinicHelpers';

const STATUS_COLOR_MAP = {
  booked: {
    backgroundColor: '#dbeafe',
    color: '#1d4ed8',
    borderColor: '#bfdbfe',
  },
  'checked-in': {
    backgroundColor: '#ccfbf1',
    color: '#0f766e',
    borderColor: '#99f6e4',
  },
  'in-consultation': {
    backgroundColor: '#ffedd5',
    color: '#c2410c',
    borderColor: '#fed7aa',
  },
  completed: {
    backgroundColor: '#dcfce7',
    color: '#15803d',
    borderColor: '#bbf7d0',
  },
  cancelled: {
    backgroundColor: '#f1f5f9',
    color: '#475569',
    borderColor: '#cbd5e1',
  },
};

/**
 * Presentational appointment card component.
 * Never calls the API directly; delegates cancellation to onCancel(appointmentNo).
 */
function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const pillStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;

  return (
    <article className="card appointment-card">
      <div className="appointment-card-header">
        <div>
          <span className="mono-cell">{appointmentNo}</span>
          <h3 className="appointment-doctor">{doctorName}</h3>
        </div>

        <div className="appointment-badges">
          {visitType === 'video' && (
            <span className="video-tag" aria-label="Video consultation">
              VIDEO
            </span>
          )}
          <span
            className="status-pill"
            style={{
              backgroundColor: pillStyle.backgroundColor,
              color: pillStyle.color,
              border: `1px solid ${pillStyle.borderColor}`,
            }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="appointment-meta-grid">
        <div className="metric-item">
          <span className="metric-label">Date</span>
          <span className="metric-value">{formatDateDDMMYYYY(date)}</span>
        </div>
        <div className="metric-item">
          <span className="metric-label">Time Slot</span>
          <span className="metric-value">{timeSlot}</span>
        </div>
        <div className="metric-item">
          <span className="metric-label">Visit Type</span>
          <span className="metric-value">{visitType}</span>
        </div>
        <div className="metric-item">
          <span className="metric-label">Fee</span>
          <span className="metric-value">&#8377;{fee}</span>
        </div>
      </div>

      {status === 'booked' && typeof onCancel === 'function' && (
        <div className="appointment-card-actions">
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}

export default AppointmentCard;
