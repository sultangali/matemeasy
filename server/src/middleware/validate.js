import { ApiError } from '../utils/ApiError.js';

/**
 * Validate `req[part]` against a Zod schema, replacing it with the parsed
 * (typed/coerced) value. Throws 400 with field-level details on failure.
 */
export const validate =
  (schema, part = 'body') =>
  (req, _res, next) => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      return next(ApiError.badRequest('Validation failed', result.error.flatten().fieldErrors));
    }
    // Express 5 makes req.query a read-only getter, so reassignment throws.
    // Define the (coerced) parsed value directly on the request instead.
    Object.defineProperty(req, part, { value: result.data, writable: true, configurable: true });
    next();
  };
