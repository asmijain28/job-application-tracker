import { ApiError } from '../utils/ApiError.js';
import { STATUSES } from '../models/Application.js';

const isValidEmail = (email) => /^\S+@\S+\.\S+$/.test(email);
const isValidDate = (date) => !isNaN(Date.parse(date));
const trimStrings = (obj) => {
  for (const key of Object.keys(obj)) {
    if (typeof obj[key] === 'string') {
      obj[key] = obj[key].trim();
    }
  }
};

/**
 * Validation middleware for user registration.
 * name: required, max 50 chars
 * email: required, valid format
 * password: required, min 6 chars
 */
export function validateRegister(req, _res, next) {
  req.body = req.body || {};
  trimStrings(req.body);
  const { name, email, password } = req.body;
  const details = [];

  if (!name || typeof name !== 'string') {
    details.push({ field: 'name', message: 'Name is required' });
  } else if (name.length > 50) {
    details.push({ field: 'name', message: 'Name cannot exceed 50 characters' });
  }

  if (!email || typeof email !== 'string') {
    details.push({ field: 'email', message: 'Email is required' });
  } else if (!isValidEmail(email)) {
    details.push({ field: 'email', message: 'Please provide a valid email' });
  }

  if (!password || typeof password !== 'string') {
    details.push({ field: 'password', message: 'Password is required' });
  } else if (password.length < 6) {
    details.push({ field: 'password', message: 'Password must be at least 6 characters' });
  }

  if (details.length > 0) {
    return next(new ApiError(400, 'Validation failed', details));
  }
  next();
}

/**
 * Validation middleware for user login.
 * email and password: both required
 */
export function validateLogin(req, _res, next) {
  req.body = req.body || {};
  trimStrings(req.body);
  const { email, password } = req.body;
  const details = [];

  if (!email || typeof email !== 'string') {
    details.push({ field: 'email', message: 'Email is required' });
  }

  if (!password || typeof password !== 'string') {
    details.push({ field: 'password', message: 'Password is required' });
  }

  if (details.length > 0) {
    return next(new ApiError(400, 'Validation failed', details));
  }
  next();
}

/**
 * Shared validation logic for application fields.
 * Returns array of validation errors.
 * If requireAll is true, missing required fields are flagged.
 * If requireAll is false, only present fields are validated.
 */
function validateApplicationFields(body, requireAll = false) {
  body = body || {};
  trimStrings(body);
  const details = [];
  const fields = ['company', 'role', 'status', 'appliedDate', 'notes', 'location', 'jobUrl'];

  const hasAnyField = fields.some((f) => Object.prototype.hasOwnProperty.call(body, f));

  // Reject completely empty body (for update middleware)
  if (!hasAnyField && !requireAll) {
    details.push({ field: 'body', message: 'Request body cannot be empty' });
    return details;
  }

  // Company: required when requireAll=true; on update, if present must be non-empty string
  if (requireAll || Object.prototype.hasOwnProperty.call(body, 'company')) {
    const { company } = body;
    if (!company || typeof company !== 'string') {
      if (requireAll) {
        details.push({ field: 'company', message: 'Company is required' });
      } else {
        // On update: present but empty or not a string -> "cannot be empty"
        details.push({ field: 'company', message: 'Company cannot be empty' });
      }
    } else if (company.length > 100) {
      details.push({ field: 'company', message: 'Company cannot exceed 100 characters' });
    }
  }

  // Role: required when requireAll=true; on update, if present must be non-empty string
  if (requireAll || Object.prototype.hasOwnProperty.call(body, 'role')) {
    const { role } = body;
    if (!role || typeof role !== 'string') {
      if (requireAll) {
        details.push({ field: 'role', message: 'Role is required' });
      } else {
        // On update: present but empty or not a string -> "cannot be empty"
        details.push({ field: 'role', message: 'Role cannot be empty' });
      }
    } else if (role.length > 100) {
      details.push({ field: 'role', message: 'Role cannot exceed 100 characters' });
    }
  }

  // Status: optional, must be one of STATUSES when present
  if (Object.prototype.hasOwnProperty.call(body, 'status')) {
    const { status } = body;
    if (status !== undefined && status !== null && status !== '') {
      if (!STATUSES.includes(status)) {
        details.push({
          field: 'status',
          message: `Status must be one of: ${STATUSES.join(', ')}`,
        });
      }
    }
  }

  // appliedDate: optional, but when present it must be a valid date.
  // An empty value is rejected: Mongoose silently turns "" or null into null,
  // which would wipe the saved date (bug found while checking Code0's review).
  if (Object.prototype.hasOwnProperty.call(body, 'appliedDate')) {
    const { appliedDate } = body;
    if (appliedDate === undefined || appliedDate === null || appliedDate === '') {
      details.push({ field: 'appliedDate', message: 'Applied date cannot be empty' });
    } else if (!isValidDate(appliedDate)) {
      details.push({ field: 'appliedDate', message: 'Applied date must be a valid date' });
    }
  }

  // notes: optional, must be string when present (and max 1000 chars if string)
  if (Object.prototype.hasOwnProperty.call(body, 'notes')) {
    const { notes } = body;
    if (notes !== undefined && notes !== null) {
      if (typeof notes !== 'string') {
        details.push({ field: 'notes', message: 'Notes must be a string' });
      } else if (notes.length > 1000) {
        details.push({ field: 'notes', message: 'Notes cannot exceed 1000 characters' });
      }
    }
  }

  // location: optional, must be string when present (and max 100 chars if string)
  if (Object.prototype.hasOwnProperty.call(body, 'location')) {
    const { location } = body;
    if (location !== undefined && location !== null) {
      if (typeof location !== 'string') {
        details.push({ field: 'location', message: 'Location must be a string' });
      } else if (location.length > 100) {
        details.push({ field: 'location', message: 'Location cannot exceed 100 characters' });
      }
    }
  }

  // jobUrl: optional, must be string when present (and max 500 chars if string)
  if (Object.prototype.hasOwnProperty.call(body, 'jobUrl')) {
    const { jobUrl } = body;
    if (jobUrl !== undefined && jobUrl !== null) {
      if (typeof jobUrl !== 'string') {
        details.push({ field: 'jobUrl', message: 'Job URL must be a string' });
      } else if (jobUrl.length > 500) {
        details.push({ field: 'jobUrl', message: 'Job URL cannot exceed 500 characters' });
      }
    }
  }

  return details;
}

/**
 * Validation middleware for creating an application.
 * company and role: required, max 100 chars
 * status: optional, must be one of STATUSES
 * appliedDate: optional, valid date
 * notes: optional, max 1000 chars
 * location: optional, max 100 chars
 * jobUrl: optional, max 500 chars
 */
export function validateApplication(req, _res, next) {
  const details = validateApplicationFields(req.body, true);
  if (details.length > 0) {
    return next(new ApiError(400, 'Validation failed', details));
  }
  next();
}

/**
 * Validation middleware for updating an application.
 * All fields optional, but at least one field must be provided.
 * Same validation rules as validateApplication when a field is present.
 * Rejects empty body. Company/role present but empty -> "cannot be empty".
 * Notes/location/jobUrl present but not string -> rejected.
 */
export function validateApplicationUpdate(req, _res, next) {
  const details = validateApplicationFields(req.body, false);
  if (details.length > 0) {
    return next(new ApiError(400, 'Validation failed', details));
  }
  next();
}