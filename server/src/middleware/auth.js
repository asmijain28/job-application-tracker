import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { verifyToken } from '../utils/token.js';

/**
 * Protects a route: requires a header `Authorization: Bearer <token>`.
 * On success, the logged-in user is available as req.user.
 */
export async function protect(req, _res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new ApiError(401, 'Not authenticated, please log in');
  }

  const payload = verifyToken(token); // throws JsonWebTokenError / TokenExpiredError
  const user = await User.findById(payload.id);
  if (!user) {
    throw new ApiError(401, 'User for this token no longer exists');
  }

  req.user = user;
  next();
}
