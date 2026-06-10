import { asyncHandler, ApiError } from '../utils/ApiError.js';
import { Topic } from '../models/Topic.js';
import { Subtopic } from '../models/Subtopic.js';
import { Question } from '../models/Question.js';

/* ---------- Topics ---------- */

export const listTopics = asyncHandler(async (req, res) => {
  const filter = req.user?.role === 'admin' || req.user?.role === 'teacher' ? {} : { isPublic: true };
  const topics = await Topic.find(filter).sort({ order: 1, createdAt: 1 });
  res.json({ topics });
});

export const getTopic = asyncHandler(async (req, res) => {
  const topic = await Topic.findById(req.params.id);
  if (!topic) throw ApiError.notFound('Topic not found');
  const subtopics = await Subtopic.find({ topicId: topic._id }).sort({ order: 1 });
  res.json({ topic, subtopics });
});

export const createTopic = asyncHandler(async (req, res) => {
  const topic = await Topic.create(req.body);
  res.status(201).json({ topic });
});

export const updateTopic = asyncHandler(async (req, res) => {
  const topic = await Topic.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!topic) throw ApiError.notFound('Topic not found');
  res.json({ topic });
});

export const deleteTopic = asyncHandler(async (req, res) => {
  const topic = await Topic.findByIdAndDelete(req.params.id);
  if (!topic) throw ApiError.notFound('Topic not found');
  await Subtopic.deleteMany({ topicId: topic._id });
  res.json({ ok: true });
});

/* ---------- Subtopics ---------- */

export const listSubtopics = asyncHandler(async (req, res) => {
  const filter = req.query.topicId ? { topicId: req.query.topicId } : {};
  const subtopics = await Subtopic.find(filter).sort({ order: 1 });
  res.json({ subtopics });
});

export const createSubtopic = asyncHandler(async (req, res) => {
  const subtopic = await Subtopic.create(req.body);
  res.status(201).json({ subtopic });
});

export const updateSubtopic = asyncHandler(async (req, res) => {
  const subtopic = await Subtopic.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!subtopic) throw ApiError.notFound('Subtopic not found');
  res.json({ subtopic });
});

export const deleteSubtopic = asyncHandler(async (req, res) => {
  const subtopic = await Subtopic.findByIdAndDelete(req.params.id);
  if (!subtopic) throw ApiError.notFound('Subtopic not found');
  res.json({ ok: true });
});

/* ---------- Questions ---------- */

export const listQuestions = asyncHandler(async (req, res) => {
  const { topicId, subtopicId, difficulty, type, search, page, limit } = req.query;
  const filter = {};
  if (topicId) filter.topicId = topicId;
  if (subtopicId) filter.subtopicId = subtopicId;
  if (difficulty) filter.difficulty = difficulty;
  if (type) filter.type = type;
  if (search) {
    filter.$or = ['kk', 'ru', 'en'].map((l) => ({
      [`content.${l}.stem`]: { $regex: search, $options: 'i' },
    }));
  }
  // Teachers see their own + public; admins see everything.
  if (req.user.role !== 'admin') {
    filter.$and = [{ $or: [{ authorId: req.user.id }, { isPublic: true }] }];
  }

  const [items, total] = await Promise.all([
    Question.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Question.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.ceil(total / limit) });
});

export const getQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findById(req.params.id).populate('hints');
  if (!question) throw ApiError.notFound('Question not found');
  res.json({ question });
});

export const createQuestion = asyncHandler(async (req, res) => {
  const question = await Question.create({ ...req.body, authorId: req.user.id });
  res.status(201).json({ question });
});

export const updateQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findById(req.params.id);
  if (!question) throw ApiError.notFound('Question not found');
  if (req.user.role !== 'admin' && String(question.authorId) !== req.user.id) {
    throw ApiError.forbidden('Not your question');
  }
  Object.assign(question, req.body);
  await question.save();
  res.json({ question });
});

export const deleteQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findById(req.params.id);
  if (!question) throw ApiError.notFound('Question not found');
  if (req.user.role !== 'admin' && String(question.authorId) !== req.user.id) {
    throw ApiError.forbidden('Not your question');
  }
  await question.deleteOne();
  res.json({ ok: true });
});

/** Bulk import questions from a JSON array (Phase 3). */
export const importQuestions = asyncHandler(async (req, res) => {
  const arr = Array.isArray(req.body) ? req.body : req.body.questions;
  if (!Array.isArray(arr)) throw ApiError.badRequest('Expected an array of questions');
  const docs = arr.map((q) => ({ ...q, authorId: req.user.id }));
  const created = await Question.insertMany(docs, { ordered: false });
  res.status(201).json({ created: created.length });
});
