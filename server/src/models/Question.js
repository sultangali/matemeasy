import mongoose from 'mongoose';
import { localized } from './localized.js';

export const QUESTION_TYPES = ['mcq', 'multi', 'input', 'dnd', 'match', 'formula', 'graph'];
export const DIFFICULTIES = ['easy', 'medium', 'hard'];

// IRT difficulty seed per difficulty bucket (1PL/Rasch scale, ~ -3..+3).
export const IRT_SEED = { easy: -1, medium: 0, hard: 1 };

const statsSchema = new mongoose.Schema(
  {
    attempts: { type: Number, default: 0 },
    correct: { type: Number, default: 0 },
    avgTimeMs: { type: Number, default: 0 },
    irtDifficulty: { type: Number, default: 0 }, // calibrated over time
  },
  { _id: false },
);

const questionSchema = new mongoose.Schema(
  {
    topicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', required: true, index: true },
    subtopicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subtopic',
      required: true,
      index: true,
    },
    difficulty: { type: String, enum: DIFFICULTIES, default: 'medium', index: true },
    type: { type: String, enum: QUESTION_TYPES, required: true, index: true },

    /**
     * Localized content. Shape varies by `type`; common shape per locale:
     *   { stem, options?, items?, left?, right?, graphs?, unit? }
     * Stem and text fields may contain inline KaTeX ($...$).
     */
    content: {
      kk: { type: mongoose.Schema.Types.Mixed, default: {} },
      ru: { type: mongoose.Schema.Types.Mixed, default: {} },
      en: { type: mongoose.Schema.Types.Mixed, default: {} },
    },

    /** Correct answer — interpretation depends on `type` (see gradingService). */
    correctAnswer: { type: mongoose.Schema.Types.Mixed, required: true },

    /** Optional numeric tolerance for `input`/`formula` answers. */
    tolerance: { type: Number, default: 0 },

    /** Steps for the walk-through / level-3 hint (worked solution). */
    solutionSteps: { type: [localized()], default: [] },

    explanation: { type: localized(), default: () => ({}) },

    hints: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Hint' }],

    // Parametric template (Phase 11): e.g. "x^2 + {a}x + {b} = 0".
    parametric: {
      enabled: { type: Boolean, default: false },
      template: { type: localized(), default: () => ({}) }, // stem with {a},{b} placeholders
      ranges: { type: mongoose.Schema.Types.Mixed, default: {} }, // { a: [1,10], b: [-20,20] }
      answerExpr: { type: String, default: '' }, // mathjs expr of params → correct answer
    },

    stats: { type: statsSchema, default: () => ({}) },

    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    isPublic: { type: Boolean, default: false },
    image: { type: String, default: null },
  },
  { timestamps: true },
);

// Default the IRT difficulty from the bucket when first created.
questionSchema.pre('save', function (next) {
  if (this.isNew && !this.stats?.irtDifficulty) {
    this.stats.irtDifficulty = IRT_SEED[this.difficulty] ?? 0;
  }
  next();
});

questionSchema.index({ subtopicId: 1, difficulty: 1 });

export const Question = mongoose.model('Question', questionSchema);
