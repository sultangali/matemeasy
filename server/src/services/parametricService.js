import { create, all } from 'mathjs';

const math = create(all, {});

/** Pick an integer in [min,max] using a provided RNG (default Math.random). */
function randInt(min, max, rng = Math.random) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

/**
 * Generate a concrete instance of a parametric question.
 * Substitutes {a},{b},… in each localized template and computes the correct
 * answer from `answerExpr`. Returns { params, content, correctAnswer }.
 *
 * `rng` is injectable for deterministic tests.
 */
export function generateInstance(question, rng = Math.random) {
  const ranges = question.parametric?.ranges ?? {};
  const params = {};
  for (const [key, [min, max]] of Object.entries(ranges)) {
    params[key] = randInt(min, max, rng);
  }

  const substitute = (text = '') =>
    text.replace(/\{(\w+)\}/g, (_, k) => (k in params ? params[k] : `{${k}}`));

  const tpl = question.parametric?.template ?? {};
  const content = {
    kk: { ...question.content?.kk, stem: substitute(tpl.kk || question.content?.kk?.stem) },
    ru: { ...question.content?.ru, stem: substitute(tpl.ru || question.content?.ru?.stem) },
    en: { ...question.content?.en, stem: substitute(tpl.en || question.content?.en?.stem) },
  };

  let correctAnswer = question.correctAnswer;
  if (question.parametric?.answerExpr) {
    try {
      correctAnswer = math.evaluate(question.parametric.answerExpr, params);
    } catch {
      correctAnswer = question.correctAnswer;
    }
  }

  return { params, content, correctAnswer };
}
