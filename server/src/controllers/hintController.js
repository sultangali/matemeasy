import { asyncHandler, ApiError } from '../utils/ApiError.js';
import * as hintService from '../services/hintService.js';
import { Hint, HintTemplate, HINT_COST } from '../models/Hint.js';
import { Question } from '../models/Question.js';

/* ----- During an attempt ----- */

export const levels = asyncHandler(async (req, res) => {
  const question = await Question.findById(req.params.questionId);
  if (!question) throw ApiError.notFound('Question not found');
  const available = await hintService.availableLevels(question);
  res.json({ levels: available.map((level) => ({ level, cost: HINT_COST[level] })) });
});

export const reveal = asyncHandler(async (req, res) => {
  const result = await hintService.revealHint({
    attemptId: req.params.id,
    userId: req.user.id,
    questionId: req.body.questionId,
    level: req.body.level,
  });
  res.json(result);
});

/* ----- Authoring: hints on a question (teacher/admin) ----- */

export const listForQuestion = asyncHandler(async (req, res) => {
  const hints = await Hint.find({ questionId: req.params.questionId }).sort({ level: 1, order: 1 });
  res.json({ hints });
});

export const upsertHint = asyncHandler(async (req, res) => {
  const { questionId, level } = req.body;
  const hint = await Hint.findOneAndUpdate(
    { questionId, level },
    { ...req.body },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );
  // Keep the question's hints array in sync.
  await Question.updateOne({ _id: questionId }, { $addToSet: { hints: hint._id } });
  res.status(201).json({ hint });
});

/** Teacher convenience: pre-fill from similar questions' hints (plan §6.5). */
export const suggestHints = asyncHandler(async (req, res) => {
  const question = await Question.findById(req.params.questionId);
  if (!question) throw ApiError.notFound('Question not found');
  const siblings = await Question.find({
    _id: { $ne: question._id },
    subtopicId: question.subtopicId,
    difficulty: question.difficulty,
  })
    .limit(5)
    .populate('hints');
  const suggestions = siblings.flatMap((s) => s.hints ?? []);
  res.json({ suggestions });
});

/* ----- Templates (admin) ----- */

export const listTemplates = asyncHandler(async (req, res) => {
  const templates = await HintTemplate.find().populate('subtopicId', 'title');
  res.json({ templates });
});

export const upsertTemplate = asyncHandler(async (req, res) => {
  const template = await HintTemplate.findOneAndUpdate(
    { subtopicId: req.body.subtopicId },
    req.body,
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );
  res.status(201).json({ template });
});
