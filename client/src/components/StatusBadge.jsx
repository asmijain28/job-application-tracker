import { STATUSES } from '../constants.js';

/**
 * Renders a small coloured pill showing the application status.
 * Class names are defined in client/src/index.css.
 */
export default function StatusBadge({ status }) {
  const className =
    status && STATUSES.includes(status)
      ? `badge badge-${status.toLowerCase()}`
      : 'badge badge-unknown';
  return <span className={className}>{status}</span>;
}