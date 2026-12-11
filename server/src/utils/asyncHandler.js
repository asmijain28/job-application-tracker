/**
 * Wraps an async route handler so any rejected promise is passed to next().
 * Without this, an error thrown inside an async handler would never reach
 * the error middleware and the request would hang.
 */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
