import { Attempt } from '../models/Attempt.js';
import { Progress } from '../models/Progress.js';
import { Question } from '../models/Question.js';
import { Topic } from '../models/Topic.js';
import { Subtopic } from '../models/Subtopic.js';
import { User } from '../models/User.js';

/** ISO week key like "2026-W23". */
function isoWeek(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

export async function studentStats(userId) {
  const attempts = await Attempt.find({ userId, status: 'graded' }).sort({ submittedAt: 1 });

  // Weekly average score.
  const weekMap = new Map();
  for (const a of attempts) {
    const wk = isoWeek(a.submittedAt ?? a.createdAt);
    if (!weekMap.has(wk)) weekMap.set(wk, []);
    weekMap.get(wk).push(a.score);
  }
  const weekly = [...weekMap.entries()].map(([week, scores]) => ({
    week,
    avg: Math.round(scores.reduce((s, v) => s + v, 0) / scores.length),
    count: scores.length,
  }));

  // Activity heatmap (last 119 days): attempts per day.
  const heat = new Map();
  for (const a of attempts) {
    const day = (a.submittedAt ?? a.createdAt).toISOString().slice(0, 10);
    heat.set(day, (heat.get(day) ?? 0) + 1);
  }
  const heatmap = [...heat.entries()].map(([date, count]) => ({ date, count }));

  // Radar by topic from Progress.
  const progress = await Progress.find({ userId }).populate('topicId', 'title');
  const topicAgg = new Map();
  for (const p of progress) {
    const key = String(p.topicId?._id);
    if (!topicAgg.has(key)) topicAgg.set(key, { title: p.topicId?.title, vals: [] });
    topicAgg.get(key).vals.push(p.masteryPct);
  }
  const radar = [...topicAgg.values()].map((t) => ({
    topic: t.title,
    mastery: Math.round(t.vals.reduce((s, v) => s + v, 0) / t.vals.length),
  }));

  // Growth: this week vs last week.
  const weeks = weekly.map((w) => w.avg);
  const growth = weeks.length >= 2 ? weeks.at(-1) - weeks.at(-2) : 0;

  // Recommendation: weakest subtopic.
  const weakest = progress.sort((a, b) => a.masteryPct - b.masteryPct)[0];
  let recommendation = null;
  if (weakest) {
    const sub = await Subtopic.findById(weakest.subtopicId);
    recommendation = { subtopic: sub?.title, masteryPct: weakest.masteryPct };
  }

  return {
    totals: {
      attempts: attempts.length,
      avgScore: attempts.length
        ? Math.round(attempts.reduce((s, a) => s + a.score, 0) / attempts.length)
        : 0,
    },
    weekly,
    heatmap,
    radar,
    growth,
    recommendation,
  };
}

/** Full roster of students with averages — for the teacher Classes page. */
export async function classRoster({ classId } = {}) {
  const filter = { role: 'student' };
  if (classId) filter.classId = classId;
  const students = await User.find(filter)
    .sort({ xp: -1 })
    .select('firstName lastName xp level streak elo classId');
  const ids = students.map((s) => s._id);
  const attempts = await Attempt.find({ userId: { $in: ids }, status: 'graded' }).select('userId score');

  const byUser = new Map();
  for (const a of attempts) {
    const k = String(a.userId);
    if (!byUser.has(k)) byUser.set(k, []);
    byUser.get(k).push(a.score);
  }

  return students.map((s) => {
    const scores = byUser.get(String(s._id)) ?? [];
    const avg = scores.length ? Math.round(scores.reduce((x, v) => x + v, 0) / scores.length) : null;
    return {
      id: s._id,
      name: `${s.firstName} ${s.lastName}`,
      xp: s.xp,
      level: s.level,
      streak: s.streak?.current ?? 0,
      attempts: scores.length,
      avg,
    };
  });
}

export async function teacherAnalytics(teacherId, { classId } = {}) {
  // Students in scope.
  const studentFilter = { role: 'student' };
  if (classId) studentFilter.classId = classId;
  const students = await User.find(studentFilter).select('firstName lastName xp');
  const studentIds = students.map((s) => s._id);

  const attempts = await Attempt.find({ userId: { $in: studentIds }, status: 'graded' });
  const progress = await Progress.find({ userId: { $in: studentIds } }).populate('topicId', 'title');

  // Class average by topic.
  const topicAgg = new Map();
  for (const p of progress) {
    const key = String(p.topicId?._id);
    if (!topicAgg.has(key)) topicAgg.set(key, { title: p.topicId?.title, vals: [] });
    topicAgg.get(key).vals.push(p.avgScore);
  }
  const byTopic = [...topicAgg.values()].map((t) => ({
    topic: t.title,
    avg: Math.round(t.vals.reduce((s, v) => s + v, 0) / t.vals.length),
  }));

  // Per-student averages.
  const perStudent = students.map((s) => {
    const sAtt = attempts.filter((a) => String(a.userId) === String(s._id));
    const avg = sAtt.length ? Math.round(sAtt.reduce((x, a) => x + a.score, 0) / sAtt.length) : null;
    return { id: s._id, name: `${s.firstName} ${s.lastName}`, avg, attempts: sAtt.length, xp: s.xp };
  });
  const rated = perStudent.filter((p) => p.avg != null);
  const laggards = rated.filter((p) => p.avg < 50).sort((a, b) => a.avg - b.avg);
  const top = [...rated].sort((a, b) => b.avg - a.avg).slice(0, 10);

  // Question error heatmap (teacher's own questions, hardest first).
  const questions = await Question.find({ authorId: teacherId, 'stats.attempts': { $gt: 0 } });
  const hardest = questions
    .map((q) => ({
      id: q._id,
      stem: q.content?.kk?.stem ?? q.content?.ru?.stem ?? '',
      errorRate: Math.round((1 - q.stats.correct / q.stats.attempts) * 100),
      attempts: q.stats.attempts,
    }))
    .sort((a, b) => b.errorRate - a.errorRate)
    .slice(0, 15);

  return {
    studentCount: students.length,
    classAvg: rated.length ? Math.round(rated.reduce((s, p) => s + p.avg, 0) / rated.length) : 0,
    byTopic,
    laggards,
    top,
    hardestQuestions: hardest,
  };
}
