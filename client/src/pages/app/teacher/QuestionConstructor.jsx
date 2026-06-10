import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Circle, Plus, Trash2, ListChecks, List, Hash, Sigma, MoveVertical, GitCompare, LineChart } from 'lucide-react';
import { contentApi } from '@/services/content';
import { MathRenderer } from '@/components/math/MathRenderer';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/PageHeader';
import { cn } from '@/lib/utils';

const TYPES = [
  { id: 'mcq', icon: List },
  { id: 'multi', icon: ListChecks },
  { id: 'input', icon: Hash },
  { id: 'formula', icon: Sigma },
  { id: 'dnd', icon: MoveVertical },
  { id: 'match', icon: GitCompare },
  { id: 'graph', icon: LineChart },
];
const LOCALES = ['kk', 'ru', 'en'];
const DIFFICULTIES = ['easy', 'medium', 'hard'];

const emptyContent = () => ({
  kk: { stem: '', options: [] },
  ru: { stem: '', options: [] },
  en: { stem: '', options: [] },
});

export function QuestionConstructor() {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  const navigate = useNavigate();
  const { id } = useParams();

  const [type, setType] = useState('mcq');
  const [difficulty, setDifficulty] = useState('medium');
  const [topics, setTopics] = useState([]);
  const [subtopics, setSubtopics] = useState([]);
  const [topicId, setTopicId] = useState('');
  const [subtopicId, setSubtopicId] = useState('');
  const [activeLocale, setActiveLocale] = useState('kk');
  const [content, setContent] = useState(emptyContent());
  const [correctAnswer, setCorrectAnswer] = useState(null);
  const [tolerance, setTolerance] = useState(0);
  const [explanation, setExplanation] = useState({ kk: '', ru: '', en: '' });
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    contentApi.listTopics().then((r) => setTopics(r.topics));
  }, []);
  useEffect(() => {
    if (topicId) contentApi.listSubtopics(topicId).then((r) => setSubtopics(r.subtopics));
  }, [topicId]);

  // Load existing question for editing.
  useEffect(() => {
    if (!id) return;
    contentApi.getQuestion(id).then(({ question: q }) => {
      setType(q.type);
      setDifficulty(q.difficulty);
      setTopicId(q.topicId);
      setSubtopicId(q.subtopicId);
      setContent({ ...emptyContent(), ...q.content });
      setCorrectAnswer(q.correctAnswer);
      setTolerance(q.tolerance ?? 0);
      setExplanation({ kk: '', ru: '', en: '', ...q.explanation });
    });
  }, [id]);

  const isChoice = type === 'mcq' || type === 'multi';
  const localeContent = content[activeLocale] ?? { stem: '', options: [] };

  const setStem = (value) =>
    setContent((c) => ({ ...c, [activeLocale]: { ...c[activeLocale], stem: value } }));

  const setOption = (idx, value) =>
    setContent((c) => {
      const opts = [...(c[activeLocale].options ?? [])];
      opts[idx] = value;
      return { ...c, [activeLocale]: { ...c[activeLocale], options: opts } };
    });

  const addOption = () =>
    setContent((c) =>
      LOCALES.reduce(
        (acc, l) => ({ ...acc, [l]: { ...c[l], options: [...(c[l].options ?? []), ''] } }),
        {},
      ),
    );

  const removeOption = (idx) =>
    setContent((c) =>
      LOCALES.reduce(
        (acc, l) => ({
          ...acc,
          [l]: { ...c[l], options: (c[l].options ?? []).filter((_, i) => i !== idx) },
        }),
        {},
      ),
    );

  const toggleCorrect = (idx) => {
    if (type === 'mcq') setCorrectAnswer(idx);
    else
      setCorrectAnswer((prev) => {
        const arr = Array.isArray(prev) ? prev : [];
        return arr.includes(idx) ? arr.filter((i) => i !== idx) : [...arr, idx];
      });
  };
  const isCorrect = (idx) =>
    type === 'mcq' ? correctAnswer === idx : Array.isArray(correctAnswer) && correctAnswer.includes(idx);

  const save = async () => {
    setError(null);
    setSaving(true);
    try {
      const payload = {
        topicId,
        subtopicId,
        difficulty,
        type,
        content,
        correctAnswer,
        tolerance: Number(tolerance) || 0,
        explanation,
        isPublic: true,
      };
      if (id) await contentApi.updateQuestion(id, payload);
      else await contentApi.createQuestion(payload);
      navigate('/app/teacher/questions');
    } catch (e) {
      setError(e.details ? JSON.stringify(e.details) : e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="px-4 py-8 sm:px-8 sm:py-10">
      <PageHeader
        title={id ? t('constructor.editQuestion') : t('constructor.newQuestion')}
        action={
          <Button onClick={save} disabled={saving || !topicId || !subtopicId}>
            {t('common.save')}
          </Button>
        }
      />

      {error && <p className="mb-4 rounded border border-error/30 bg-error/10 p-3 text-sm text-error">{error}</p>}

      {/* Type picker */}
      <div className="mb-6 grid grid-cols-4 gap-2 md:grid-cols-7">
        {TYPES.map(({ id: tid, icon: Icon }) => (
          <button
            key={tid}
            onClick={() => {
              setType(tid);
              setCorrectAnswer(tid === 'multi' ? [] : null);
            }}
            className={cn(
              'flex flex-col items-center gap-1 rounded-lg border p-3 text-xs transition-colors',
              type === tid
                ? 'border-accent bg-accent/10 text-accent'
                : 'border-border text-text-secondary hover:border-accent/40',
            )}
          >
            <Icon size={20} strokeWidth={1.5} />
            {t(`constructor.types.${tid}`)}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Editor */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <select
              value={topicId}
              onChange={(e) => setTopicId(e.target.value)}
              className="h-11 rounded-sm border border-border bg-bg-elevated px-3"
            >
              <option value="">{t('constructor.topicPh')}</option>
              {topics.map((tp) => (
                <option key={tp._id} value={tp._id}>
                  {tp.title[lang] || tp.title.kk}
                </option>
              ))}
            </select>
            <select
              value={subtopicId}
              onChange={(e) => setSubtopicId(e.target.value)}
              className="h-11 rounded-sm border border-border bg-bg-elevated px-3"
            >
              <option value="">{t('constructor.subtopicPh')}</option>
              {subtopics.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.title[lang] || s.title.kk}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            {DIFFICULTIES.map((d) => (
              <button
                key={d}
                onClick={() => setDifficulty(d)}
                className={cn(
                  'flex-1 rounded border px-2 py-1.5 text-sm',
                  difficulty === d ? 'border-accent bg-accent/10 text-accent' : 'border-border text-text-secondary',
                )}
              >
                {t(`difficulty.${d}`)}
              </button>
            ))}
          </div>

          {/* Locale tabs */}
          <div className="flex gap-1 border-b border-border">
            {LOCALES.map((l) => {
              const filled = (content[l]?.stem ?? '').trim().length > 0;
              return (
                <button
                  key={l}
                  onClick={() => setActiveLocale(l)}
                  className={cn(
                    'flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm uppercase',
                    activeLocale === l ? 'border-accent text-accent' : 'border-transparent text-text-tertiary',
                  )}
                >
                  {l}
                  <span className={cn('h-1.5 w-1.5 rounded-full', filled ? 'bg-success' : 'bg-text-tertiary/40')} />
                </button>
              );
            })}
          </div>

          <textarea
            value={localeContent.stem}
            onChange={(e) => setStem(e.target.value)}
            rows={4}
            placeholder={t('constructor.stemPh')}
            className="w-full rounded border border-border bg-bg-elevated p-3 font-mono text-sm"
          />

          {isChoice && (
            <div className="space-y-2">
              {(localeContent.options ?? []).map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <button onClick={() => toggleCorrect(idx)} className="text-accent" title={t('constructor.correct')}>
                    {isCorrect(idx) ? <CheckCircle2 size={20} /> : <Circle size={20} className="text-text-tertiary" />}
                  </button>
                  <input
                    value={opt}
                    onChange={(e) => setOption(idx, e.target.value)}
                    placeholder={`${t('constructor.option')} ${idx + 1}`}
                    className="h-10 flex-1 rounded-sm border border-border bg-bg-elevated px-3 text-sm"
                  />
                  <button onClick={() => removeOption(idx)} className="text-text-tertiary hover:text-error">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              <Button variant="ghost" size="sm" onClick={addOption}>
                <Plus size={16} /> {t('constructor.addOption')}
              </Button>
            </div>
          )}

          {(type === 'input' || type === 'formula') && (
            <div className="grid grid-cols-2 gap-3">
              <input
                value={correctAnswer ?? ''}
                onChange={(e) => setCorrectAnswer(e.target.value)}
                placeholder={type === 'formula' ? t('constructor.answerFormulaPh') : t('constructor.answerNumericPh')}
                className="h-11 rounded-sm border border-border bg-bg-elevated px-3 font-mono"
              />
              <input
                value={tolerance}
                onChange={(e) => setTolerance(e.target.value)}
                type="number"
                step="0.001"
                placeholder={t('constructor.tolerancePh')}
                className="h-11 rounded-sm border border-border bg-bg-elevated px-3 font-mono"
              />
            </div>
          )}

          {(type === 'dnd' || type === 'match' || type === 'graph') && (
            <p className="rounded border border-warning/30 bg-warning/10 p-3 text-sm text-warning">
              {t('constructor.interactiveNote')}
            </p>
          )}

          <textarea
            value={explanation[activeLocale]}
            onChange={(e) => setExplanation((ex) => ({ ...ex, [activeLocale]: e.target.value }))}
            rows={2}
            placeholder={t('constructor.explanationPh')}
            className="w-full rounded border border-border bg-bg-elevated p-3 text-sm"
          />
        </div>

        {/* Live preview */}
        <Card className="h-fit lg:sticky lg:top-6">
          <div className="mb-3 flex items-center gap-2">
            <Badge variant="accent">{type}</Badge>
            <Badge>{difficulty}</Badge>
          </div>
          <div className="text-lg">
            <MathRenderer>{localeContent.stem || '—'}</MathRenderer>
          </div>
          {isChoice && (
            <ul className="mt-4 space-y-2">
              {(localeContent.options ?? []).map((opt, idx) => (
                <li
                  key={idx}
                  className={cn(
                    'rounded border p-2 text-sm',
                    isCorrect(idx) ? 'border-success/40 bg-success/10' : 'border-border',
                  )}
                >
                  <MathRenderer>{opt || `${t('constructor.option')} ${idx + 1}`}</MathRenderer>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
