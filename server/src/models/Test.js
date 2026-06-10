import mongoose from 'mongoose';
import { localized } from './localized.js';

export const TEST_MODES = ['static', 'adaptive', 'exam'];

const testSchema = new mongoose.Schema(
  {
    title: { type: localized({ requireKk: true }), required: true },
    description: { type: localized(), default: () => ({}) },
    mode: { type: String, enum: TEST_MODES, default: 'static' },

    // Static mode: explicit ordered question list.
    questionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
    // Adaptive mode: pool to draw from + how many to ask.
    subtopicIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Subtopic' }],
    adaptiveLength: { type: Number, default: 10 },

    timeLimitSec: { type: Number, default: 0 }, // 0 = untimed
    passingScore: { type: Number, default: 60 }, // percent
    language: { type: String, enum: ['kk', 'ru', 'en'], default: 'kk' },

    classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', default: null, index: true },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    isPublished: { type: Boolean, default: false, index: true },

    allowHints: { type: Boolean, default: true },
    shuffleQuestions: { type: Boolean, default: false },

    // Daily challenge (Phase 10): auto-generated per user/day.
    isDaily: { type: Boolean, default: false },
    dailyKey: { type: String, default: null, index: true }, // `${userId}:${YYYY-MM-DD}`
  },
  { timestamps: true },
);

export const Test = mongoose.model('Test', testSchema);
