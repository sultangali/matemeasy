import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import * as Icons from 'lucide-react';
import { Play } from 'lucide-react';
import { motion } from 'motion/react';
import { contentApi } from '@/services/content';
import { testsApi } from '@/services/tests';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { MathRenderer } from '@/components/math/MathRenderer';
import { PageHeader } from '@/components/PageHeader';

export function Topics() {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  const navigate = useNavigate();
  const [topics, setTopics] = useState([]);
  const [tests, setTests] = useState([]);

  const [starting, setStarting] = useState(null);

  useEffect(() => {
    contentApi.listTopics().then((r) => setTopics(r.topics));
    testsApi.list().then((r) => setTests(r.tests)).catch(() => {});
  }, []);

  // Clicking a topic generates an ad-hoc practice test from its questions.
  const startPractice = async (topicId) => {
    if (starting) return;
    setStarting(topicId);
    try {
      const { testId } = await testsApi.practice(topicId);
      navigate(`/app/test/${testId}`);
    } catch {
      setStarting(null);
    }
  };

  return (
    <div className="px-4 py-8 sm:px-8 sm:py-10">
      <PageHeader title={t('topics.title')} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {topics.map((tp, i) => {
          const Icon = Icons[toPascal(tp.icon)] ?? Icons.Sigma;
          return (
            <motion.div
              key={tp._id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <Card
                interactive
                onClick={() => startPractice(tp._id)}
                className="relative h-full overflow-hidden"
              >
                <span
                  className="pointer-events-none absolute -right-4 -top-6 select-none font-display text-8xl"
                  style={{ color: tp.color, opacity: 0.06 }}
                >
                  ∑
                </span>
                <span
                  className="inline-flex h-12 w-12 items-center justify-center rounded-lg"
                  style={{ backgroundColor: `${tp.color}1a`, color: tp.color }}
                >
                  <Icon size={24} strokeWidth={1.5} />
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold">
                  {tp.title[lang] || tp.title.kk}
                </h3>
                <p className="mt-1 text-sm text-text-secondary">
                  {tp.description?.[lang] || ''}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <Badge>{`${{ kk: 'Сынып', ru: 'Класс', en: 'Grade' }[lang]} ${tp.grade}`}</Badge>
                  <span className="flex items-center gap-1 text-sm font-medium text-accent">
                    {starting === tp._id ? t('common.loading') : t('topics.practice')}
                    <Play size={14} />
                  </span>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {tests.length > 0 && (
        <>
          <h2 className="mt-12 font-display text-2xl font-semibold">{t('topics.available')}</h2>
          <div className="mt-4 space-y-3">
            {tests.map((test) => (
              <Card key={test._id} className="flex items-center justify-between">
                <div>
                  <p className="font-medium">
                    <MathRenderer>{test.title[lang] || test.title.kk}</MathRenderer>
                  </p>
                  <p className="text-sm text-text-tertiary">
                    {test.mode} · {test.timeLimitSec ? `${Math.round(test.timeLimitSec / 60)} ${t('common.min')}` : '∞'}
                  </p>
                </div>
                <Button onClick={() => navigate(`/app/test/${test._id}`)}>{t('topics.start')}</Button>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function toPascal(s = '') {
  return s
    .split(/[-_]/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join('');
}
