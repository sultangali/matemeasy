import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Star, Target, CalendarCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '@/stores/useAuth';
import { gamificationApi } from '@/services/gamification';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { StreakFlame } from '@/components/StreakFlame';

export function Dashboard() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const user = useAuth((s) => s.user);
  const lang = i18n.resolvedLanguage;
  const [level, setLevel] = useState(null);

  useEffect(() => {
    gamificationApi.level().then(setLevel).catch(() => {});
  }, []);

  const startDaily = async () => {
    const { testId } = await gamificationApi.startDaily(lang);
    navigate(`/app/test/${testId}`);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-10">
      <motion.h1
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-display text-4xl font-semibold"
      >
        {t('dashboard.greeting')}, {user?.firstName}!
      </motion.h1>

      {/* Level progress */}
      {level && (
        <Card className="mt-8">
          <div className="flex items-center justify-between">
            <div>
              <Badge variant="accent">{level.tier?.[lang] || level.tier?.kk}</Badge>
              <p className="mt-1 font-mono text-sm text-text-secondary">
                Lv.{level.level} · {level.xp} XP
              </p>
            </div>
            <StreakFlame count={user?.streak?.current ?? 0} size={24} />
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-bg-elevated">
            <motion.div
              className="h-full rounded-full bg-accent"
              initial={{ width: 0 }}
              animate={{ width: `${level.progress}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </div>
          <p className="mt-1 text-right text-xs text-text-tertiary">
            {level.toNext} XP {t('dashboard.toNext')}
          </p>
        </Card>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {/* Daily challenge */}
        <Card interactive onClick={startDaily} className="flex items-center justify-between bg-accent/5">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-accent/15 text-accent">
              <CalendarCheck size={24} strokeWidth={1.5} />
            </span>
            <div>
              <p className="font-medium">{t('dashboard.dailyChallenge')}</p>
              <p className="text-sm text-text-tertiary">{t('dashboard.dailyDesc', { xp: '+25' })}</p>
            </div>
          </div>
          <ArrowRight className="text-accent" />
        </Card>

        <Card interactive onClick={() => navigate('/app/topics')} className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-success/15 text-success">
              <Target size={24} strokeWidth={1.5} />
            </span>
            <div>
              <p className="font-medium">{t('dashboard.browseTests')}</p>
              <p className="text-sm text-text-tertiary">{t('dashboard.pickTopic')}</p>
            </div>
          </div>
          <ArrowRight className="text-text-tertiary" />
        </Card>
      </div>
    </div>
  );
}
