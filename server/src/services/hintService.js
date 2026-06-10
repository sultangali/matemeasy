import { Hint, HintTemplate, HINT_COST } from '../models/Hint.js';
import { Question } from '../models/Question.js';
import { Attempt } from '../models/Attempt.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

/** Which hint levels are available for a question (own hints ∪ template). */
export async function availableLevels(question) {
  const own = await Hint.find({ questionId: question._id }).distinct('level');
  const template = await HintTemplate.findOne({ subtopicId: question.subtopicId });
  const levels = new Set(own);
  if (template) {
    if (hasText(template.level1)) levels.add(1);
    if (hasText(template.level2)) levels.add(2);
    levels.add(3); // auto can always synthesize a worked example or text
  }
  return [...levels].sort();
}

function hasText(loc) {
  return loc && (loc.kk || loc.ru || loc.en);
}

/**
 * Resolve the content for a (question, level), preferring authored hints and
 * falling back to the subtopic template. Level 3 "auto" finds a worked
 * similar example.
 */
async function resolveHintContent(question, level) {
  const authored = await Hint.findOne({ questionId: question._id, level }).sort({ order: 1 });
  if (authored && hasText(authored.content)) {
    return { type: authored.type, content: authored.content, cost: authored.cost };
  }

  const template = await HintTemplate.findOne({ subtopicId: question.subtopicId });
  const cost = HINT_COST[level];

  if (level === 1 && template && hasText(template.level1))
    return { type: 'text', content: template.level1, cost };
  if (level === 2 && template && hasText(template.level2))
    return { type: 'formula', content: template.level2, cost };

  if (level === 3) {
    if (template && template.level3Mode === 'text' && hasText(template.level3))
      return { type: 'text', content: template.level3, cost };
    // auto: find a similar worked example.
    const example = await findSimilarWorkedExample(question);
    if (example) {
      return {
        type: 'example',
        content: buildExampleContent(example),
        cost,
        exampleId: example._id,
      };
    }
  }

  throw ApiError.notFound('No hint available at this level');
}

/**
 * Find a question with the same subtopic + difficulty, different numbers, that
 * has a worked step-by-step solution. Sorted by IRT proximity to the current.
 */
export async function findSimilarWorkedExample(question) {
  const candidates = await Question.find({
    _id: { $ne: question._id },
    subtopicId: question.subtopicId,
    difficulty: question.difficulty,
    'solutionSteps.0': { $exists: true },
  }).limit(20);

  if (!candidates.length) return null;
  const target = question.stats?.irtDifficulty ?? 0;
  candidates.sort(
    (a, b) =>
      Math.abs((a.stats?.irtDifficulty ?? 0) - target) -
      Math.abs((b.stats?.irtDifficulty ?? 0) - target),
  );
  return candidates[0];
}

function buildExampleContent(example) {
  // Concatenate the worked steps per locale into a single block.
  const join = (l) =>
    [example.content?.[l]?.stem, ...(example.solutionSteps ?? []).map((s) => s[l])]
      .filter(Boolean)
      .join('\n');
  return { kk: join('kk'), ru: join('ru'), en: join('en') };
}

/**
 * Reveal a hint during an attempt: enforce the 3-per-test limit, deduct XP,
 * and log usage on the answer. Returns the hint content.
 */
export async function revealHint({ attemptId, userId, questionId, level }) {
  const attempt = await Attempt.findOne({ _id: attemptId, userId });
  if (!attempt) throw ApiError.notFound('Attempt not found');
  if (attempt.status !== 'in_progress') throw ApiError.badRequest('Attempt is not active');
  if (attempt.hintsRemaining <= 0) throw ApiError.badRequest('No hints remaining for this test');

  const question = await Question.findById(questionId);
  if (!question) throw ApiError.notFound('Question not found');

  const { type, content, cost, exampleId } = await resolveHintContent(question, level);

  // Find or create this question's answer record to log the hint.
  let answer = attempt.answers.find((a) => String(a.questionId) === String(questionId));
  if (!answer) {
    attempt.answers.push({ questionId, response: null, hintsUsed: [] });
    answer = attempt.answers[attempt.answers.length - 1];
  }
  // Don't double-charge for re-opening the same level.
  const already = answer.hintsUsed.some((h) => h.level === level);
  if (!already) {
    answer.hintsUsed.push({ level, cost, hintId: exampleId ?? null });
    attempt.hintsRemaining -= 1;
    await attempt.save();
    // Deduct XP immediately.
    await User.updateOne({ _id: userId }, { $inc: { xp: -cost } });
  }

  return { level, type, content, cost, hintsRemaining: attempt.hintsRemaining };
}
