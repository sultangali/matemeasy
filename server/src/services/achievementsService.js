import { ACHIEVEMENTS, ACHIEVEMENT_MAP } from './achievementsCatalog.js';
import { UserAchievement } from '../models/Achievement.js';
import { Attempt } from '../models/Attempt.js';
import { Progress } from '../models/Progress.js';
import { Topic } from '../models/Topic.js';
import { notify } from './notificationService.js';

/** Longest run of consecutive correct answers within one attempt. */
function maxStreakInAttempt(attempt) {
  let best = 0;
  let run = 0;
  for (const a of attempt.answers) {
    if (a.isCorrect) run += 1;
    else run = 0;
    best = Math.max(best, run);
  }
  return best;
}

/** Assemble everything the catalog predicates need (a few aggregate queries). */
async function buildContext(user, attempt) {
  const [gradedAttempts, perfectCount, hintFreeAttempts, progress, topicCount] = await Promise.all([
    Attempt.countDocuments({ userId: user._id, status: 'graded' }),
    Attempt.countDocuments({ userId: user._id, status: 'graded', score: 100 }),
    Attempt.countDocuments({ userId: user._id, status: 'graded', 'answers.hintsUsed.0': { $exists: false } }),
    Progress.find({ userId: user._id }),
    Topic.countDocuments({ isPublic: true }),
  ]);

  const hintsUsedInAttempt = attempt.answers.reduce((s, a) => s + (a.hintsUsed?.length ?? 0), 0);
  const times = attempt.answers.map((a) => a.timeMs || 0).filter(Boolean);
  const avgAnswerMs = times.length ? times.reduce((s, t) => s + t, 0) / times.length : 0;

  return {
    user,
    attempt,
    gradedAttempts,
    perfectCount,
    hintFreeAttempts,
    hintsUsedInAttempt,
    maxStreakInAttempt: maxStreakInAttempt(attempt),
    avgAnswerMs,
    openedTopics: new Set(progress.map((p) => String(p.topicId))).size,
    topicCount,
    maxSubtopicCorrect: progress.reduce((m, p) => Math.max(m, p.correct), 0),
    maxMastery: progress.reduce((m, p) => Math.max(m, p.masteryPct), 0),
    battlesWon: user.battlesWon ?? 0,
    dailyCompleted: user.dailyCompleted ?? 0,
    hour: new Date(attempt.submittedAt ?? Date.now()).getHours(),
  };
}

/**
 * Evaluate the catalog after a graded attempt, unlock any newly-earned
 * achievements, and notify the user. Returns the unlocked entries.
 */
export async function checkAndUnlock(user, attempt) {
  const ctx = await buildContext(user, attempt);
  const already = new Set(
    (await UserAchievement.find({ userId: user._id }).select('code')).map((u) => u.code),
  );

  const unlocked = [];
  for (const ach of ACHIEVEMENTS) {
    if (already.has(ach.code)) continue;
    let ok = false;
    try {
      ok = ach.condition(ctx);
    } catch {
      ok = false;
    }
    if (!ok) continue;
    await UserAchievement.create({ userId: user._id, code: ach.code });
    await notify(user._id, {
      type: 'achievement',
      title: `🏆 ${ach.title.ru}`,
      body: ach.desc.ru,
      meta: { code: ach.code, rarity: ach.rarity },
    });
    unlocked.push(ach);
  }
  return unlocked;
}

/** A user's achievements merged with the catalog (locked + unlocked). */
export async function listForUser(userId) {
  const owned = new Map(
    (await UserAchievement.find({ userId })).map((u) => [u.code, u.unlockedAt]),
  );
  return ACHIEVEMENTS.map((a) => ({
    code: a.code,
    icon: a.icon,
    rarity: a.rarity,
    title: a.title,
    desc: a.desc,
    unlocked: owned.has(a.code),
    unlockedAt: owned.get(a.code) ?? null,
  }));
}

/** Manually grant a code (e.g. the π easter egg). */
export async function grant(userId, code) {
  if (!ACHIEVEMENT_MAP[code]) return null;
  const existing = await UserAchievement.findOne({ userId, code });
  if (existing) return null;
  await UserAchievement.create({ userId, code });
  const ach = ACHIEVEMENT_MAP[code];
  await notify(userId, { type: 'achievement', title: `🏆 ${ach.title.ru}`, body: ach.desc.ru, meta: { code } });
  return ach;
}
