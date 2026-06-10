import { Test } from '../models/Test.js';
import { Question } from '../models/Question.js';
import { Attempt } from '../models/Attempt.js';
import { ApiError } from '../utils/ApiError.js';
import { sanitizeForStudent } from '../utils/sanitizeQuestion.js';
import { gradeAttempt } from './gradingService.js';
import { selectAdaptiveQuestion, estimateTheta, standardError } from './irtService.js';
import { applyAttemptToProgress } from './progressService.js';
import { awardForAttempt } from './gamificationService.js';

/** Resolve the ordered question list for a test. */
async function resolveQuestions(test) {
  if (test.mode === 'static' || test.mode === 'exam') {
    const qs = await Question.find({ _id: { $in: test.questionIds } });
    // Preserve the author's ordering.
    const byId = new Map(qs.map((q) => [String(q._id), q]));
    return test.questionIds.map((id) => byId.get(String(id))).filter(Boolean);
  }
  // Adaptive: draw from the configured subtopic pool.
  return Question.find({ subtopicId: { $in: test.subtopicIds }, isPublic: true });
}

export async function startAttempt({ testId, userId, locale }) {
  const test = await Test.findById(testId);
  if (!test || !test.isPublished) throw ApiError.notFound('Test not available');

  // Resume an in-progress attempt if one exists.
  const existing = await Attempt.findOne({ testId, userId, status: 'in_progress' });
  if (existing) return buildState(existing, test);

  const pool = await resolveQuestions(test);
  if (!pool.length) throw ApiError.badRequest('Test has no questions');

  const total = test.mode === 'adaptive' ? test.adaptiveLength : pool.length;
  const attempt = await Attempt.create({
    testId,
    userId,
    mode: test.mode,
    language: locale ?? test.language,
    totalQuestions: total,
    hintsRemaining: test.allowHints ? 3 : 0,
    expiresAt: test.timeLimitSec ? new Date(Date.now() + test.timeLimitSec * 1000) : null,
  });
  return buildState(attempt, test);
}

/** Build the client-facing state: progress + the current question (sanitized). */
async function buildState(attempt, test) {
  const pool = await resolveQuestions(test);
  let current = null;

  if (attempt.status === 'in_progress') {
    if (attempt.mode === 'adaptive') {
      const answeredIds = new Set(attempt.answers.map((a) => String(a.questionId)));
      const remaining = pool.filter((q) => !answeredIds.has(String(q._id)));
      // Stop early once the ability estimate is precise enough (SE < 0.32),
      // but only after a minimum of 5 items; otherwise stop at adaptiveLength.
      const answered = attempt.answers.length;
      const se = standardError(attempt.answers.map((a) => ({ theta: attempt.theta, irtDifficulty: a.irtDifficulty })));
      const precise = answered >= 5 && se < 0.32;
      if (answered < attempt.totalQuestions && remaining.length && !precise) {
        current = selectAdaptiveQuestion(remaining, attempt.theta);
      }
    } else {
      current = pool[attempt.currentIndex] ?? null;
    }
  }

  // Static/exam: hand the client the whole (sanitized) question set so it can
  // drive the mini-map and free navigation. Adaptive: one question at a time.
  const questions =
    attempt.mode === 'adaptive'
      ? null
      : pool.map((q) => sanitizeForStudent(q, attempt.language));

  return {
    attempt: {
      _id: attempt._id,
      status: attempt.status,
      mode: attempt.mode,
      currentIndex: attempt.currentIndex,
      totalQuestions: attempt.totalQuestions,
      answeredCount: attempt.answers.length,
      hintsRemaining: attempt.hintsRemaining,
      expiresAt: attempt.expiresAt,
      language: attempt.language,
      answers: attempt.answers.map((a) => ({
        questionId: a.questionId,
        response: a.response,
        hasResponse: a.response != null,
      })),
    },
    test: { _id: test._id, title: test.title, timeLimitSec: test.timeLimitSec, allowHints: test.allowHints },
    questions,
    question: current ? sanitizeForStudent(current, attempt.language) : null,
  };
}

