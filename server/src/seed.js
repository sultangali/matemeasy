/**
 * Database seeder. Run with: npm --workspace server run seed
 *
 * Creates demo users (admin/teacher/student/parent), 10 topics, 40+ subtopics,
 * ~300 procedurally-varied questions across all 7 types, hint templates, and
 * sample hints. Idempotent-ish: wipes content collections first.
 */
import mongoose from 'mongoose';
import { connectDb, disconnectDb } from './config/db.js';
import { logger } from './config/logger.js';
import { User } from './models/User.js';
import { Topic } from './models/Topic.js';
import { Subtopic } from './models/Subtopic.js';
import { Question } from './models/Question.js';
import { Hint, HintTemplate } from './models/Hint.js';
import { Test } from './models/Test.js';
import { Attempt } from './models/Attempt.js';
import { Progress } from './models/Progress.js';
import { hashPassword } from './utils/password.js';
import { levelFromXp } from './services/gamificationService.js';

const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// 10 topics × 4 subtopics = 40 subtopics.
const TOPICS = [
  { slug: 'arithmetic', icon: 'Calculator', color: '#FF5C2E', grade: 7, title: { kk: 'Арифметика', ru: 'Арифметика', en: 'Arithmetic' },
    subs: ['fractions', 'percentages', 'ratios', 'integers'] },
  { slug: 'algebra', icon: 'Sigma', color: '#2E7D5B', grade: 8, title: { kk: 'Алгебра', ru: 'Алгебра', en: 'Algebra' },
    subs: ['linear_equations', 'quadratic_equations', 'inequalities', 'polynomials'] },
  { slug: 'geometry', icon: 'Triangle', color: '#D4A017', grade: 8, title: { kk: 'Геометрия', ru: 'Геометрия', en: 'Geometry' },
    subs: ['triangles', 'circles', 'area', 'angles'] },
  { slug: 'functions', icon: 'LineChart', color: '#3D7BFF', grade: 9, title: { kk: 'Функциялар', ru: 'Функции', en: 'Functions' },
    subs: ['linear_functions', 'quadratic_functions', 'graphs', 'domain'] },
  { slug: 'trigonometry', icon: 'Waves', color: '#9B4DFF', grade: 10, title: { kk: 'Тригонометрия', ru: 'Тригонометрия', en: 'Trigonometry' },
    subs: ['sin_cos', 'identities', 'equations_trig', 'unit_circle'] },
  { slug: 'probability', icon: 'Dices', color: '#FF4D8D', grade: 9, title: { kk: 'Ықтималдық', ru: 'Вероятность', en: 'Probability' },
    subs: ['basics_prob', 'combinatorics', 'statistics', 'distributions'] },
  { slug: 'sequences', icon: 'ListOrdered', color: '#1FB6B6', grade: 9, title: { kk: 'Тізбектер', ru: 'Последовательности', en: 'Sequences' },
    subs: ['arithmetic_seq', 'geometric_seq', 'series', 'limits_intro'] },
  { slug: 'powers', icon: 'Superscript', color: '#E8730C', grade: 8, title: { kk: 'Дәрежелер', ru: 'Степени', en: 'Powers' },
    subs: ['exponents', 'roots', 'scientific', 'logarithms'] },
  { slug: 'vectors', icon: 'MoveUpRight', color: '#5B6CFF', grade: 10, title: { kk: 'Векторлар', ru: 'Векторы', en: 'Vectors' },
    subs: ['vector_basics', 'dot_product', 'coordinates', 'vector_geometry'] },
  { slug: 'calculus', icon: 'Infinity', color: '#C13B3B', grade: 11, title: { kk: 'Анализ', ru: 'Анализ', en: 'Calculus' },
    subs: ['limits', 'derivatives', 'integrals', 'applications'] },
];

