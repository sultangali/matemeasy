import { z } from 'zod';
import { LOCALES, ROLES } from '../models/User.js';

const password = z.string().min(8, 'Password must be at least 8 characters').max(128);

export const registerSchema = z.object({
  email: z.string().email(),
  password,
  firstName: z.string().min(1).max(60),
  lastName: z.string().min(1).max(60),
  // Public registration only allows student/teacher/parent; admins are seeded.
  role: z.enum(['student', 'teacher', 'parent']).default('student'),
  locale: z.enum(LOCALES).default('kk'),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const forgotSchema = z.object({ email: z.string().email() });

export const resetSchema = z.object({
  token: z.string().min(10),
  password,
});

export const verifySchema = z.object({ token: z.string().min(10) });

export { ROLES };
