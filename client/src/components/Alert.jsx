/** Shows an error (or success) message. Renders nothing when there is no message. */
export default function Alert({ message, type = 'error' }) {
  if (!message) return null;
  return (
    <div className={`alert alert-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      {message}
    </div>
  );
}
