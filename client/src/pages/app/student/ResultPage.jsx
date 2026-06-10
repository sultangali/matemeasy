import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import confetti from 'canvas-confetti';
import { motion } from 'motion/react';
import { Check, X, ChevronDown, BookOpen, Sparkles } from 'lucide-react';
import { attemptsApi } from '@/services/tests';
import { CircularScore } from '@/components/CircularScore';
import { MathRenderer } from '@/components/math/MathRenderer';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

export function ResultPage() {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  const [data, setData] = useState(null);
  const [open, setOpen] = useState(null);

  useEffect(() => {
    attemptsApi.review(attemptId).then((d) => {
      setData(d);
      if (d.attempt.score >= 80) {
        confetti({ particleCount: 120, spread: 70, origin: { y: 0.3 }, scalar: 0.9 });
      }
    });
  }, [attemptId]);

  if (!data) return <div className="flex min-h-screen items-center justify-center text-text-tertiary">…</div>;

  const { attempt, test, items } = data;

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center text-center"
      >
        <CircularScore percent={attempt.score} />
        <h1 className="mt-6 font-display text-3xl font-semibold">
          {attempt.passed ? t('result.wellDone') : t('result.tryAgain')}
        </h1>
        <p className="mt-1 text-text-secondary">
          {attempt.correctCount} / {attempt.totalQuestions} ·{' '}
          <span className="text-accent">+{attempt.xpEarned} XP</span>
        </p>
        {attempt.passed && (
          <Badge variant="success" className="mt-3">
            <Sparkles size={12} /> {test.passingScore}%+ {t('result.passed')}
          </Badge>
        )}
      </motion.div>

      {/* Adaptive difficulty progression */}
      {attempt.mode === 'adaptive' && attempt.thetaHistory?.length > 1 && (
        <Card className="mt-8">
          <p className="mb-2 text-sm font-medium text-text-secondary">{t('result.difficultyEvolved')}</p>
          <ThetaChart history={attempt.thetaHistory} />
        </Card>
      )}

      {/* Per-question review */}
      <div className="mt-10 space-y-3">
        {items.map((it, idx) => {
          const q = it.question;
          const isOpen = open === idx;
          return (
            <Card key={idx} className="overflow-hidden p-0">
              <button
                onClick={() => setOpen(isOpen ? null : idx)}
                className="flex w-full items-center gap-3 p-4 text-left"
              >
                <span
                  className={cn(
                    'flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
                    it.isCorrect ? 'bg-success/15 text-success' : 'bg-error/15 text-error',
                  )}
                >
                  {it.isCorrect ? <Check size={16} /> : <X size={16} />}
                </span>
                <span className="flex-1 truncate text-sm">
                  <MathRenderer>{q?.content?.[lang]?.stem || q?.content?.kk?.stem}</MathRenderer>
                </span>
                <ChevronDown size={18} className={cn('text-text-tertiary transition-transform', isOpen && 'rotate-180')} />
              </button>

              {isOpen && q && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  className="space-y-3 border-t border-border p-4 text-sm"
                >
                  <div>
                    <p className="text-xs uppercase text-text-tertiary">{t('result.yourAnswer')}</p>
                    <p className={it.isCorrect ? 'text-success' : 'text-error'}>
                      <Answer question={q} response={it.response} lang={lang} />
                    </p>
                  </div>
                  {!it.isCorrect && (
                    <div>
                      <p className="text-xs uppercase text-text-tertiary">{t('result.correctAnswer')}</p>
                      <p className="text-success">
                        <Answer question={q} response={q.correctAnswer} lang={lang} isKey />
                      </p>
                    </div>
                  )}
                  {q.explanation?.[lang] && (
                    <div className="rounded-lg bg-bg-elevated p-3">
                      <p className="mb-1 text-xs uppercase text-text-tertiary">{t('result.explanation')}</p>
                      <MathRenderer>{q.explanation[lang]}</MathRenderer>
                    </div>
                  )}
                  {q.subtopic?.theory?.[lang] && (
                    <button className="inline-flex items-center gap-1.5 text-accent hover:underline">
                      <BookOpen size={14} /> {t('result.reviewTheory')}
                    </button>
                  )}
                </motion.div>
              )}
            </Card>
          );
        })}
      </div>

      <div className="mt-8 flex justify-center gap-3">
        <Button variant="secondary" onClick={() => navigate('/app/topics')}>
          {t('result.toTopics')}
        </Button>
        <Button onClick={() => navigate('/app/stats')}>{t('result.toStats')}</Button>
      </div>
    </div>
  );
}

/** Line chart of the ability estimate (theta) across the adaptive test. */
function ThetaChart({ history }) {
  const W = 600;
  const H = 120;
  const pad = 10;
  const min = -4;
  const max = 4;
  const sx = (i) => pad + (i / (history.length - 1)) * (W - 2 * pad);
  const sy = (v) => H - pad - ((v - min) / (max - min)) * (H - 2 * pad);
  const d = history.map((v, i) => `${i === 0 ? 'M' : 'L'} ${sx(i).toFixed(1)} ${sy(v).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      <line x1={pad} y1={sy(0)} x2={W - pad} y2={sy(0)} stroke="var(--border)" strokeWidth="1" />
      <path d={d} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" />
      {history.map((v, i) => (
        <circle key={i} cx={sx(i)} cy={sy(v)} r="3" fill="var(--accent)" />
      ))}
    </svg>
  );
}

/** Render a response/answer readably for the question's type. */
function Answer({ question, response, lang, isKey }) {
  if (response == null) return <span className="text-text-tertiary">—</span>;
  const opts = question.content?.[lang]?.options ?? question.content?.kk?.options ?? [];
  if (question.type === 'mcq') return <MathRenderer>{opts[response] ?? String(response)}</MathRenderer>;
  if (question.type === 'multi') {
    const arr = Array.isArray(response) ? response : [];
    return <MathRenderer>{arr.map((i) => opts[i] ?? i).join(', ')}</MathRenderer>;
  }
  return <MathRenderer>{String(response)}</MathRenderer>;
}
