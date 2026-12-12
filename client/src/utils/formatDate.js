/** "2026-12-11T..." -> "11 Dec 2026" */
export function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Date -> "2026-12-11", the format an <input type="date"> expects. */
export function toInputDate(value) {
  const date = value ? new Date(value) : new Date();
  return date.toISOString().slice(0, 10);
}
