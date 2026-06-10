import { Test } from '../models/Test.js';
import { Question } from '../models/Question.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Get (or lazily create) today's daily challenge test for a user: 5 random
 * public questions. Reuses the same test for the whole day.
 */
export async function getOrCreateDaily(userId, locale = 'kk') {
  const today = new Date().toISOString().slice(0, 10);
  const dailyKey = `${userId}:${today}`;

  let test = await Test.findOne({ dailyKey });
  if (test) return test;

  // Random sample of 5 public questions.
  const sample = await Question.aggregate([
    { $match: { isPublic: true } },
    { $sample: { size: 5 } },
    { $project: { _id: 1 } },
  ]);
  if (sample.length < 1) throw ApiError.badRequest('Not enough questions for a daily challenge');

  test = await Test.create({
    title: { kk: 'Күнделікті челлендж', ru: 'Ежедневный челлендж', en: 'Daily challenge' },
    mode: 'static',
    questionIds: sample.map((q) => q._id),
    authorId: userId,
    isPublished: true,
    isDaily: true,
    dailyKey,
    language: locale,
    allowHints: false,
    passingScore: 60,
  });
  return test;
}
