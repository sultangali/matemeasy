import { MathRenderer } from '@/components/math/MathRenderer';
import { cn } from '@/lib/utils';

/**
 * Renders a question's input UI for a given type and reports changes via
 * onChange(response). Phase 6 plugs richer editors in for dnd/match/graph.
 */
export function QuestionView({ question, value, onChange }) {
  const { type, content } = question;
  const options = content?.options ?? [];

  if (type === 'mcq') {
    return (
      <div className="space-y-2">
        {options.map((opt, idx) => (
          <Choice
            key={idx}
            selected={value === idx}
            onClick={() => onChange(idx)}
            label={opt}
            shape="circle"
          />
        ))}
      </div>
    );
  }

  if (type === 'multi') {
    const arr = Array.isArray(value) ? value : [];
    return (
      <div className="space-y-2">
        {options.map((opt, idx) => (
          <Choice
            key={idx}
            selected={arr.includes(idx)}
            onClick={() => onChange(arr.includes(idx) ? arr.filter((i) => i !== idx) : [...arr, idx])}
            label={opt}
            shape="square"
          />
        ))}
      </div>
    );
  }

  if (type === 'formula') {
    return <FormulaBuilder value={value} onChange={onChange} />;
  }

  if (type === 'input') {
    return (
      <div className="flex items-center gap-2">
        <input
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="…"
          inputMode="decimal"
          className="h-14 w-full max-w-xs rounded border border-border bg-bg-elevated px-4 font-mono text-lg focus-visible:border-accent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
        />
        {content?.unit && <span className="text-text-secondary">{content.unit}</span>}
      </div>
    );
  }

  // dnd / match / graph — interactive editors (Phase 6).
  return <InteractiveQuestion question={question} value={value} onChange={onChange} />;
}

function Choice({ selected, onClick, label, shape }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-3 rounded-lg border p-4 text-left transition-all',
        selected ? 'border-accent bg-accent/10 shadow-accent' : 'border-border hover:border-accent/40',
      )}
    >
      <span
        className={cn(
          'flex h-5 w-5 shrink-0 items-center justify-center border',
          shape === 'circle' ? 'rounded-full' : 'rounded-sm',
          selected ? 'border-accent bg-accent' : 'border-text-tertiary',
        )}
      >
        {selected && <span className="h-2 w-2 rounded-full bg-accent-fg" />}
      </span>
      <MathRenderer>{label}</MathRenderer>
    </button>
  );
}

import { InteractiveQuestion } from './InteractiveQuestion';
import { FormulaBuilder } from './FormulaBuilder';
