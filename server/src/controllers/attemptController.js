import { asyncHandler, ApiError } from '../utils/ApiError.js';
import * as attemptService from '../services/attemptService.js';
import { Attempt } from '../models/Attempt.js';
import { Question } from '../models/Question.js';
import { Test } from '../models/Test.js';

export const start = asyncHandler(async (req, res) => {
  const state = await attemptService.startAttempt({
    testId: req.body.testId,
    userId: req.user.id,
    locale: req.body.locale,
  });
  res.status(201).json(state);
});

export const getState = asyncHandler(async (req, res) => {
  res.json(await attemptService.getState(req.params.id, req.user.id));
});

export const saveAnswer = asyncHandler(async (req, res) => {
  res.json(await attemptService.saveAnswer(req.params.id, req.user.id, req.body));
});

export const submit = asyncHandler(async (req, res) => {
  res.json(await attemptService.submitAttempt(req.params.id, req.user.id));
});

/** Full graded review with correct answers + explanations (Phase 5). */
export const review = asyncHandler(async (req, res) => {
  const attempt = await Attempt.findOne({ _id: req.params.id, userId: req.user.id });
  if (!attempt) throw ApiError.notFound('Attempt not found');
  if (attempt.status !== 'graded') throw ApiError.badRequest('Attempt not graded yet');

  const test = await Test.findById(attempt.testId);
  const questions = await Question.find({
    _id: { $in: attempt.answers.map((a) => a.questionId) },
  }).populate('subtopicId', 'title theory');
  const qMap = new Map(questions.map((q) => [String(q._id), q]));

  const items = attempt.answers.map((a) => {
    const q = qMap.get(String(a.questionId));
    return {
      questionId: a.questionId,
      response: a.response,
      isCorrect: a.isCorrect,
      score: a.score,
      hintsUsed: a.hintsUsed,
      question: q
        ? {
            type: q.type,
            difficulty: q.difficulty,
            content: q.content,
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
            solutionSteps: q.solutionSteps,
            subtopic: q.subtopicId,
          }
        : null,
    };
  });

  res.json({
    attempt: {
      _id: attempt._id,
      score: attempt.score,
      passed: attempt.passed,
      correctCount: attempt.correctCount,
      totalQuestions: attempt.totalQuestions,
      thetaHistory: attempt.thetaHistory,
      mode: attempt.mode,
      xpEarned: attempt.xpEarned,
    },
    test: { title: test?.title, passingScore: test?.passingScore },
    items,
  });
});

/** A student's own attempt history. */
export const history = asyncHandler(async (req, res) => {
  const attempts = await Attempt.find({ userId: req.user.id, status: 'graded' })
    .sort({ submittedAt: -1 })
    .limit(50)
    .populate('testId', 'title');
  res.json({ attempts });
});
