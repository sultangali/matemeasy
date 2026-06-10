import mongoose from 'mongoose';
import { localized } from './localized.js';

const subtopicSchema = new mongoose.Schema(
  {
    topicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', required: true, index: true },
    slug: { type: String, required: true, index: true },
    title: { type: localized({ requireKk: true }), required: true },
    // Theory shown in the "repeat theory" hint (free, Phase 7).
    theory: { type: localized(), default: () => ({}) },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

subtopicSchema.index({ topicId: 1, slug: 1 }, { unique: true });

export const Subtopic = mongoose.model('Subtopic', subtopicSchema);
