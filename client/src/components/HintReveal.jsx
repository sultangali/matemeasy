import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { Lightbulb, Compass, BookText } from 'lucide-react';
import { hintsApi } from '@/services/hints';
import { MathRenderer } from '@/components/math/MathRenderer';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

const META = {
  1: { icon: Lightbulb, key: 'whisper' },
  2: { icon: Compass, key: 'direction' },
  3: { icon: BookText, key: 'example' },
};

/**
 * Hint widget for a question during a test. Shows available levels with their
 * XP cost; revealing inserts the hint and decrements the shared hint budget.
 */
export function HintReveal({ attemptId, questionId, hintsRemaining, onSpend, lang }) {
  const { t } = useTranslation();
  const [levels, setLevels] = useState([]);
  const [open, setOpen] = useState(false);
  const [revealed, setRevealed] = useState({}); // level -> content
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setRevealed({});
    setOpen(false);
    hintsApi.levels(attemptId, questionId).then((r) => setLevels(r.levels)).catch(() => setLevels([]));
  }, [attemptId, questionId]);

  const reveal = async (level) => {
    setBusy(true);
    try {
      const r = await hintsApi.reveal(attemptId, questionId, level);
      setRevealed((prev) => ({ ...prev, [level]: r }));
      onSpend?.(r.hintsRemaining);
    } finally {
      setBusy(false);
    }
  };

  if (!levels.length) return null;

  return (
    <div className="mt-6">
      <button
        onClick={() => setOpen((o) => !o)}
        disabled={hintsRemaining <= 0}
        className="inline-flex items-center gap-2 rounded border border-border px-3 py-2 text-sm text-text-secondary transition-colors hover:border-accent hover:text-accent disabled:opacity-40"
      >
        <Lightbulb size={16} />
        {t('runner.hint')}
        <span className="font-mono text-xs text-text-tertiary">{hintsRemaining} ✦</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 space-y-2"
          >
            {levels.map(({ level, cost }) => {
              const M = META[level];
              const Icon = M.icon;
              const got = revealed[level];
              return (
                <div key={level} className="rounded-lg border border-border p-3">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-sm font-medium">
                      <Icon size={16} className="text-accent" />
                      {t(`hints.${M.key}`)}
                    </span>
                    {got ? (
                      <span className="font-mono text-xs text-error">−{cost} XP</span>
                    ) : (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busy || hintsRemaining <= 0}
                        onClick={() => reveal(level)}
                      >
                        {t('hints.reveal')} · {cost} XP
                      </Button>
                    )}
                  </div>
                  {got && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn('mt-2 whitespace-pre-line text-sm text-text-secondary')}
                    >
                      <MathRenderer>{got.content?.[lang] || got.content?.kk}</MathRenderer>
                    </motion.div>
                  )}
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
