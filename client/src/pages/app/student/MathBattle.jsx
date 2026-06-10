import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { Swords, Loader2, Trophy, Frown } from 'lucide-react';
import confetti from 'canvas-confetti';
import { getSocket } from '@/services/socket';
import { useAuth } from '@/stores/useAuth';
import { QuestionView } from '@/components/questions/QuestionView';
import { MathRenderer } from '@/components/math/MathRenderer';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/PageHeader';

const PHASE = { IDLE: 'idle', QUEUE: 'queue', PLAY: 'play', END: 'end' };

export function MathBattle() {
  const { t } = useTranslation();
  const me = useAuth((s) => s.user);
  const [phase, setPhase] = useState(PHASE.IDLE);
  const [battle, setBattle] = useState(null);
  const [question, setQuestion] = useState(null);
  const [qIndex, setQIndex] = useState(0);
  const [response, setResponse] = useState(null);
  const [scores, setScores] = useState({});
  const [result, setResult] = useState(null);
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = getSocket();
    socketRef.current = socket;

    socket.on('battle:queued', () => setPhase(PHASE.QUEUE));
    socket.on('battle:start', (data) => {
      setBattle(data);
      setQuestion(data.question);
      setQIndex(0);
      setScores(Object.fromEntries(data.players.map((p) => [p.userId, { score: 0 }])));
      setPhase(PHASE.PLAY);
    });
    socket.on('battle:progress', ({ scores: s }) => setScores(s));
    socket.on('battle:next', ({ index, question: q }) => {
      setQIndex(index);
      setQuestion(q);
      setResponse(null);
    });
    socket.on('battle:end', (data) => {
      setResult(data);
      setPhase(PHASE.END);
      if (data.winnerId === me?.id) confetti({ particleCount: 150, spread: 80, origin: { y: 0.3 } });
    });

    return () => {
      socket.off('battle:queued');
      socket.off('battle:start');
      socket.off('battle:progress');
      socket.off('battle:next');
      socket.off('battle:end');
    };
  }, [me?.id]);

  const queue = () => {
    socketRef.current.emit('battle:queue');
    setPhase(PHASE.QUEUE);
  };
  const cancel = () => {
    socketRef.current.emit('battle:cancel');
    setPhase(PHASE.IDLE);
  };
  const submit = () => {
    socketRef.current.emit('battle:answer', { battleId: battle.battleId, index: qIndex, response });
    setResponse(null);
  };

  const opponent = battle?.players.find((p) => p.userId !== me?.id);

  return (
    <div className="px-8 py-10">
      <PageHeader title={t('battle.title')} subtitle={t('battle.subtitle')} />

      <AnimatePresence mode="wait">
        {phase === PHASE.IDLE && (
          <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center py-16">
            <Swords size={64} className="text-accent" strokeWidth={1.2} />
            <p className="mt-4 max-w-sm text-center text-text-secondary">{t('battle.intro')}</p>
            <Button size="lg" className="mt-6" onClick={queue}>
              {t('battle.findOpponent')}
            </Button>
          </motion.div>
        )}

        {phase === PHASE.QUEUE && (
          <motion.div key="queue" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center py-16">
            <Loader2 size={48} className="animate-spin text-accent" />
            <p className="mt-4 text-text-secondary">{t('battle.matching')}</p>
            <Button variant="ghost" className="mt-4" onClick={cancel}>
              {t('common.cancel')}
            </Button>
          </motion.div>
        )}

        {phase === PHASE.PLAY && question && (
          <motion.div key="play" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {/* Scoreboard */}
            <div className="mb-6 grid grid-cols-2 gap-4">
              <ScorePanel name={t('battle.you')} score={scores[me?.id]?.score ?? 0} target={battle.target} mine />
              <ScorePanel name={opponent?.name} score={scores[opponent?.userId]?.score ?? 0} target={battle.target} />
            </div>

            <Card>
              <p className="mb-1 text-sm text-text-tertiary">
                {t('battle.question')} {qIndex + 1}/{battle.total}
              </p>
              <div className="mb-5 text-xl font-medium">
                <MathRenderer>{question.content?.stem}</MathRenderer>
              </div>
              <QuestionView question={question} value={response} onChange={setResponse} />
              <Button className="mt-6" onClick={submit} disabled={response == null}>
                {t('battle.answer')}
              </Button>
            </Card>
          </motion.div>
        )}

        {phase === PHASE.END && result && (
          <motion.div key="end" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center py-16">
            {result.winnerId === me?.id ? (
              <>
                <Trophy size={64} className="text-warning" />
                <h2 className="mt-4 font-display text-3xl font-semibold">{t('battle.victory')}</h2>
                <p className="mt-1 text-success">+{result.wager} XP</p>
              </>
            ) : (
              <>
                <Frown size={64} className="text-text-tertiary" />
                <h2 className="mt-4 font-display text-3xl font-semibold">{t('battle.defeat')}</h2>
                <p className="mt-1 text-error">−{result.wager} XP</p>
              </>
            )}
            <Button className="mt-6" onClick={() => setPhase(PHASE.IDLE)}>
              {t('battle.playAgain')}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ScorePanel({ name, score, target, mine }) {
  return (
    <Card className={mine ? 'border-accent/40' : ''}>
      <p className="truncate text-sm font-medium">{name}</p>
      <p className="font-mono text-3xl font-semibold text-accent">
        {score}
        <span className="text-base text-text-tertiary">/{target}</span>
      </p>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-bg-elevated">
        <motion.div className="h-full rounded-full bg-accent" animate={{ width: `${(score / target) * 100}%` }} />
      </div>
    </Card>
  );
}
