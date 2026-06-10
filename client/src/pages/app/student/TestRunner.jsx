import { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Flag } from 'lucide-react';
import { attemptsApi } from '@/services/tests';
import { QuestionView } from '@/components/questions/QuestionView';
import { MathRenderer } from '@/components/math/MathRenderer';
import { HintReveal } from '@/components/HintReveal';
import { TimerRing } from '@/components/TimerRing';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

export function TestRunner() {
  const { t } = useTranslation();
  const { testId } = useParams();
  const navigate = useNavigate();
  const [state, setState] = useState(null);
  const [responses, setResponses] = useState({});
  const [index, setIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [hintsRemaining, setHintsRemaining] = useState(3);

  useEffect(() => {
    attemptsApi.start(testId).then((s) => {
      setState(s);
      const initial = {};
      for (const a of s.attempt.answers) if (a.response != null) initial[a.questionId] = a.response;
      setResponses(initial);
      setHintsRemaining(s.attempt.hintsRemaining);
    });
  }, [testId]);

  // Honesty signals (plan §11): tab switches + paste during the test.
  useEffect(() => {
    const id = state?.attempt._id;
    if (!id) return undefined;
    const report = (event) =>
      fetch(`/api/battles/honesty/${id}`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event }),
      }).catch(() => {});
    const onVis = () => document.hidden && report('tab');
    const onPaste = () => report('paste');
    document.addEventListener('visibilitychange', onVis);
    document.addEventListener('paste', onPaste);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      document.removeEventListener('paste', onPaste);
    };
  }, [state?.attempt._id]);

  const isAdaptive = state && state.questions == null;
  const questions = state?.questions ?? [];
  const current = isAdaptive ? state?.question : questions[index];
  const attemptId = state?.attempt._id;

  const setResponse = (qid, value) => setResponses((r) => ({ ...r, [qid]: value }));

  const finish = useCallback(async () => {
    setSubmitting(true);
    await attemptsApi.submit(attemptId);
    navigate(`/app/result/${attemptId}`);
  }, [attemptId, navigate]);

  // Adaptive: saving an answer returns the next question (or null when done).
  const adaptiveNext = async () => {
    if (!current) return;
    const next = await attemptsApi.answer(attemptId, {
      questionId: current._id,
      response: responses[current._id],
    });
    if (!next.question) return finish();
    setState(next);
  };

  // Static: persist current and move within the known set.
  const persist = useCallback(
    async (qid) => {
      if (!attemptId || responses[qid] == null) return;
      await attemptsApi.answer(attemptId, { questionId: qid, response: responses[qid] });
    },
    [attemptId, responses],
  );
  const go = async (next) => {
    if (current) await persist(current._id);
    setIndex(Math.max(0, Math.min(questions.length - 1, next)));
  };
  const submitStatic = async () => {
    if (submitting) return;
    setSubmitting(true);
    await Promise.all(
      Object.entries(responses).map(([qid, response]) => attemptsApi.answer(attemptId, { questionId: qid, response })),
    );
    await attemptsApi.submit(attemptId);
    navigate(`/app/result/${attemptId}`);
  };

  if (!state) return <div className="flex min-h-screen items-center justify-center text-text-tertiary">…</div>;

  const answeredCount = isAdaptive
    ? state.attempt.answeredCount
    : questions.filter((q) => responses[q._id] != null).length;
  const total = state.attempt.totalQuestions;

  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col px-6 py-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-text-tertiary">
            <MathRenderer>{state.test.title.kk}</MathRenderer>
          </p>
          <p className="font-display text-lg font-semibold">
            {isAdaptive ? `${answeredCount + 1} / ${total}` : `${index + 1} / ${questions.length}`}
            {isAdaptive && <Badge className="ml-2">adaptive</Badge>}
          </p>
        </div>
        <TimerRing expiresAt={state.attempt.expiresAt} onExpire={finish} />
      </div>

      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-bg-secondary">
        <motion.div
          className="h-full rounded-full bg-accent"
          animate={{ width: `${(answeredCount / total) * 100}%` }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        />
      </div>

      <div className="flex flex-1 flex-col justify-center py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={current?._id}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.2 }}
          >
            <div className="mb-2 flex gap-2">
              <Badge variant="accent">{current?.type}</Badge>
              <Badge>{current?.difficulty}</Badge>
            </div>
            <div className="mb-6 text-2xl font-medium">
              <MathRenderer>{current?.content?.stem}</MathRenderer>
            </div>
            {current && (
              <QuestionView
                question={current}
                value={responses[current._id]}
                onChange={(v) => setResponse(current._id, v)}
              />
            )}
            {current && state.test.allowHints && (
              <HintReveal
                attemptId={attemptId}
                questionId={current._id}
                hintsRemaining={hintsRemaining}
                onSpend={setHintsRemaining}
                lang={state.attempt.language}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {!isAdaptive && (
        <div className="mb-4 flex flex-wrap justify-center gap-2">
          {questions.map((q, i) => (
            <button
              key={q._id}
              onClick={() => go(i)}
              className={cn(
                'h-8 w-8 rounded-md border text-xs font-medium transition-colors',
                i === index
                  ? 'border-accent bg-accent text-accent-fg'
                  : responses[q._id] != null
                    ? 'border-success/40 bg-success/10 text-success'
                    : 'border-border text-text-tertiary',
              )}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between">
        {isAdaptive ? (
          <>
            <span />
            <Button onClick={adaptiveNext} disabled={submitting || responses[current?._id] == null}>
              {answeredCount + 1 >= total ? (
                <>
                  <Flag size={16} /> {t('runner.finish')}
                </>
              ) : (
                <>
                  {t('runner.next')} <ChevronRight size={18} />
                </>
              )}
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" onClick={() => go(index - 1)} disabled={index === 0}>
              <ChevronLeft size={18} /> {t('runner.back')}
            </Button>
            {index < questions.length - 1 ? (
              <Button onClick={() => go(index + 1)}>
                {t('runner.next')} <ChevronRight size={18} />
              </Button>
            ) : (
              <Button onClick={submitStatic} disabled={submitting}>
                <Flag size={16} /> {t('runner.finish')}
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
