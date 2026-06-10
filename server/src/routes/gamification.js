import { Router } from 'express';
import { asyncHandler } from '../utils/ApiError.js';
import { requireAuth } from '../middleware/auth.js';
import * as achievements from '../services/achievementsService.js';
import * as leaderboard from '../services/leaderboardService.js';
import { getOrCreateDaily } from '../services/dailyChallengeService.js';
import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';
import { tierForLevel, xpForLevel, levelFromXp } from '../services/gamificationService.js';

const router = Router();

router.get(
  '/achievements',
  requireAuth,
  asyncHandler(async (req, res) => res.json({ achievements: await achievements.listForUser(req.user.id) })),
);

router.get(
  '/leaderboard',
  requireAuth,
  asyncHandler(async (req, res) => {
    const classId = req.query.scope === 'class' ? (await User.findById(req.user.id)).classId : null;
    const [rows, rank] = await Promise.all([
      leaderboard.top({ classId, limit: 10 }),
      leaderboard.rankOf(req.user.id),
    ]);
    res.json({ leaderboard: rows, myRank: rank });
  }),
);

// Level / tier progress for the header bar.
router.get(
  '/level',
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);
    const level = levelFromXp(user.xp);
    const floor = xpForLevel(level);
    const next = xpForLevel(level + 1);
    res.json({
      xp: user.xp,
      level,
      tier: tierForLevel(level),
      progress: Math.round(((user.xp - floor) / (next - floor)) * 100),
      toNext: next - user.xp,
    });
  }),
);

router.post(
  '/daily/start',
  requireAuth,
  asyncHandler(async (req, res) => {
    const test = await getOrCreateDaily(req.user.id, req.body.locale);
    res.json({ testId: test._id });
  }),
);

// π easter egg (plan §2.8.6).
router.post(
  '/easter-egg/pi',
  requireAuth,
  asyncHandler(async (req, res) => {
    const granted = await achievements.grant(req.user.id, 'pi_finder');
    res.json({ granted: !!granted });
  }),
);

/* In-app notifications */
router.get(
  '/notifications',
  requireAuth,
  asyncHandler(async (req, res) => {
    const items = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(30);
    const unread = await Notification.countDocuments({ userId: req.user.id, read: false });
    res.json({ notifications: items, unread });
  }),
);

router.post(
  '/notifications/read',
  requireAuth,
  asyncHandler(async (req, res) => {
    await Notification.updateMany({ userId: req.user.id, read: false }, { read: true });
    res.json({ ok: true });
  }),
);

export default router;
