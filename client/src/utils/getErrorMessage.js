/**
 * Turns an Axios error into something the UI can show.
 * The API always answers errors as { success: false, message, details? }.
 */
export function getErrorMessage(error) {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.request) return 'Cannot reach the server. Is the API running?';
  return 'Something went wrong. Please try again.';
}

/** Converts API validation details [{ field, message }] into { field: message }. */
export function getFieldErrors(error) {
  const details = error.response?.data?.details;
  if (!Array.isArray(details)) return {};
  return Object.fromEntries(details.map((d) => [d.field, d.message]));
}
