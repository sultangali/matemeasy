import { Router } from 'express';
import * as ctrl from '../controllers/contentController.js';
import { validate } from '../middleware/validate.js';
import { requireAuth, requireRole, optionalAuth } from '../middleware/auth.js';
import {
  topicSchema,
  topicUpdateSchema,
  subtopicSchema,
  subtopicUpdateSchema,
  questionSchema,
  questionUpdateSchema,
  questionQuerySchema,
} from '../validators/contentValidators.js';

const router = Router();
const teacher = requireRole('teacher', 'admin');
const admin = requireRole('admin');

/* Topics — public can read, admin writes */
router.get('/topics', optionalAuth, ctrl.listTopics);
router.get('/topics/:id', optionalAuth, ctrl.getTopic);
router.post('/topics', requireAuth, admin, validate(topicSchema), ctrl.createTopic);
router.put('/topics/:id', requireAuth, admin, validate(topicUpdateSchema), ctrl.updateTopic);
router.delete('/topics/:id', requireAuth, admin, ctrl.deleteTopic);

/* Subtopics — admin writes */
router.get('/subtopics', optionalAuth, ctrl.listSubtopics);
router.post('/subtopics', requireAuth, admin, validate(subtopicSchema), ctrl.createSubtopic);
router.put('/subtopics/:id', requireAuth, admin, validate(subtopicUpdateSchema), ctrl.updateSubtopic);
router.delete('/subtopics/:id', requireAuth, admin, ctrl.deleteSubtopic);

/* Questions — teachers + admins */
router.get('/questions', requireAuth, teacher, validate(questionQuerySchema, 'query'), ctrl.listQuestions);
router.get('/questions/:id', requireAuth, teacher, ctrl.getQuestion);
router.post('/questions', requireAuth, teacher, validate(questionSchema), ctrl.createQuestion);
router.post('/questions/import', requireAuth, teacher, ctrl.importQuestions);
router.put('/questions/:id', requireAuth, teacher, validate(questionUpdateSchema), ctrl.updateQuestion);
router.delete('/questions/:id', requireAuth, teacher, ctrl.deleteQuestion);

export default router;
