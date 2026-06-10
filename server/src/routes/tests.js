import { Router } from 'express';
import * as testCtrl from '../controllers/testController.js';
import * as attemptCtrl from '../controllers/attemptController.js';
import * as hintCtrl from '../controllers/hintController.js';
import { validate } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { testSchema, testUpdateSchema, startAttemptSchema, saveAnswerSchema } from '../validators/testValidators.js';

const router = Router();
const teacher = requireRole('teacher', 'admin');

/* Tests */
router.get('/', requireAuth, testCtrl.listTests);
router.post('/practice', requireAuth, testCtrl.createPractice);
router.get('/:id', requireAuth, testCtrl.getTest);
router.post('/', requireAuth, teacher, validate(testSchema), testCtrl.createTest);
router.put('/:id', requireAuth, teacher, validate(testUpdateSchema), testCtrl.updateTest);
router.post('/:id/publish', requireAuth, teacher, testCtrl.publishTest);
router.delete('/:id', requireAuth, teacher, testCtrl.deleteTest);

export default router;

/* Attempts get their own router (mounted at /api/attempts). */
export const attemptsRouter = Router();
attemptsRouter.post('/start', requireAuth, validate(startAttemptSchema), attemptCtrl.start);
attemptsRouter.get('/history', requireAuth, attemptCtrl.history);
attemptsRouter.get('/:id', requireAuth, attemptCtrl.getState);
attemptsRouter.put('/:id/answer', requireAuth, validate(saveAnswerSchema), attemptCtrl.saveAnswer);
attemptsRouter.post('/:id/submit', requireAuth, attemptCtrl.submit);
attemptsRouter.get('/:id/review', requireAuth, attemptCtrl.review);
attemptsRouter.get('/:id/hints/:questionId/levels', requireAuth, hintCtrl.levels);
attemptsRouter.post('/:id/hint', requireAuth, hintCtrl.reveal);
