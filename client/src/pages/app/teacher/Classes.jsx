import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Users, Flame } from 'lucide-react';
import { statsApi } from '@/services/stats';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/PageHeader';
import { cn } from '@/lib/utils';

const DICEBEAR = (seed) =>
  `https://api.dicebear.com/9.x/thumbs/svg?seed=${encodeURIComponent(seed)}`;

export function Classes() {
  const { t } = useTranslation();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    statsApi
      .roster()
      .then((r) => setStudents(r.students))
      .finally(() => setLoading(false));
  }, []);

  const avgColor = (a) =>
    a == null ? 'text-text-tertiary' : a >= 80 ? 'text-success' : a >= 50 ? 'text-warning' : 'text-error';

  return (
    <div className="px-4 py-8 sm:px-8 sm:py-10">
      <PageHeader
        title={t('classes.title')}
        subtitle={t('classes.count', { count: students.length })}
      />

      {loading ? (
        <p className="text-text-tertiary">{t('common.loading')}</p>
      ) : students.length === 0 ? (
        <Card className="flex flex-col items-center py-16 text-center">
          <Users size={48} className="text-text-tertiary" strokeWidth={1.3} />
          <p className="mt-4 text-text-secondary">{t('classes.empty')}</p>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {students.map((s, i) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <Card className="flex items-center gap-4">
                <img
                  src={DICEBEAR(s.name)}
                  alt=""
                  className="h-12 w-12 rounded-full border border-border bg-bg-secondary"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{s.name}</p>
                  <div className="mt-0.5 flex items-center gap-2 text-xs text-text-tertiary">
                    <span>Lv.{s.level}</span>
                    <span className="flex items-center gap-0.5">
                      <Flame size={12} /> {s.streak}
                    </span>
                    <span>{s.xp} XP</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className={cn('font-mono text-lg font-semibold', avgColor(s.avg))}>
                    {s.avg == null ? '—' : `${s.avg}%`}
                  </p>
                  <Badge>{t('classes.attempts', { count: s.attempts })}</Badge>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
