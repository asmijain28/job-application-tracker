import mongoose from 'mongoose';
import { Application, STATUSES } from '../models/Application.js';
import { ApiError } from '../utils/ApiError.js';

// Fields a client is allowed to set. Anything else (e.g. `user`) is ignored,
// so nobody can move an application to another user's account.
const EDITABLE_FIELDS = ['company', 'role', 'status', 'location', 'jobUrl', 'appliedDate', 'notes'];

function pickEditable(body) {
  const data = {};
  for (const field of EDITABLE_FIELDS) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  return data;
}

// Escape regex special characters so a search like "C++" doesn't break the query.
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Finds an application by id that belongs to the logged-in user.
 * Returns 404 (not 403) for other users' applications so we don't reveal they exist.
 */
async function findOwnApplication(id, userId) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid application id');
  }
  const application = await Application.findOne({ _id: id, user: userId });
  if (!application) {
    throw new ApiError(404, 'Application not found');
  }
  return application;
}

// GET /api/applications?status=Interview&search=goo&sort=-appliedDate
export async function listApplications(req, res) {
  const { status, search, sort } = req.query;
  const filter = { user: req.user._id };

  if (status) {
    if (!STATUSES.includes(status)) {
      throw new ApiError(400, `Status must be one of: ${STATUSES.join(', ')}`);
    }
    filter.status = status;
  }

  if (search && typeof search === 'string' && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ company: pattern }, { role: pattern }];
  }

  const allowedSorts = ['appliedDate', '-appliedDate', 'company', '-company', 'createdAt', '-createdAt'];
  const sortBy = allowedSorts.includes(sort) ? sort : '-appliedDate';

  const applications = await Application.find(filter).sort(sortBy);
  res.json({ success: true, count: applications.length, data: applications });
}

// GET /api/applications/stats
export async function getStats(req, res) {
  const results = await Application.aggregate([
    { $match: { user: req.user._id } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  // Always return every status, even those with 0 applications.
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  for (const { _id, count } of results) byStatus[_id] = count;
  const total = Object.values(byStatus).reduce((sum, n) => sum + n, 0);

  res.json({ success: true, data: { total, byStatus } });
}

// GET /api/applications/:id
export async function getApplication(req, res) {
  const application = await findOwnApplication(req.params.id, req.user._id);
  res.json({ success: true, data: application });
}

// POST /api/applications
export async function createApplication(req, res) {
  const application = await Application.create({ ...pickEditable(req.body), user: req.user._id });
  res.status(201).json({ success: true, data: application });
}

// PUT /api/applications/:id
export async function updateApplication(req, res) {
  const application = await findOwnApplication(req.params.id, req.user._id);
  Object.assign(application, pickEditable(req.body));
  await application.save(); // save() re-runs the schema validators
  res.json({ success: true, data: application });
}

// DELETE /api/applications/:id
export async function deleteApplication(req, res) {
  const application = await findOwnApplication(req.params.id, req.user._id);
  await application.deleteOne();
  res.json({ success: true, message: 'Application deleted' });
}