const SUB_TITLES = {
  fractions: { kk: 'Бөлшектер', ru: 'Дроби', en: 'Fractions' },
  percentages: { kk: 'Пайыздар', ru: 'Проценты', en: 'Percentages' },
  ratios: { kk: 'Қатынастар', ru: 'Отношения', en: 'Ratios' },
  integers: { kk: 'Бүтін сандар', ru: 'Целые числа', en: 'Integers' },
  linear_equations: { kk: 'Сызықтық теңдеулер', ru: 'Линейные уравнения', en: 'Linear equations' },
  quadratic_equations: { kk: 'Квадрат теңдеулер', ru: 'Квадратные уравнения', en: 'Quadratic equations' },
  inequalities: { kk: 'Теңсіздіктер', ru: 'Неравенства', en: 'Inequalities' },
  polynomials: { kk: 'Көпмүшелер', ru: 'Многочлены', en: 'Polynomials' },
};
const subTitle = (slug) => SUB_TITLES[slug] ?? { kk: slug, ru: slug, en: slug };

const DIFFS = ['easy', 'medium', 'hard'];

/* ---- Question generators by type ---- */

function genArithmetic(ids, diff) {
  const a = rnd(2, diff === 'hard' ? 99 : 20);
  const b = rnd(2, diff === 'hard' ? 99 : 20);
  const stem = `$${a} + ${b} = ?$`;
  const ans = a + b;
  const opts = shuffle([ans, ans + 1, ans - 2, ans + 3].map(String));
  return baseQ(ids, 'mcq', diff, { stem, options: opts }, opts.indexOf(String(ans)));
}

function genLinear(ids, diff) {
  const a = rnd(1, 9);
  const b = rnd(1, 20);
  const x = rnd(1, 12);
  const c = a * x + b;
  return baseQ(ids, 'input', diff, { stem: `$${a}x + ${b} = ${c}$. $x = ?$` }, String(x), {
    explanation: { ru: `x = (${c} − ${b}) / ${a} = ${x}`, kk: `x = (${c} − ${b}) / ${a} = ${x}`, en: '' },
    parametric: { enabled: true, template: { kk: `$${a}x + {b} = {c}$`, ru: `$${a}x + {b} = {c}$`, en: '' }, ranges: { b: [1, 20], c: [21, 120] }, answerExpr: '(c - b) / ' + a },
  });
}

function genQuadratic(ids, diff) {
  // (x - r1)(x - r2) = 0
  const r1 = rnd(-6, 6);
  const r2 = rnd(-6, 6);
  const bC = -(r1 + r2);
  const cC = r1 * r2;
  const stem = `$x^2 ${sign(bC)}x ${sign(cC, true)} = 0$. Меньший корень?`;
  return baseQ(ids, 'input', diff, { stem }, String(Math.min(r1, r2)), {
    solutionSteps: [
      { ru: `D = b² − 4ac = ${bC}² − 4·${cC}`, kk: `D = b² − 4ac`, en: '' },
      { ru: `Корни: ${r1} и ${r2}`, kk: `Түбірлер: ${r1}, ${r2}`, en: '' },
    ],
  });
}

function genFormula(ids, diff) {
  const a = rnd(1, 6);
  return baseQ(ids, 'formula', diff, { stem: `Разложи: $x^2 + ${2 * a}x + ${a * a}$` }, `(x+${a})^2`);
}

function genDnd(ids, diff) {
  const items = [
    { id: 's1', label: 'Найти дискриминант' },
    { id: 's2', label: 'Вычислить корни' },
    { id: 's3', label: 'Записать ответ' },
  ];
  return baseQ(ids, 'dnd', diff, { stem: 'Расставь шаги решения квадратного уравнения', items: shuffle([...items]) }, ['s1', 's2', 's3']);
}

function genMatch(ids, diff) {
  return baseQ(
    ids,
    'match',
    diff,
    {
      stem: 'Сопоставь функцию и её тип',
      left: [{ id: 'l1', label: '$y = 2x + 1$' }, { id: 'l2', label: '$y = x^2$' }],
      right: [{ id: 'r1', label: 'Линейная' }, { id: 'r2', label: 'Квадратичная' }],
    },
    [['l1', 'r1'], ['l2', 'r2']],
  );
}

function genGraph(ids, diff) {
  const parabola = Array.from({ length: 21 }, (_, i) => { const x = i / 2 - 5; return [x, 0.3 * x * x - 3]; });
  const line = Array.from({ length: 21 }, (_, i) => { const x = i / 2 - 5; return [x, x]; });
  const flat = Array.from({ length: 21 }, (_, i) => [i / 2 - 5, -2]);
  return baseQ(
    ids,
    'graph',
    diff,
    { stem: 'Выбери график функции $y = 0.3x^2 - 3$', graphs: shuffle([
      { id: 'g1', points: parabola, label: '$y=0.3x^2-3$' },
      { id: 'g2', points: line, label: '$y=x$' },
      { id: 'g3', points: flat, label: '$y=-2$' },
    ]) },
    'g1',
  );
}

