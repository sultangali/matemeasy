import mongoose from 'mongoose';

/** Aggregated mastery per (user, subtopic). Drives stats + recommendations. */
const progressSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    topicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', required: true },
    subtopicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subtopic', required: true },

    attempts: { type: Number, default: 0 },
    correct: { type: Number, default: 0 },
    totalAnswered: { type: Number, default: 0 },
    avgScore: { type: Number, default: 0 }, // 0..100
    theta: { type: Number, default: 0 }, // ability for this subtopic
    masteryPct: { type: Number, default: 0 },
    lastActive: { type: Date, default: Date.now },

    // SM-2 spaced repetition (Phase 11).
    sr: {
      ease: { type: Number, default: 2.5 },
      interval: { type: Number, default: 0 }, // days
      reps: { type: Number, default: 0 },
      due: { type: Date, default: null },
    },
  },
  { timestamps: true },
);

progressSchema.index({ userId: 1, subtopicId: 1 }, { unique: true });

export const Progress = mongoose.model('Progress', progressSchema);
