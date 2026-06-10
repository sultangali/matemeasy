import { create, all } from 'mathjs';

const math = create(all, {});

/** Normalize a numeric/string answer for tolerant comparison. */
function normalizeNumber(v) {
  if (v == null) return null;
  const s = String(v).trim().replace(',', '.');
  // Support simple fractions like "1/2".
  if (/^-?\d+\/\d+$/.test(s)) {
    const [a, b] = s.split('/').map(Number);
    return b === 0 ? null : a / b;
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** Are two formula strings mathematically equivalent? Uses mathjs simplify. */
function formulaEquivalent(a, b) {
  try {
    const diff = math.simplify(`(${a}) - (${b})`).toString();
    if (diff === '0') return true;
    // Numeric probe at several points as a fallback for non-trivial expressions.
    const node = math.parse(`(${a}) - (${b})`);
    const compiled = node.compile();
    const vars = node.filter((n) => n.isSymbolNode).map((n) => n.name);
    const uniq = [...new Set(vars)];
    const probes = [1.3, -2.7, 0.5, 3.1];
    return probes.every((p) => {
      const scope = Object.fromEntries(uniq.map((v, i) => [v, p + i * 0.7]));
      const val = compiled.evaluate(scope);
      return Math.abs(val) < 1e-6;
    });
  } catch {
    return String(a).trim() === String(b).trim();
  }
}

function arrayEqual(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  return a.every((v, i) => String(v) === String(b[i]));
}

function setEqual(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  const sa = [...a].map(String).sort();
  const sb = [...b].map(String).sort();
  return sa.every((v, i) => v === sb[i]);
}

/**
 * Grade a single answer. Returns { isCorrect, score } where score is 0..1.
 * `question` is the full Question doc; `response` is the student's answer.
 */
export function gradeAnswer(question, response) {
  const { type, correctAnswer, tolerance = 0 } = question;
  if (response == null) return { isCorrect: false, score: 0 };

  switch (type) {
    case 'mcq':
    case 'graph':
      return bool(String(response) === String(correctAnswer));

    case 'multi': {
      const ok = setEqual(response, correctAnswer);
      return bool(ok);
    }

    case 'input': {
      const exp = normalizeNumber(correctAnswer);
      const got = normalizeNumber(response);
      if (exp == null || got == null) return bool(String(response).trim() === String(correctAnswer).trim());
      return bool(Math.abs(exp - got) <= (tolerance || 1e-9));
    }

    case 'formula':
      return bool(formulaEquivalent(response, correctAnswer));

    case 'dnd':
      // Ordered sequence must match exactly.
      return bool(arrayEqual(response, correctAnswer));

    case 'match': {
      // correctAnswer: array of [leftId, rightId]; partial credit per pair.
      if (!Array.isArray(correctAnswer)) return bool(false);
      const map = new Map(correctAnswer.map(([l, r]) => [String(l), String(r)]));
      const resp = Array.isArray(response) ? response : [];
      let hit = 0;
      for (const [l, r] of resp) if (map.get(String(l)) === String(r)) hit++;
      const score = correctAnswer.length ? hit / correctAnswer.length : 0;
      return { isCorrect: score === 1, score };
    }

    default:
      return bool(false);
  }
}

function bool(ok) {
  return { isCorrect: ok, score: ok ? 1 : 0 };
}

/** Grade a full set of answers against their questions (Map keyed by questionId). */
export function gradeAttempt(answers, questionMap) {
  let correctCount = 0;
  const graded = answers.map((a) => {
    const q = questionMap.get(String(a.questionId));
    if (!q) return { ...a.toObject?.() ?? a, isCorrect: false, score: 0 };
    const { isCorrect, score } = gradeAnswer(q, a.response);
    if (isCorrect) correctCount++;
    return { questionId: a.questionId, response: a.response, timeMs: a.timeMs, hintsUsed: a.hintsUsed, isCorrect, score };
  });
  const total = graded.length;
  const score = total ? Math.round((graded.reduce((s, g) => s + g.score, 0) / total) * 100) : 0;
  return { graded, correctCount, total, score };
}
