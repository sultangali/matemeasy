import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Medal } from 'lucide-react';
import { gamificationApi } from '@/services/gamification';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/PageHeader';
import { cn } from '@/lib/utils';

const MEDAL = { 1: 'text-warning', 2: 'text-text-secondary', 3: 'text-[#cd7f32]' };

export function Leaderboard() {
  const { t } = useTranslation();
  const [scope, setScope] = useState('global');
  const [data, setData] = useState({ leaderboard: [], myRank: null });

  useEffect(() => {
    gamificationApi.leaderboard(scope).then(setData);
  }, [scope]);

  return (
    <div className="px-4 py-8 sm:px-8 sm:py-10">
      <PageHeader
        title={t('leaderboard.title')}
        subtitle={data.myRank ? `${t('leaderboard.yourRank')}: #${data.myRank}` : ''}
        action={
          <div className="flex gap-1 rounded-lg border border-border p-1">
            {['global', 'class'].map((s) => (
              <button
                key={s}
                onClick={() => setScope(s)}
                className={cn(
                  'rounded px-3 py-1 text-sm',
                  scope === s ? 'bg-accent text-accent-fg' : 'text-text-secondary',
                )}
              >
                {s === 'global' ? t('leaderboard.global') : t('leaderboard.classScope')}
              </button>
            ))}
          </div>
        }
      />

      <div className="mx-auto max-w-2xl space-y-2">
        {data.leaderboard.map((row, i) => (
          <motion.div
            key={row._id ?? i}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03 }}
          >
            <Card className={cn('flex items-center gap-4 py-3', row.rank <= 3 && 'border-accent/30')}>
              <span className="flex w-8 justify-center">
                {row.rank <= 3 ? (
                  <Medal className={MEDAL[row.rank]} size={22} />
                ) : (
                  <span className="font-mono text-text-tertiary">{row.rank}</span>
                )}
              </span>
              <span className="flex-1 font-medium">
                {row.firstName} {row.lastName}
              </span>
              <Badge>Lv.{row.level}</Badge>
              <span className="font-mono font-semibold text-accent">{row.xp} XP</span>
            </Card>
          </motion.div>
        ))}
        {!data.leaderboard.length && (
          <p className="py-12 text-center text-text-tertiary">{t('leaderboard.empty')}</p>
        )}
      </div>
    </div>
  );
}
