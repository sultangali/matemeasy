import { Router } from 'express';
import * as ctrl from '../controllers/authController.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import {
  registerSchema,
  loginSchema,
  forgotSchema,
  resetSchema,
  verifySchema,
} from '../validators/authValidators.js';

const router = Router();

router.post('/register', authLimiter, validate(registerSchema), ctrl.register);
router.post('/login', authLimiter, validate(loginSchema), ctrl.login);
router.post('/refresh', ctrl.refresh);
router.post('/logout', ctrl.logout);
router.get('/me', requireAuth, ctrl.me);

router.post('/verify-email', validate(verifySchema), ctrl.verifyEmail);
router.post('/forgot-password', authLimiter, validate(forgotSchema), ctrl.forgotPassword);
router.post('/reset-password', authLimiter, validate(resetSchema), ctrl.resetPassword);

export default router;
