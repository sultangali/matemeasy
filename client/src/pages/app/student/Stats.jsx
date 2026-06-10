import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
} from 'recharts';
import { TrendingUp, TrendingDown, Lightbulb } from 'lucide-react';
import { statsApi } from '@/services/stats';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/PageHeader';
import { ActivityHeatmap } from '@/components/ActivityHeatmap';

export function Stats() {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  const [data, setData] = useState(null);

  useEffect(() => {
    statsApi.me().then(setData);
  }, []);

  if (!data) return <div className="px-8 py-10 text-text-tertiary">…</div>;

  const radarData = data.radar.map((r) => ({ topic: r.topic?.[lang] || r.topic?.kk || '—', mastery: r.mastery }));

  return (
    <div className="px-4 py-8 sm:px-8 sm:py-10">
      <PageHeader title={t('stats.title')} />

      {/* Bento grid */}
      <div className="grid auto-rows-[minmax(0,auto)] gap-4 md:grid-cols-3">
        <Metric label={t('stats.avgScore')} value={`${data.totals.avgScore}%`} />
        <Metric label={t('stats.tests')} value={data.totals.attempts} />
        <Card className="flex items-center gap-3">
          <span className={data.growth >= 0 ? 'text-success' : 'text-error'}>
            {data.growth >= 0 ? <TrendingUp size={28} /> : <TrendingDown size={28} />}
          </span>
          <div>
            <p className="font-mono text-2xl font-semibold">
              {data.growth >= 0 ? '+' : ''}
              {data.growth}%
            </p>
            <p className="text-sm text-text-tertiary">{t('stats.weeklyGrowth')}</p>
          </div>
        </Card>

        {/* Weekly line */}
        <Card className="md:col-span-2">
          <p className="mb-3 text-sm font-medium text-text-secondary">{t('stats.scoreByWeek')}</p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={data.weekly}>
              <XAxis dataKey="week" tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} />
              <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 12 }} />
              <Line type="monotone" dataKey="avg" stroke="var(--accent)" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Radar */}
        <Card>
          <p className="mb-3 text-sm font-medium text-text-secondary">{t('stats.byTopic')}</p>
          {radarData.length >= 3 ? (
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis dataKey="topic" tick={{ fontSize: 10, fill: 'var(--text-tertiary)' }} />
                <Radar dataKey="mastery" stroke="var(--accent)" fill="var(--accent)" fillOpacity={0.3} />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-12 text-center text-sm text-text-tertiary">{t('stats.notEnough')}</p>
          )}
        </Card>

        {/* Heatmap */}
        <Card className="md:col-span-3">
          <p className="mb-3 text-sm font-medium text-text-secondary">{t('stats.activity')}</p>
          <ActivityHeatmap data={data.heatmap} />
        </Card>

        {/* Recommendation */}
        {data.recommendation && (
          <Card className="md:col-span-3 flex items-center gap-3 border-accent/30 bg-accent/5">
            <Lightbulb className="text-accent" />
            <p className="text-sm">
              {t('stats.recommendation')}
              <span className="font-medium">
                {data.recommendation.subtopic?.[lang] || data.recommendation.subtopic?.kk}
              </span>{' '}
              <Badge variant="warning">{data.recommendation.masteryPct}%</Badge>
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <Card>
      <p className="font-mono text-3xl font-semibold">{value}</p>
      <p className="text-sm text-text-tertiary">{label}</p>
    </Card>
  );
}