export async function getState(attemptId, userId) {
  const attempt = await Attempt.findOne({ _id: attemptId, userId });
  if (!attempt) throw ApiError.notFound('Attempt not found');
  const test = await Test.findById(attempt.testId);
  return buildState(attempt, test);
}

export async function saveAnswer(attemptId, userId, { questionId, response, timeMs = 0 }) {
  const attempt = await Attempt.findOne({ _id: attemptId, userId });
  if (!attempt) throw ApiError.notFound('Attempt not found');
  if (attempt.status !== 'in_progress') throw ApiError.badRequest('Attempt already submitted');
  if (attempt.expiresAt && attempt.expiresAt < new Date()) {
    return submitAttempt(attemptId, userId, { expired: true });
  }

  const idx = attempt.answers.findIndex((a) => String(a.questionId) === String(questionId));
  if (idx >= 0) {
    attempt.answers[idx].response = response;
    attempt.answers[idx].timeMs += timeMs;
  } else {
    attempt.answers.push({ questionId, response, timeMs });
  }

  // Advance pointer / update adaptive ability estimate.
  if (attempt.mode === 'adaptive') {
    const q = await Question.findById(questionId);
    if (q) {
      const { gradeAnswer } = await import('./gradingService.js');
      const { isCorrect } = gradeAnswer(q, response);
      const b = q.stats.irtDifficulty;
      attempt.theta = estimateTheta(attempt, b, isCorrect);
      attempt.thetaHistory.push(attempt.theta);
      // Record difficulty + ability on the answer for SE/estimation.
      const ans = attempt.answers.find((a) => String(a.questionId) === String(questionId));
      if (ans) {
        ans.irtDifficulty = b;
        ans.isCorrect = isCorrect; // provisional; re-graded authoritatively on submit
      }
    }
  } else {
    attempt.currentIndex = Math.min(attempt.currentIndex + 1, attempt.totalQuestions);
  }

  await attempt.save();
  const test = await Test.findById(attempt.testId);
  return buildState(attempt, test);
}

export async function submitAttempt(attemptId, userId, { expired = false } = {}) {
  const attempt = await Attempt.findOne({ _id: attemptId, userId });
  if (!attempt) throw ApiError.notFound('Attempt not found');
  if (attempt.status !== 'in_progress') {
    return gradedResult(attempt);
  }

  const questions = await Question.find({
    _id: { $in: attempt.answers.map((a) => a.questionId) },
  });
  const qMap = new Map(questions.map((q) => [String(q._id), q]));
  const { graded, correctCount, total, score } = gradeAttempt(attempt.answers, qMap);

  attempt.answers = graded;
  attempt.correctCount = correctCount;
  attempt.score = score;
  attempt.passed = score >= 60;
  attempt.status = 'graded';
  attempt.submittedAt = new Date();
  if (expired) attempt.totalQuestions = total;

  await attempt.save();
  await updateQuestionStats(graded, qMap);
  await applyAttemptToProgress(userId, graded, qMap);

  // XP, level, streak, achievements + parent notification (Phase 5/10).
  const { xpEarned } = await awardForAttempt(attempt, qMap);
  attempt.xpEarned = xpEarned;
  await attempt.save();

  return gradedResult(attempt);
}

/** Update per-question aggregate stats after grading. */
async function updateQuestionStats(graded, qMap) {
  await Promise.all(
    graded.map((g) => {
      const q = qMap.get(String(g.questionId));
      if (!q) return null;
      const attempts = q.stats.attempts + 1;
      const correct = q.stats.correct + (g.isCorrect ? 1 : 0);
      const avgTimeMs = Math.round((q.stats.avgTimeMs * q.stats.attempts + (g.timeMs || 0)) / attempts);
      return Question.updateOne(
        { _id: q._id },
        { $set: { 'stats.attempts': attempts, 'stats.correct': correct, 'stats.avgTimeMs': avgTimeMs } },
      );
    }),
  );
}

function gradedResult(attempt) {
  return {
    _id: attempt._id,
    status: attempt.status,
    score: attempt.score,
    passed: attempt.passed,
    correctCount: attempt.correctCount,
    totalQuestions: attempt.totalQuestions,
    xpEarned: attempt.xpEarned,
  };
}
