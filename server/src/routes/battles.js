import { Router } from 'express';
import { asyncHandler } from '../utils/ApiError.js';
import { requireAuth } from '../middleware/auth.js';
import { MathBattle } from '../models/MathBattle.js';
import { Attempt } from '../models/Attempt.js';
import { User } from '../models/User.js';

const router = Router();

/** Battle history + my ELO/record. */
router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const me = await User.findById(req.user.id).select('elo battlesWon battlesPlayed');
    const battles = await MathBattle.find({ 'players.userId': req.user.id, status: 'finished' })
      .sort({ finishedAt: -1 })
      .limit(20);
    res.json({ elo: me.elo, won: me.battlesWon, played: me.battlesPlayed, battles });
  }),
);

/** Record a proctoring signal (tab switch / paste) during an attempt. */
router.post(
  '/honesty/:attemptId',
  requireAuth,
  asyncHandler(async (req, res) => {
    const inc = {};
    if (req.body.event === 'tab') inc['honesty.tabSwitches'] = 1;
    if (req.body.event === 'paste') inc['honesty.pastes'] = 1;
    if (Object.keys(inc).length) {
      await Attempt.updateOne({ _id: req.params.attemptId, userId: req.user.id }, { $inc: inc });
    }
    res.json({ ok: true });
  }),
);

export default router;
