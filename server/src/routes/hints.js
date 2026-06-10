import { Router } from 'express';
import * as ctrl from '../controllers/hintController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
const teacher = requireRole('teacher', 'admin');
const admin = requireRole('admin');

// Authoring
router.get('/question/:questionId', requireAuth, teacher, ctrl.listForQuestion);
router.get('/question/:questionId/suggest', requireAuth, teacher, ctrl.suggestHints);
router.post('/', requireAuth, teacher, ctrl.upsertHint);

// Templates (admin)
router.get('/templates', requireAuth, admin, ctrl.listTemplates);
router.post('/templates', requireAuth, admin, ctrl.upsertTemplate);

export default router;
