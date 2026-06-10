import mongoose from 'mongoose';

export const ATTEMPT_STATUS = ['in_progress', 'submitted', 'graded'];

const answerSchema = new mongoose.Schema(
  {
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
    response: { type: mongoose.Schema.Types.Mixed, default: null },
    isCorrect: { type: Boolean, default: null },
    score: { type: Number, default: 0 }, // 0..1 (partial credit possible)
    timeMs: { type: Number, default: 0 },
    hintsUsed: [{ level: Number, cost: Number, hintId: mongoose.Schema.Types.ObjectId }],
    // Parametric instances: resolved values used for this attempt (Phase 11).
    params: { type: mongoose.Schema.Types.Mixed, default: null },
    // Adaptive bookkeeping (Phase 8).
    irtDifficulty: { type: Number, default: 0 },
  },
  { _id: false },
);

const attemptSchema = new mongoose.Schema(
  {
    testId: { type: mongoose.Schema.Types.ObjectId, ref: 'Test', required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: { type: String, enum: ATTEMPT_STATUS, default: 'in_progress', index: true },
    mode: { type: String, default: 'static' },
    language: { type: String, default: 'kk' },

    answers: { type: [answerSchema], default: [] },
    currentIndex: { type: Number, default: 0 },

    score: { type: Number, default: 0 }, // percent
    correctCount: { type: Number, default: 0 },
    totalQuestions: { type: Number, default: 0 },
    passed: { type: Boolean, default: false },

    hintsRemaining: { type: Number, default: 3 },

    // Adaptive: ability estimate + history of difficulties (for the after-test chart).
    theta: { type: Number, default: 0 },
    thetaHistory: { type: [Number], default: [] },

    // "Honesty" signals (plan §11): tab switches + paste events during the test.
    honesty: {
      tabSwitches: { type: Number, default: 0 },
      pastes: { type: Number, default: 0 },
    },

    startedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, default: null },
    submittedAt: { type: Date, default: null },

    xpEarned: { type: Number, default: 0 },
  },
  { timestamps: true },
);

attemptSchema.index({ userId: 1, testId: 1, status: 1 });

export const Attempt = mongoose.model('Attempt', attemptSchema);
