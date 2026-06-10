import { Progress } from '../models/Progress.js';
import { thetaToMastery, probability } from './irtService.js';
import { sm2 } from './srsService.js';

/**
 * Roll a graded attempt's answers into per-subtopic Progress documents.
 * `gradedAnswers` carry questionId; `qMap` resolves them to questions.
 */
export async function applyAttemptToProgress(userId, gradedAnswers, qMap) {
  // Group answers by subtopic.
  const bySubtopic = new Map();
  for (const a of gradedAnswers) {
    const q = qMap.get(String(a.questionId));
    if (!q) continue;
    const key = String(q.subtopicId);
    if (!bySubtopic.has(key)) bySubtopic.set(key, { topicId: q.topicId, items: [] });
    bySubtopic.get(key).items.push({ correct: a.isCorrect, b: q.stats?.irtDifficulty ?? 0 });
  }

  await Promise.all(
    [...bySubtopic.entries()].map(async ([subtopicId, { topicId, items }]) => {
      const prog =
        (await Progress.findOne({ userId, subtopicId })) ??
        new Progress({ userId, topicId, subtopicId });

      const correctNow = items.filter((i) => i.correct).length;
      prog.totalAnswered += items.length;
      prog.correct += correctNow;
      prog.attempts += 1;

      // Nudge theta toward this attempt's outcome (simple online update).
      for (const it of items) {
        const p = probability(prog.theta, it.b);
        prog.theta += 0.3 * ((it.correct ? 1 : 0) - p);
      }
      prog.theta = Math.max(-4, Math.min(4, prog.theta));
      prog.masteryPct = thetaToMastery(prog.theta);
      prog.avgScore = Math.round((prog.correct / prog.totalAnswered) * 100);
      prog.lastActive = new Date();
      // SM-2 spaced repetition: schedule the next review for this subtopic.
      const ratio = correctNow / items.length;
      prog.sr = sm2(prog.sr ?? {}, ratio >= 0.6 ? 5 : 2);
      await prog.save();
    }),
  );
}
