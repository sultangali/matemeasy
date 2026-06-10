import { Progress } from '../models/Progress.js';

/**
 * SM-2 spaced-repetition update (Anki-style).
 * quality 0..5 (here we map: correct → 5, incorrect → 2).
 * Mutates and returns the progress doc's `sr` block + a `due` date.
 */
export function sm2(sr, quality) {
  const next = { ...sr };
  if (quality < 3) {
    next.reps = 0;
    next.interval = 1;
  } else {
    next.reps = (sr.reps ?? 0) + 1;
    if (next.reps === 1) next.interval = 1;
    else if (next.reps === 2) next.interval = 6;
    else next.interval = Math.round((sr.interval ?? 1) * (sr.ease ?? 2.5));
    next.ease = Math.max(1.3, (sr.ease ?? 2.5) + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
  }
  const due = new Date();
  due.setDate(due.getDate() + next.interval);
  next.due = due;
  return next;
}

/** Apply an SM-2 review outcome to a (user, subtopic) progress doc. */
export async function reviewSubtopic(userId, subtopicId, correct) {
  const prog = await Progress.findOne({ userId, subtopicId });
  if (!prog) return null;
  prog.sr = sm2(prog.sr ?? {}, correct ? 5 : 2);
  await prog.save();
  return prog;
}

/** Subtopics whose spaced-repetition review is due now (for Daily Challenge). */
export async function dueSubtopics(userId) {
  return Progress.find({ userId, 'sr.due': { $lte: new Date() } })
    .sort({ 'sr.due': 1 })
    .select('subtopicId');
}
