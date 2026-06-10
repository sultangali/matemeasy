/**
 * Achievement catalog (~25). Each entry has a `condition(ctx)` predicate
 * evaluated after a graded attempt. ctx fields are assembled in
 * achievementsService.buildContext().
 *
 * rarity drives the unlock animation on the client (common|rare|epic).
 */
export const ACHIEVEMENTS = [
  { code: 'first_step', icon: 'Footprints', rarity: 'common',
    title: { kk: 'Алғашқы қадам', ru: 'Первый шаг', en: 'First step' },
    desc: { kk: 'Алғашқы тестті өту', ru: 'Пройти первый тест', en: 'Complete your first test' },
    condition: (c) => c.gradedAttempts >= 1 },

  { code: 'flawless', icon: 'Target', rarity: 'rare',
    title: { kk: 'Қатесіз', ru: 'Безошибочный', en: 'Flawless' },
    desc: { kk: '10 дұрыс жауап қатарынан', ru: '10 правильных подряд', en: '10 correct in a row' },
    condition: (c) => c.maxStreakInAttempt >= 10 },

  { code: 'perfect_score', icon: 'Star', rarity: 'rare',
    title: { kk: 'Мінсіз', ru: 'Идеально', en: 'Perfect' },
    desc: { kk: '100% нәтиже', ru: '100% результат', en: '100% on a test' },
    condition: (c) => c.attempt.score === 100 },

  { code: 'marathon_7', icon: 'Flame', rarity: 'rare',
    title: { kk: 'Марафоншы', ru: 'Марафонец', en: 'Marathoner' },
    desc: { kk: '7 күн қатарынан', ru: 'Streak 7 дней', en: '7-day streak' },
    condition: (c) => c.user.streak.current >= 7 },

  { code: 'marathon_30', icon: 'Flame', rarity: 'epic',
    title: { kk: '30 күн', ru: '30 дней', en: '30 days' },
    desc: { kk: '30 күндік стрик', ru: 'Streak 30 дней', en: '30-day streak' },
    condition: (c) => c.user.streak.current >= 30 },

  { code: 'independent', icon: 'Brain', rarity: 'common',
    title: { kk: 'Дербес', ru: 'Самостоятельный', en: 'Independent' },
    desc: { kk: 'Көмексіз өту', ru: 'Пройти тест без подсказок', en: 'Pass without hints' },
    condition: (c) => c.attempt.passed && c.hintsUsedInAttempt === 0 },

  { code: 'erudite', icon: 'Library', rarity: 'epic',
    title: { kk: 'Эрудит', ru: 'Эрудит', en: 'Erudite' },
    desc: { kk: 'Барлық тақырыпты ашу', ru: 'Все темы открыты', en: 'All topics opened' },
    condition: (c) => c.topicCount > 0 && c.openedTopics >= c.topicCount },

  { code: 'subtopic_100', icon: 'Crown', rarity: 'epic',
    title: { kk: 'Жеңімпаз', ru: 'Покоритель', en: 'Conqueror' },
    desc: { kk: 'Бір тақырыпта 100 дұрыс', ru: '100 верных по одной подтеме', en: '100 correct in one subtopic' },
    condition: (c) => c.maxSubtopicCorrect >= 100 },

  { code: 'xp_1000', icon: 'Zap', rarity: 'rare',
    title: { kk: '1000 XP', ru: '1000 XP', en: '1000 XP' },
    desc: { kk: '1000 XP жинау', ru: 'Накопить 1000 XP', en: 'Earn 1000 XP' },
    condition: (c) => c.user.xp >= 1000 },

  { code: 'xp_5000', icon: 'Zap', rarity: 'epic',
    title: { kk: '5000 XP', ru: '5000 XP', en: '5000 XP' },
    desc: { kk: '5000 XP жинау', ru: 'Накопить 5000 XP', en: 'Earn 5000 XP' },
    condition: (c) => c.user.xp >= 5000 },

  { code: 'level_5', icon: 'TrendingUp', rarity: 'common',
    title: { kk: 'Орта деңгей', ru: 'Средний уровень', en: 'Intermediate' },
    desc: { kk: '5-деңгейге жету', ru: 'Достичь 5 уровня', en: 'Reach level 5' },
    condition: (c) => c.user.level >= 5 },

  { code: 'level_10', icon: 'Award', rarity: 'rare',
    title: { kk: 'Жоғары деңгей', ru: 'Высокий уровень', en: 'Advanced' },
    desc: { kk: '10-деңгейге жету', ru: 'Достичь 10 уровня', en: 'Reach level 10' },
    condition: (c) => c.user.level >= 10 },

  { code: 'tests_10', icon: 'ListChecks', rarity: 'common',
    title: { kk: '10 тест', ru: '10 тестов', en: '10 tests' },
    desc: { kk: '10 тест өту', ru: 'Пройти 10 тестов', en: 'Complete 10 tests' },
    condition: (c) => c.gradedAttempts >= 10 },

  { code: 'tests_50', icon: 'ListChecks', rarity: 'rare',
    title: { kk: '50 тест', ru: '50 тестов', en: '50 tests' },
    desc: { kk: '50 тест өту', ru: 'Пройти 50 тестов', en: 'Complete 50 tests' },
    condition: (c) => c.gradedAttempts >= 50 },

  { code: 'perfect_3', icon: 'Sparkles', rarity: 'rare',
    title: { kk: 'Үш мінсіз', ru: 'Три идеала', en: 'Triple perfect' },
    desc: { kk: '3 рет 100%', ru: '3 теста на 100%', en: '3 perfect tests' },
    condition: (c) => c.perfectCount >= 3 },

  { code: 'comeback', icon: 'Repeat', rarity: 'common',
    title: { kk: 'Қайта оралу', ru: 'Возвращение', en: 'Comeback' },
    desc: { kk: 'Ертеңгі стрикты жалғастыру', ru: 'Продолжить стрик', en: 'Continue a streak' },
    condition: (c) => c.user.streak.current >= 2 },

  { code: 'fighter_1', icon: 'Swords', rarity: 'common',
    title: { kk: 'Жауынгер', ru: 'Боец', en: 'Fighter' },
    desc: { kk: 'Алғашқы Math Battle жеңісі', ru: 'Первая победа в Math Battle', en: 'First Math Battle win' },
    condition: (c) => c.battlesWon >= 1 },

  { code: 'fighter_10', icon: 'Swords', rarity: 'epic',
    title: { kk: 'Чемпион', ru: 'Чемпион', en: 'Champion' },
    desc: { kk: '10 Math Battle жеңісі', ru: 'Выиграть 10 Math Battle', en: 'Win 10 Math Battles' },
    condition: (c) => c.battlesWon >= 10 },

  { code: 'daily_5', icon: 'CalendarCheck', rarity: 'common',
    title: { kk: 'Күнделікті', ru: 'Ежедневный', en: 'Daily' },
    desc: { kk: '5 күндік челлендж', ru: '5 ежедневных челленджей', en: '5 daily challenges' },
    condition: (c) => c.dailyCompleted >= 5 },

  { code: 'speed', icon: 'Timer', rarity: 'rare',
    title: { kk: 'Жылдам', ru: 'Скоростной', en: 'Speedster' },
    desc: { kk: 'Тестті жылдам өту', ru: 'Быстро пройти тест', en: 'Finish a test fast' },
    condition: (c) => c.attempt.passed && c.avgAnswerMs > 0 && c.avgAnswerMs < 15000 },

  { code: 'topic_master', icon: 'GraduationCap', rarity: 'epic',
    title: { kk: 'Тақырып шебері', ru: 'Мастер темы', en: 'Topic master' },
    desc: { kk: 'Тақырыпта 90%+ меңгеру', ru: '90%+ мастерства по теме', en: '90%+ mastery in a topic' },
    condition: (c) => c.maxMastery >= 90 },

  { code: 'night_owl', icon: 'Moon', rarity: 'common',
    title: { kk: 'Түнгі үкі', ru: 'Ночная сова', en: 'Night owl' },
    desc: { kk: 'Түнде шешу', ru: 'Решать ночью', en: 'Study at night' },
    condition: (c) => c.hour >= 0 && c.hour < 5 },

  { code: 'early_bird', icon: 'Sunrise', rarity: 'common',
    title: { kk: 'Ерте тұрған', ru: 'Ранняя пташка', en: 'Early bird' },
    desc: { kk: 'Таңертең шешу', ru: 'Решать рано утром', en: 'Study early' },
    condition: (c) => c.hour >= 5 && c.hour < 8 },

  { code: 'pi_finder', icon: 'Pi', rarity: 'rare',
    title: { kk: 'π іздеуші', ru: 'Искатель π', en: 'Pi finder' },
    desc: { kk: 'Жасырын π табу', ru: 'Найти пасхалку π', en: 'Find the π easter egg' },
    condition: () => false }, // unlocked via the easter-egg endpoint

  { code: 'hint_free_10', icon: 'ShieldCheck', rarity: 'epic',
    title: { kk: 'Таза ойын', ru: 'Чистая игра', en: 'Clean play' },
    desc: { kk: '10 тест көмексіз', ru: '10 тестов без подсказок', en: '10 hint-free tests' },
    condition: (c) => c.hintFreeAttempts >= 10 },

  { code: 'persistent', icon: 'Mountain', rarity: 'rare',
    title: { kk: 'Табанды', ru: 'Упорный', en: 'Persistent' },
    desc: { kk: 'Қиын тестті өту', ru: 'Пройти сложный тест', en: 'Pass a hard test' },
    condition: (c) => c.attempt.passed && c.attempt.totalQuestions >= 10 },
];

export const ACHIEVEMENT_MAP = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.code, a]));
