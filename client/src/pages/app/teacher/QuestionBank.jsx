import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { contentApi } from '@/services/content';
import { MathRenderer } from '@/components/math/MathRenderer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/PageHeader';
import { cn } from '@/lib/utils';

const DIFF_COLOR = { easy: 'bg-success', medium: 'bg-warning', hard: 'bg-error' };
const TYPES = ['mcq', 'multi', 'input', 'formula', 'dnd', 'match', 'graph'];
const DIFFS = ['easy', 'medium', 'hard'];

export function QuestionBank() {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  const navigate = useNavigate();
  const [topics, setTopics] = useState([]);
  const [filters, setFilters] = useState({ topicId: '', difficulty: '', type: '', search: '' });
  const [data, setData] = useState({ items: [], total: 0 });

  useEffect(() => {
    contentApi.listTopics().then((r) => setTopics(r.topics));
  }, []);

  const load = () => contentApi.listQuestions(filters).then(setData);
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const remove = async (id) => {
    if (!confirm(t('bank.deleteConfirm'))) return;
    await contentApi.deleteQuestion(id);
    load();
  };

  return (
    <div className="px-4 py-8 sm:px-8 sm:py-10">
      <PageHeader
        title={t('bank.title')}
        subtitle={t('bank.count', { count: data.total })}
        action={
          <Button onClick={() => navigate('/app/teacher/questions/new')}>
            <Plus size={18} /> {t('bank.newQuestion')}
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        {/* Filters */}
        <aside className="space-y-4">
          <input
            placeholder={t('common.search')}
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
            className="h-10 w-full rounded-sm border border-border bg-bg-elevated px-3 text-sm"
          />
          <div>
            <p className="mb-1 text-xs font-medium uppercase text-text-tertiary">{t('bank.topic')}</p>
            <select
              value={filters.topicId}
              onChange={(e) => setFilters((f) => ({ ...f, topicId: e.target.value }))}
              className="h-10 w-full rounded-sm border border-border bg-bg-elevated px-2 text-sm"
            >
              <option value="">{t('common.all')}</option>
              {topics.map((tp) => (
                <option key={tp._id} value={tp._id}>
                  {tp.title[lang] || tp.title.kk}
                </option>
              ))}
            </select>
          </div>
          <div>
            <p className="mb-1 text-xs font-medium uppercase text-text-tertiary">{t('bank.difficulty')}</p>
            <div className="flex flex-wrap gap-1">
              {DIFFS.map((d) => (
                <button
                  key={d}
                  onClick={() => setFilters((f) => ({ ...f, difficulty: f.difficulty === d ? '' : d }))}
                  className={cn(
                    'rounded-sm border px-2 py-1 text-xs',
                    filters.difficulty === d ? 'border-accent text-accent' : 'border-border text-text-secondary',
                  )}
                >
                  {t(`difficulty.${d}`)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1 text-xs font-medium uppercase text-text-tertiary">{t('bank.type')}</p>
            <div className="flex flex-wrap gap-1">
              {TYPES.map((tp) => (
                <button
                  key={tp}
                  onClick={() => setFilters((f) => ({ ...f, type: f.type === tp ? '' : tp }))}
                  className={cn(
                    'rounded-sm border px-2 py-1 text-xs',
                    filters.type === tp ? 'border-accent text-accent' : 'border-border text-text-secondary',
                  )}
                >
                  {tp}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Grid */}
        <div className="grid gap-3 sm:grid-cols-2">
          {data.items.map((q) => (
            <Card key={q._id} className="flex flex-col justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className={cn('h-2 w-2 rounded-full', DIFF_COLOR[q.difficulty])} />
                  <Badge variant="accent">{q.type}</Badge>
                </div>
                <div className="line-clamp-3 text-sm">
                  <MathRenderer>{q.content?.[lang]?.stem || q.content?.kk?.stem || '—'}</MathRenderer>
                </div>
              </div>
              <div className="mt-3 flex justify-end gap-1">
                <button
                  onClick={() => navigate(`/app/teacher/questions/${q._id}`)}
                  className="rounded p-1.5 text-text-tertiary hover:bg-bg-elevated hover:text-accent"
                >
                  <Pencil size={16} />
                </button>
                <button
                  onClick={() => remove(q._id)}
                  className="rounded p-1.5 text-text-tertiary hover:bg-bg-elevated hover:text-error"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </Card>
          ))}
          {data.items.length === 0 && (
            <p className="col-span-full py-12 text-center text-text-tertiary">{t('bank.empty')}</p>
          )}
        </div>
      </div>
    </div>
  );
}
