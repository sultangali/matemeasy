import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { FileDown, FileSpreadsheet, AlertTriangle, Trophy } from 'lucide-react';
import { statsApi } from '@/services/stats';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/PageHeader';
import { MathRenderer } from '@/components/math/MathRenderer';
import { getAccessToken } from '@/services/api';

export function Analytics() {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  const [data, setData] = useState(null);

  useEffect(() => {
    statsApi.teacher().then(setData);
  }, []);

  // Exports need the bearer token; fetch as a blob then trigger a download.
  const download = async (fmt) => {
    const res = await fetch(statsApi.exportUrl(fmt), {
      headers: { Authorization: `Bearer ${getAccessToken()}` },
      credentials: 'include',
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `matemeasy-report.${fmt}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!data) return <div className="px-8 py-10 text-text-tertiary">…</div>;

  const barData = data.byTopic.map((t) => ({ topic: t.topic?.[lang] || t.topic?.kk || '—', avg: t.avg }));

  return (
    <div className="px-4 py-8 sm:px-8 sm:py-10">
      <PageHeader
        title={t('analytics.title')}
        subtitle={`${data.studentCount} ${t('analytics.students')} · ${t('analytics.classAvg')} ${data.classAvg}%`}
        action={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => download('pdf')}>
              <FileDown size={16} /> PDF
            </Button>
            <Button variant="secondary" size="sm" onClick={() => download('xlsx')}>
              <FileSpreadsheet size={16} /> Excel
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="lg:col-span-2">
          <p className="mb-3 text-sm font-medium text-text-secondary">{t('analytics.avgByTopic')}</p>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={barData}>
              <XAxis dataKey="topic" tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} />
              <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 12 }} />
              <Bar dataKey="avg" fill="var(--accent)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <p className="mb-3 flex items-center gap-2 text-sm font-medium text-error">
            <AlertTriangle size={16} /> {t('analytics.laggards')}
          </p>
          <ul className="space-y-2">
            {data.laggards.map((s) => (
              <li key={s.id} className="flex justify-between text-sm">
                <span>{s.name}</span>
                <Badge variant="error">{s.avg}%</Badge>
              </li>
            ))}
            {!data.laggards.length && <li className="text-sm text-text-tertiary">{t('analytics.none')}</li>}
          </ul>
        </Card>

        <Card>
          <p className="mb-3 flex items-center gap-2 text-sm font-medium text-success">
            <Trophy size={16} /> {t('analytics.top')}
          </p>
          <ol className="space-y-2">
            {data.top.map((s, i) => (
              <li key={s.id} className="flex justify-between text-sm">
                <span>
                  {i + 1}. {s.name}
                </span>
                <Badge variant="success">{s.avg}%</Badge>
              </li>
            ))}
          </ol>
        </Card>

        <Card className="lg:col-span-2">
          <p className="mb-3 text-sm font-medium text-text-secondary">{t('analytics.hardest')}</p>
          <ul className="space-y-2">
            {data.hardestQuestions.map((q) => (
              <li key={q.id} className="flex items-center justify-between gap-4 text-sm">
                <span className="line-clamp-1 flex-1">
                  <MathRenderer>{q.stem}</MathRenderer>
                </span>
                <Badge variant="warning">{q.errorRate}% {t('analytics.errors')}</Badge>
              </li>
            ))}
            {!data.hardestQuestions.length && (
              <li className="text-sm text-text-tertiary">{t('analytics.noData')}</li>
            )}
          </ul>
        </Card>
      </div>
    </div>
  );
}
