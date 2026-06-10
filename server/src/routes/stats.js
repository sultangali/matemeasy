import { Router } from 'express';
import { asyncHandler } from '../utils/ApiError.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import * as stats from '../services/statsService.js';
import { streamAnalyticsPdf, streamAnalyticsXlsx } from '../services/exportService.js';

const router = Router();
const teacher = requireRole('teacher', 'admin');

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => res.json(await stats.studentStats(req.user.id))),
);

// A parent viewing a child's stats.
router.get(
  '/student/:id',
  requireAuth,
  requireRole('parent', 'teacher', 'admin'),
  asyncHandler(async (req, res) => res.json(await stats.studentStats(req.params.id))),
);

router.get(
  '/teacher',
  requireAuth,
  teacher,
  asyncHandler(async (req, res) =>
    res.json(await stats.teacherAnalytics(req.user.id, { classId: req.query.classId })),
  ),
);

router.get(
  '/roster',
  requireAuth,
  teacher,
  asyncHandler(async (req, res) =>
    res.json({ students: await stats.classRoster({ classId: req.query.classId }) }),
  ),
);

router.get(
  '/teacher/export.pdf',
  requireAuth,
  teacher,
  asyncHandler(async (req, res) => {
    const data = await stats.teacherAnalytics(req.user.id, { classId: req.query.classId });
    streamAnalyticsPdf(res, data);
  }),
);

router.get(
  '/teacher/export.xlsx',
  requireAuth,
  teacher,
  asyncHandler(async (req, res) => {
    const data = await stats.teacherAnalytics(req.user.id, { classId: req.query.classId });
    await streamAnalyticsXlsx(res, data);
  }),
);

export default router;
