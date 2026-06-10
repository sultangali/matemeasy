/**
 * Item Response Theory — 1PL (Rasch) model.
 *
 *   P(correct | theta, b) = 1 / (1 + e^-(theta - b))
 *
 * theta = student ability, b = item difficulty (irtDifficulty).
 * We re-estimate theta after each answer via a few Newton-Raphson steps
 * (MLE), and pick the next item whose P(correct) is closest to the target
 * (~0.65 — the "zone of proximal development").
 */

const TARGET_P = 0.65;

export function probability(theta, b) {
  return 1 / (1 + Math.exp(-(theta - b)));
}

/**
 * Update the ability estimate given a new (difficulty, correct) observation.
 * Uses the full answer history for stability. Returns the new theta.
 */
export function estimateTheta(attempt, newDifficulty, isCorrect) {
  // Build the response vector from prior answers + the new one.
  const items = attempt.answers
    .filter((a) => a.isCorrect != null || a.irtDifficulty != null)
    .map((a) => ({ b: a.irtDifficulty ?? 0, x: a.isCorrect ? 1 : 0 }));
  items.push({ b: newDifficulty, x: isCorrect ? 1 : 0 });

  let theta = attempt.theta ?? 0;
  for (let iter = 0; iter < 20; iter++) {
    let g = 0; // first derivative of log-likelihood
    let h = 0; // second derivative
    for (const { b, x } of items) {
      const p = probability(theta, b);
      g += x - p;
      h -= p * (1 - p);
    }
    if (Math.abs(h) < 1e-9) break;
    const step = g / h;
    theta -= step;
    if (Math.abs(step) < 1e-4) break;
  }
  // Clamp to a sane range.
  return Math.max(-4, Math.min(4, theta));
}

/** Standard error of the theta estimate over the answered items. */
export function standardError(answers) {
  let info = 0;
  for (const a of answers) {
    const p = probability(a.theta ?? 0, a.irtDifficulty ?? 0);
    info += p * (1 - p);
  }
  return info > 0 ? 1 / Math.sqrt(info) : Infinity;
}

/** Pick the question from `pool` whose success probability is nearest the target. */
export function selectAdaptiveQuestion(pool, theta) {
  let best = null;
  let bestDist = Infinity;
  for (const q of pool) {
    const p = probability(theta, q.stats?.irtDifficulty ?? 0);
    const dist = Math.abs(p - TARGET_P);
    if (dist < bestDist) {
      bestDist = dist;
      best = q;
    }
  }
  return best;
}

/** Map a theta estimate to a 0-100 mastery percentage for display. */
export function thetaToMastery(theta) {
  return Math.round(probability(theta, 0) * 100);
}
