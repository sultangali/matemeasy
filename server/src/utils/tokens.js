import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { env } from '../config/env.js';

export function signAccessToken(user) {
  return jwt.sign({ sub: String(user._id), role: user.role }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_TTL,
  });
}

export function signRefreshToken(user) {
  // jti lets us hash & store each issued refresh token for rotation/revocation.
  const jti = crypto.randomUUID();
  const token = jwt.sign({ sub: String(user._id), jti }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_TTL,
  });
  return { token, jti };
}

export function verifyAccessToken(token) {
  return jwt.verify(token, env.JWT_ACCESS_SECRET);
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, env.JWT_REFRESH_SECRET);
}

/** SHA-256 hex — used to store refresh/verify/reset tokens without keeping the raw value. */
export function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

/** A url-safe random token for email verification / password reset. */
export function randomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}
