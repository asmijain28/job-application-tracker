/**
 * An error that carries an HTTP status code.
 * Throw it from anywhere (e.g. `throw new ApiError(404, 'Not found')`)
 * and the central error handler turns it into a JSON response.
 */
export class ApiError extends Error {
  constructor(statusCode, message, details = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}
