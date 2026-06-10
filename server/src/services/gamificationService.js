import { User } from '../models/User.js';
import { Test } from '../models/Test.js';
import { notifyParents } from './notificationService.js';
import { checkAndUnlock } from './achievementsService.js';
import { syncScore } from './leaderboardService.js';

export const DAILY_BONUS_XP = 25;

export const XP_BY_DIFFICULTY = { easy: 5, medium: 10, hard: 15 };

// Named tiers from the plan, by level band.
export const TIERS = [
  { min: 1, key: 'bastauysh', kk: 'Бастауыш', ru: 'Начальный', en: 'Beginner' },
  { min: 5, key: 'orta', kk: 'Орта', ru: 'Средний', en: 'Intermediate' },
  { min: 10, key: 'jogary', kk: 'Жоғары', ru: 'Высокий', en: 'Advanced' },
  { min: 18, key: 'maman', kk: 'Маман', ru: 'Специалист', en: 'Specialist' },
  { min: 28, key: 'sheber', kk: 'Шебер', ru: 'Мастер', en: 'Master' },
];

/** Cumulative XP → level. Each level n needs ~ n*100 more XP than the last. */
export function levelFromXp(xp) {
  return Math.max(1, Math.floor((1 + Math.sqrt(1 + xp / 12.5)) / 2));
}

export function xpForLevel(level) {
  // Inverse of levelFromXp.
  return Math.round(12.5 * (level * 2 - 1) ** 2 - 12.5);
}

export function tierForLevel(level) {
  return [...TIERS].reverse().find((t) => level >= t.min) ?? TIERS[0];
}

/** Is this the same calendar day as `date`? */
function isSameDay(a, b) {
  return a.toISOString().slice(0, 10) === b.toISOString().slice(0, 10);
}
function isYesterday(prev, now) {
  const y = new Date(now);
  y.setDate(now.getDate() - 1);
  return isSameDay(prev, y);
}

/** Update a user's daily streak based on activity now. Mutates+returns user. */
export function bumpStreak(user, now = new Date()) {
  const last = user.streak?.lastActive ? new Date(user.streak.lastActive) : null;
  if (!last) {
    user.streak = { current: 1, longest: 1, lastActive: now };
  } else if (isSameDay(last, now)) {
    // already counted today
  } else if (isYesterday(last, now)) {
    user.streak.current += 1;
    user.streak.longest = Math.max(user.streak.longest, user.streak.current);
    user.streak.lastActive = now;
  } else {
    user.streak.current = 1;
    user.streak.lastActive = now;
  }
  return user;
}

/**
 * Award XP / level / streak for a graded attempt, and notify parents on a
 * failing score. Achievement unlocks are layered in by Phase 10.
 */
export async function awardForAttempt(attempt, qMap) {
  const user = await User.findById(attempt.userId);
  if (!user) return { xpEarned: 0 };

  // Base XP from correct answers, weighted by difficulty.
  let xp = 0;
  for (const a of attempt.answers) {
    if (!a.isCorrect) continue;
    const q = qMap.get(String(a.questionId));
    xp += XP_BY_DIFFICULTY[q?.difficulty] ?? 10;
  }
  // Subtract spent hint XP.
  const hintCost = attempt.answers.reduce(
    (s, a) => s + (a.hintsUsed ?? []).reduce((h, x) => h + (x.cost ?? 0), 0),
    0,
  );
  xp = Math.max(0, xp - hintCost);

  bumpStreak(user);
  // Streak bonus: +1 XP per day, capped.
  xp += Math.min(user.streak.current, 10);

  const test = await Test.findById(attempt.testId);

  // Daily challenge bonus — once per calendar day.
  if (test?.isDaily) {
    const todayKey = new Date().toISOString().slice(0, 10);
    const lastKey = user.lastDailyAt ? new Date(user.lastDailyAt).toISOString().slice(0, 10) : null;
    if (lastKey !== todayKey) {
      xp += DAILY_BONUS_XP;
      user.dailyCompleted = (user.dailyCompleted ?? 0) + 1;
      user.lastDailyAt = new Date();
    }
  }

  user.xp += xp;
  user.level = levelFromXp(user.xp);
  await user.save();
  await syncScore(user);

  // Parent notification when below the test's passing score.
  if (test && attempt.score < (test.passingScore ?? 60)) {
    await notifyParents(user._id, {
      type: 'result',
      title: `MatemEasy: ${user.firstName} набрал ${attempt.score}%`,
      body: `Результат теста «${test.title?.ru || test.title?.kk}»: ${attempt.score}% (ниже порога ${test.passingScore}%).`,
      link: `/app/result/${attempt._id}`,
    });
  }

  // Achievement checks (Phase 10).
  const unlocked = await checkAndUnlock(user, attempt).catch(() => []);

  return { xpEarned: xp, level: user.level, unlocked };
}
