import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  arrayMove,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Plus, X } from 'lucide-react';
import { contentApi } from '@/services/content';
import { testsApi } from '@/services/tests';
import { MathRenderer } from '@/components/math/MathRenderer';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/PageHeader';

export function TestBuilder() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [bank, setBank] = useState([]);
  const [selected, setSelected] = useState([]); // question objects, ordered
  const [search, setSearch] = useState('');
  const [settings, setSettings] = useState({
    title: '',
    mode: 'static',
    timeLimitMin: 15,
    passingScore: 60,
    language: 'kk',
  });
  const [saving, setSaving] = useState(false);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  useEffect(() => {
    contentApi.listQuestions({ search, limit: 50 }).then((r) => setBank(r.items));
  }, [search]);

  const selectedIds = new Set(selected.map((q) => q._id));
  const add = (q) => !selectedIds.has(q._id) && setSelected((s) => [...s, q]);
  const remove = (id) => setSelected((s) => s.filter((q) => q._id !== id));

  const onDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    setSelected((items) => {
      const from = items.findIndex((q) => q._id === active.id);
      const to = items.findIndex((q) => q._id === over.id);
      return arrayMove(items, from, to);
    });
  };

  const save = async (publish) => {
    setSaving(true);
    try {
      const { test } = await testsApi.create({
        title: { kk: settings.title || 'Жаңа тест', ru: settings.title, en: settings.title },
        mode: settings.mode,
        questionIds: selected.map((q) => q._id),
        timeLimitSec: Number(settings.timeLimitMin) * 60,
        passingScore: Number(settings.passingScore),
        language: settings.language,
      });
      if (publish) await testsApi.publish(test._id);
      navigate('/app/teacher/questions');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="px-4 py-8 sm:px-8 sm:py-10">
      <PageHeader
        title={t('builder.title')}
        action={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => save(false)} disabled={saving || !selected.length}>
              {t('builder.draft')}
            </Button>
            <Button onClick={() => save(true)} disabled={saving || !selected.length}>
              {t('builder.publish')}
            </Button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr_280px]">
        {/* Bank */}
        <div>
          <input
            placeholder={t('builder.searchBank')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="mb-3 h-10 w-full rounded-sm border border-border bg-bg-elevated px-3 text-sm"
          />
          <div className="space-y-2">
            {bank.map((q) => (
              <button
                key={q._id}
                onClick={() => add(q)}
                disabled={selectedIds.has(q._id)}
                className="flex w-full items-start gap-2 rounded-lg border border-border p-3 text-left text-sm transition-colors hover:border-accent/40 disabled:opacity-40"
              >
                <Plus size={16} className="mt-0.5 shrink-0 text-accent" />
                <span className="line-clamp-2">
                  <MathRenderer>{q.content?.kk?.stem || '—'}</MathRenderer>
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Assembled test */}
        <div>
          <p className="mb-3 text-sm text-text-tertiary">{t('builder.inTest', { count: selected.length })}</p>
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={selected.map((q) => q._id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-2">
                {selected.map((q, i) => (
                  <SortableItem key={q._id} q={q} index={i} onRemove={() => remove(q._id)} />
                ))}
              </div>
            </SortableContext>
          </DndContext>
          {!selected.length && (
            <div className="rounded-lg border border-dashed border-border p-10 text-center text-sm text-text-tertiary">
              {t('builder.dragHint')}
            </div>
          )}
        </div>

        {/* Settings */}
        <aside className="space-y-4">
          <Field label={t('builder.name')}>
            <input
              value={settings.title}
              onChange={(e) => setSettings((s) => ({ ...s, title: e.target.value }))}
              className="h-10 w-full rounded-sm border border-border bg-bg-elevated px-3 text-sm"
            />
          </Field>
          <Field label={t('builder.mode')}>
            <select
              value={settings.mode}
              onChange={(e) => setSettings((s) => ({ ...s, mode: e.target.value }))}
              className="h-10 w-full rounded-sm border border-border bg-bg-elevated px-2 text-sm"
            >
              <option value="static">{t('builder.modeStatic')}</option>
              <option value="adaptive">{t('builder.modeAdaptive')}</option>
              <option value="exam">{t('builder.modeExam')}</option>
            </select>
          </Field>
          <Field label={t('builder.timer')}>
            <input
              type="number"
              value={settings.timeLimitMin}
              onChange={(e) => setSettings((s) => ({ ...s, timeLimitMin: e.target.value }))}
              className="h-10 w-full rounded-sm border border-border bg-bg-elevated px-3 text-sm"
            />
          </Field>
          <Field label={t('builder.passingScore')}>
            <input
              type="number"
              value={settings.passingScore}
              onChange={(e) => setSettings((s) => ({ ...s, passingScore: e.target.value }))}
              className="h-10 w-full rounded-sm border border-border bg-bg-elevated px-3 text-sm"
            />
          </Field>
          <Field label={t('builder.testLang')}>
            <select
              value={settings.language}
              onChange={(e) => setSettings((s) => ({ ...s, language: e.target.value }))}
              className="h-10 w-full rounded-sm border border-border bg-bg-elevated px-2 text-sm"
            >
              <option value="kk">Қазақша</option>
              <option value="ru">Русский</option>
              <option value="en">English</option>
            </select>
          </Field>
        </aside>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium uppercase text-text-tertiary">{label}</span>
      {children}
    </label>
  );
}

function SortableItem({ q, index, onRemove }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: q._id,
  });
  return (
    <Card
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={isDragging ? 'opacity-60 shadow-lg' : ''}
    >
      <div className="flex items-center gap-2">
        <button {...attributes} {...listeners} className="cursor-grab text-text-tertiary">
          <GripVertical size={18} />
        </button>
        <span className="font-mono text-xs text-text-tertiary">{index + 1}</span>
        <span className="flex-1 truncate text-sm">
          <MathRenderer>{q.content?.kk?.stem || '—'}</MathRenderer>
        </span>
        <Badge variant="accent">{q.type}</Badge>
        <button onClick={onRemove} className="text-text-tertiary hover:text-error">
          <X size={16} />
        </button>
      </div>
    </Card>
  );
}
