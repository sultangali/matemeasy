import { asyncHandler, ApiError } from '../utils/ApiError.js';
import { Test } from '../models/Test.js';
import { User } from '../models/User.js';
import { Question } from '../models/Question.js';
import { Topic } from '../models/Topic.js';

export const listTests = asyncHandler(async (req, res) => {
  let filter;
  if (req.user.role === 'teacher') filter = { authorId: req.user.id };
  else if (req.user.role === 'admin') filter = {};
  else {
    // Students see published tests assigned to their class (or unassigned).
    const me = await User.findById(req.user.id);
    filter = { isPublished: true, $or: [{ classId: me?.classId ?? null }, { classId: null }] };
  }
  const tests = await Test.find(filter).sort({ createdAt: -1 });
  res.json({ tests });
});

export const getTest = asyncHandler(async (req, res) => {
  const test = await Test.findById(req.params.id).populate('questionIds');
  if (!test) throw ApiError.notFound('Test not found');
  res.json({ test });
});

export const createTest = asyncHandler(async (req, res) => {
  const test = await Test.create({ ...req.body, authorId: req.user.id });
  res.status(201).json({ test });
});

export const updateTest = asyncHandler(async (req, res) => {
  const test = await Test.findById(req.params.id);
  if (!test) throw ApiError.notFound('Test not found');
  if (req.user.role !== 'admin' && String(test.authorId) !== req.user.id)
    throw ApiError.forbidden('Not your test');
  Object.assign(test, req.body);
  await test.save();
  res.json({ test });
});

export const publishTest = asyncHandler(async (req, res) => {
  const test = await Test.findById(req.params.id);
  if (!test) throw ApiError.notFound('Test not found');
  if (req.user.role !== 'admin' && String(test.authorId) !== req.user.id)
    throw ApiError.forbidden('Not your test');
  test.isPublished = req.body.isPublished ?? true;
  await test.save();
  res.json({ test });
});

/**
 * Generate an ad-hoc practice test from a topic's question pool. Available to
 * any authenticated user (used by the clickable topic cards).
 */
export const createPractice = asyncHandler(async (req, res) => {
  const { topicId, count = 8 } = req.body;
  const topic = await Topic.findById(topicId);
  if (!topic) throw ApiError.notFound('Topic not found');

  const sample = await Question.aggregate([
    { $match: { topicId: topic._id, isPublic: true } },
    { $sample: { size: Math.min(Number(count) || 8, 20) } },
    { $project: { _id: 1 } },
  ]);
  if (!sample.length) throw ApiError.badRequest('No questions in this topic yet');

  const test = await Test.create({
    title: topic.title,
    mode: 'static',
    questionIds: sample.map((q) => q._id),
    authorId: req.user.id,
    isPublished: true,
    allowHints: true,
    passingScore: 60,
  });
  res.status(201).json({ testId: test._id });
});

export const deleteTest = asyncHandler(async (req, res) => {
  const test = await Test.findById(req.params.id);
  if (!test) throw ApiError.notFound('Test not found');
  if (req.user.role !== 'admin' && String(test.authorId) !== req.user.id)
    throw ApiError.forbidden('Not your test');
  await test.deleteOne();
  res.json({ ok: true });
});
