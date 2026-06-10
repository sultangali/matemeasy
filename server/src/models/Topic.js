import mongoose from 'mongoose';
import { localized } from './localized.js';

const topicSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: localized({ requireKk: true }), required: true },
    description: { type: localized(), default: () => ({}) },
    icon: { type: String, default: 'sigma' }, // lucide icon name
    color: { type: String, default: '#FF5C2E' },
    grade: { type: Number, min: 1, max: 11, default: 7 },
    order: { type: Number, default: 0, index: true },
    isPublic: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const Topic = mongoose.model('Topic', topicSchema);
