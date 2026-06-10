import rateLimit from 'express-rate-limit';
import { isTest } from '../config/env.js';

// Disabled during tests so suites aren't throttled.
const skip = () => isTest;

/** Tight limiter for auth endpoints — brute-force protection. */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skip,
  message: { error: 'Too many attempts, try again later' },
});

/** General API limiter. */
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  skip,
});