function genMulti(ids, diff) {
  const opts = ['2', '4', '6', '7'];
  return baseQ(ids, 'multi', diff, { stem: 'Выбери чётные числа', options: opts }, [0, 1, 2]);
}

function sign(n, last) {
  if (n === 0) return last ? '+ 0' : '';
  return n > 0 ? `+ ${n}` : `- ${Math.abs(n)}`;
}
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function baseQ(ids, type, difficulty, content, correctAnswer, extra = {}) {
  return {
    topicId: ids.topicId,
    subtopicId: ids.subtopicId,
    authorId: ids.authorId,
    type,
    difficulty,
    content: { kk: content, ru: content, en: content },
    correctAnswer,
    isPublic: true,
    ...extra,
  };
}

const GENERATORS = [genArithmetic, genLinear, genQuadratic, genFormula, genDnd, genMatch, genGraph, genMulti];

async function seed() {
  await connectDb();
  logger.info('Seeding…');

  await Promise.all([
    Topic.deleteMany({}),
    Subtopic.deleteMany({}),
    Question.deleteMany({}),
    Hint.deleteMany({}),
    HintTemplate.deleteMany({}),
    Test.deleteMany({}),
    Attempt.deleteMany({}),
    Progress.deleteMany({}),
  ]);

  // Users
  const passwordHash = await hashPassword('Passw0rd!');
  const [admin, teacher, student, parent] = await Promise.all([
    User.findOneAndUpdate({ email: 'admin@matemeasy.kz' }, { email: 'admin@matemeasy.kz', passwordHash, role: 'admin', firstName: 'Әділ', lastName: 'Әкімші', emailVerified: true }, { upsert: true, new: true }),
    User.findOneAndUpdate({ email: 'teacher@matemeasy.kz' }, { email: 'teacher@matemeasy.kz', passwordHash, role: 'teacher', firstName: 'Гүлнар', lastName: 'Мұғалім', emailVerified: true }, { upsert: true, new: true }),
    User.findOneAndUpdate({ email: 'student@matemeasy.kz' }, { email: 'student@matemeasy.kz', passwordHash, role: 'student', firstName: 'Айбек', lastName: 'Оқушы', emailVerified: true }, { upsert: true, new: true }),
    User.findOneAndUpdate({ email: 'parent@matemeasy.kz' }, { email: 'parent@matemeasy.kz', passwordHash, role: 'parent', firstName: 'Асель', lastName: 'Ата-ана', emailVerified: true }, { upsert: true, new: true }),
  ]);
  await User.updateOne({ _id: parent._id }, { parentOf: [student._id] });

  // Topics + subtopics
  let order = 0;
  let questionCount = 0;
  const allQuestions = [];

  for (const t of TOPICS) {
    const topic = await Topic.create({ slug: t.slug, title: t.title, icon: t.icon, color: t.color, grade: t.grade, order: order++ });
    for (const subSlug of t.subs) {
      const sub = await Subtopic.create({
        topicId: topic._id,
        slug: subSlug,
        title: subTitle(subSlug),
        theory: { ru: `Теория по теме «${subTitle(subSlug).ru}». Здесь учитель размещает краткий конспект.`, kk: '', en: '' },
      });

      // Hint template for the subtopic (so hints work everywhere).
      await HintTemplate.create({
        subtopicId: sub._id,
        level1: { kk: 'Барлық коэффициенттерді анықта', ru: 'Определи все коэффициенты', en: 'Identify all coefficients' },
        level2: { kk: 'Формуланы қолдан: D = b² − 4ac', ru: 'Используй формулу: D = b² − 4ac', en: 'Use: D = b² − 4ac' },
        level3Mode: 'auto',
      });

      // ~8 questions per subtopic → 40 subs × 8 ≈ 320.
      for (let i = 0; i < 8; i++) {
        const gen = pick(GENERATORS);
        const diff = pick(DIFFS);
        allQuestions.push(gen({ topicId: topic._id, subtopicId: sub._id, authorId: teacher._id }, diff));
        questionCount++;
      }
    }
  }

  const created = await Question.insertMany(allQuestions);

  // Add a couple of authored hints to the first few questions.
  for (const q of created.slice(0, 20)) {
    await Hint.create({ questionId: q._id, level: 1, content: { kk: 'Шартты мұқият оқы', ru: 'Внимательно прочти условие', en: 'Read carefully' } });
  }

  // ---- Demo class: students with realistic activity so the teacher's
  //      Classes / Analytics pages and the leaderboard are populated. ----
  const STUDENT_NAMES = [
    ['Аружан', 'Серік'],
    ['Дамир', 'Қанат'],
    ['Мадина', 'Ержан'],
    ['Нұрсұлтан', 'Асқар'],
    ['Әсем', 'Бекжан'],
    ['Тимур', 'Олжас'],
    ['Жанель', 'Мұрат'],
    ['Ерлан', 'Дәурен'],
  ];

  // The pre-existing demo student (Айбек) joins the class too.
  const demoStudents = [student];
  for (let i = 0; i < STUDENT_NAMES.length; i++) {
    const [firstName, lastName] = STUDENT_NAMES[i];
    const email = `student${i + 1}@matemeasy.kz`;
    const u = await User.findOneAndUpdate(
      { email },
      { email, passwordHash, role: 'student', firstName, lastName, emailVerified: true },
      { upsert: true, new: true },
    );
    demoStudents.push(u);
  }

  // A published static test built from the first 10 questions.
  const demoTest = await Test.create({
    title: { kk: 'Демо тест', ru: 'Демо тест', en: 'Demo test' },
    mode: 'static',
    questionIds: created.slice(0, 10).map((q) => q._id),
    passingScore: 60,
    language: 'kk',
    authorId: teacher._id,
    isPublished: true,
  });

  const allSubs = await Subtopic.find({}).select('_id topicId').lean();

  const demoAttempts = [];
  const demoProgress = [];
  for (const s of demoStudents) {
    const nAttempts = rnd(3, 7);
    let xp = 0;
    for (let k = 0; k < nAttempts; k++) {
      const score = rnd(35, 98);
      const total = 10;
      const correctCount = Math.round((score / 100) * total);
      const xpEarned = correctCount * 10;
      xp += xpEarned;
      const when = new Date(Date.now() - rnd(0, 25) * 86400000);
      demoAttempts.push({
        testId: demoTest._id,
        userId: s._id,
        status: 'graded',
        mode: 'static',
        language: 'kk',
        score,
        correctCount,
        totalQuestions: total,
        passed: score >= 60,
        startedAt: when,
        submittedAt: when,
        xpEarned,
      });
    }

    // XP / level / streak from the activity above.
    s.xp = xp;
    s.level = levelFromXp(xp);
    s.streak = { current: rnd(1, 9), longest: rnd(9, 20), lastActive: new Date() };
    await s.save();

    // A few subtopic progress rows for the radar / recommendations.
    for (const sub of shuffle([...allSubs]).slice(0, 5)) {
      const mastery = rnd(20, 95);
      demoProgress.push({
        userId: s._id,
        topicId: sub.topicId,
        subtopicId: sub._id,
        attempts: rnd(2, 8),
        correct: rnd(1, 6),
        totalAnswered: rnd(4, 10),
        avgScore: mastery,
        masteryPct: mastery,
        lastActive: new Date(),
      });
    }
  }
  await Attempt.insertMany(demoAttempts);
  await Progress.insertMany(demoProgress);

  logger.info(
    `👩‍🎓 Demo class: ${demoStudents.length} students, ${demoAttempts.length} graded attempts.`,
  );

  logger.info(
    `✅ Seeded: ${TOPICS.length} topics, ${TOPICS.length * 4} subtopics, ${questionCount} questions, 4 users.`,
  );
  logger.info('Login: admin@/teacher@/student@/parent@matemeasy.kz — password: Passw0rd!');

  await disconnectDb();
  process.exit(0);
}

seed().catch((err) => {
  logger.error({ err }, 'Seed failed');
  process.exit(1);
});
