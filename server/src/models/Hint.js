import mongoose from 'mongoose';
import { localized } from './localized.js';

export const HINT_TYPES = ['text', 'step', 'formula', 'example', 'theory'];

// Default XP cost per level (plan §6.5).
export const HINT_COST = { 1: 5, 2: 15, 3: 30 };

const hintSchema = new mongoose.Schema(
  {
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true, index: true },
    level: { type: Number, enum: [1, 2, 3], required: true },
    type: { type: String, enum: HINT_TYPES, default: 'text' },
    content: { type: localized(), default: () => ({}) },
    cost: { type: Number, default: 0 },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

hintSchema.pre('save', function (next) {
  if (!this.cost) this.cost = HINT_COST[this.level] ?? 0;
  next();
});

hintSchema.index({ questionId: 1, level: 1 });

export const Hint = mongoose.model('Hint', hintSchema);

/**
 * Per-subtopic fallback templates, filled once by admins so hints work even
 * when a teacher leaves a question's hints empty (plan §6.5).
 * level3 may be the literal "auto" → resolve a worked similar example.
 */
const hintTemplateSchema = new mongoose.Schema(
  {
    subtopicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subtopic', required: true, unique: true },
    level1: { type: localized(), default: () => ({}) },
    level2: { type: localized(), default: () => ({}) },
    level3Mode: { type: String, enum: ['auto', 'text'], default: 'auto' },
    level3: { type: localized(), default: () => ({}) },
  },
  { timestamps: true },
);

export const HintTemplate = mongoose.model('HintTemplate', hintTemplateSchema);
