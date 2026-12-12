import StatusBadge from './StatusBadge.jsx';
import { Link } from 'react-router-dom';
import { formatDate } from '../utils/formatDate.js';

export default function ApplicationList({ applications, onDelete, deletingId }) {
  if (applications.length === 0) {
    return (
      <div className="empty-state">
        <p className="empty-title">No applications found</p>
        <p className="muted">Try a different search or filter, or add a new application.</p>
      </div>
    );
  }

  return (
    <ul className="app-list">
      {applications.map((app) => (
        <li key={app._id} className="app-card">
          <div className="app-main">
            <div className="app-title">
              <h3>{app.company}</h3>
              <StatusBadge status={app.status} />
            </div>
            <p className="app-role">{app.role}</p>
            <p className="muted small">
              Applied {formatDate(app.appliedDate)}
              {app.location && ` · ${app.location}`}
              {app.jobUrl && (
                <>
                  {' · '}
                  <a href={app.jobUrl} target="_blank" rel="noreferrer">
                    Job post
                  </a>
                </>
              )}
            </p>
            {app.notes && <p className="app-notes">{app.notes}</p>}
          </div>
          <div className="app-actions">
            <Link to={`/applications/${app._id}/edit`} className="btn btn-ghost">
              Edit
            </Link>
            <button
              type="button"
              className="btn btn-danger-ghost"
              onClick={() => onDelete(app)}
              disabled={deletingId === app._id}
            >
              {deletingId === app._id ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
