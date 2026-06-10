import { z } from 'zod';
import { TEST_MODES } from '../models/Test.js';

const localized = z.object({ kk: z.string(), ru: z.string().default(''), en: z.string().default('') });

export const testSchema = z.object({
  title: localized.refine((v) => v.kk.trim(), { message: 'Kazakh title required' }),
  description: localized.partial().optional(),
  mode: z.enum(TEST_MODES).default('static'),
  questionIds: z.array(z.string()).default([]),
  subtopicIds: z.array(z.string()).default([]),
  adaptiveLength: z.number().int().min(1).max(50).default(10),
  timeLimitSec: z.number().int().min(0).default(0),
  passingScore: z.number().int().min(0).max(100).default(60),
  language: z.enum(['kk', 'ru', 'en']).default('kk'),
  classId: z.string().nullable().optional(),
  allowHints: z.boolean().default(true),
  shuffleQuestions: z.boolean().default(false),
});
export const testUpdateSchema = testSchema.partial();

export const startAttemptSchema = z.object({
  testId: z.string().min(1),
  locale: z.enum(['kk', 'ru', 'en']).optional(),
});

export const saveAnswerSchema = z.object({
  questionId: z.string().min(1),
  response: z.any(),
  timeMs: z.number().int().min(0).default(0),
});
