import { ApiError } from '../utils/ApiError.js';
import { verifyAccessToken } from '../utils/tokens.js';

/**
 * Require a valid access token. Accepts either a Bearer header or the
 * `accessToken` cookie (dual scheme per the plan). Populates req.user.
 */
export function requireAuth(req, _res, next) {
  const header = req.headers.authorization;
  const bearer = header?.startsWith('Bearer ') ? header.slice(7) : null;
  const token = bearer ?? req.cookies?.accessToken;

  if (!token) return next(ApiError.unauthorized('Authentication required'));

  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    next(ApiError.unauthorized('Invalid or expired token'));
  }
}

/** Require one of the given roles. Use after requireAuth. */
export function requireRole(...roles) {
  const allowed = roles.flat();
  return (req, _res, next) => {
    if (!req.user) return next(ApiError.unauthorized());
    if (!allowed.includes(req.user.role)) return next(ApiError.forbidden('Insufficient role'));
    next();
  };
}

/** Optional auth — attaches req.user if a valid token is present, else continues. */
export function optionalAuth(req, _res, next) {
  const header = req.headers.authorization;
  const bearer = header?.startsWith('Bearer ') ? header.slice(7) : null;
  const token = bearer ?? req.cookies?.accessToken;
  if (token) {
    try {
      const payload = verifyAccessToken(token);
      req.user = { id: payload.sub, role: payload.role };
    } catch {
      /* ignore — treat as guest */
    }
  }
  next();
}
