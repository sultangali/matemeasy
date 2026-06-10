import { z } from 'zod';
import { QUESTION_TYPES, DIFFICULTIES } from '../models/Question.js';

const localized = z.object({
  kk: z.string().default(''),
  ru: z.string().default(''),
  en: z.string().default(''),
});
const localizedReqKk = localized.refine((v) => v.kk.trim().length > 0, {
  message: 'Kazakh value is required',
});

export const topicSchema = z.object({
  slug: z.string().min(1).regex(/^[a-z0-9_-]+$/, 'lowercase slug'),
  title: localizedReqKk,
  description: localized.optional(),
  icon: z.string().default('sigma'),
  color: z.string().default('#FF5C2E'),
  grade: z.number().int().min(1).max(11).default(7),
  order: z.number().int().default(0),
  isPublic: z.boolean().default(true),
});
export const topicUpdateSchema = topicSchema.partial();

export const subtopicSchema = z.object({
  topicId: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9_-]+$/),
  title: localizedReqKk,
  theory: localized.optional(),
  order: z.number().int().default(0),
});
export const subtopicUpdateSchema = subtopicSchema.partial();

export const questionSchema = z.object({
  topicId: z.string().min(1),
  subtopicId: z.string().min(1),
  difficulty: z.enum(DIFFICULTIES).default('medium'),
  type: z.enum(QUESTION_TYPES),
  content: z.object({
    kk: z.record(z.any()).default({}),
    ru: z.record(z.any()).default({}),
    en: z.record(z.any()).default({}),
  }),
  correctAnswer: z.any(),
  tolerance: z.number().default(0),
  solutionSteps: z.array(localized).default([]),
  explanation: localized.optional(),
  parametric: z
    .object({
      enabled: z.boolean().default(false),
      template: localized.optional(),
      ranges: z.record(z.any()).default({}),
    })
    .optional(),
  isPublic: z.boolean().default(false),
  image: z.string().nullable().optional(),
});
export const questionUpdateSchema = questionSchema.partial();

export const questionQuerySchema = z.object({
  topicId: z.string().optional(),
  subtopicId: z.string().optional(),
  difficulty: z.enum(DIFFICULTIES).optional(),
  type: z.enum(QUESTION_TYPES).optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
