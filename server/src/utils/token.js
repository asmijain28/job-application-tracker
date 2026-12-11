import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

/** Creates a signed JWT containing the user's id. */
export function signToken(userId) {
  return jwt.sign({ id: userId }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}

/** Verifies a JWT and returns its payload. Throws if invalid or expired. */
export function verifyToken(token) {
  return jwt.verify(token, config.jwtSecret);
}
