import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { signToken } from '../utils/token.js';

// POST /api/auth/register
export async function register(req, res) {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const user = await User.create({ name, email, password });
  res.status(201).json({ success: true, data: { user, token: signToken(user._id) } });
}

// POST /api/auth/login
export async function login(req, res) {
  const { email, password } = req.body;

  // password has select:false in the schema, so ask for it explicitly
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  // Same message for "no such user" and "wrong password" so attackers
  // cannot find out which emails are registered.
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  res.json({ success: true, data: { user, token: signToken(user._id) } });
}

// GET /api/auth/me
export async function getMe(req, res) {
  res.json({ success: true, data: { user: req.user } });
}
