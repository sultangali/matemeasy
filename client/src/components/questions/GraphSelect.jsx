import { MathRenderer } from '@/components/math/MathRenderer';
import { cn } from '@/lib/utils';

/**
 * Graph selection — pick the plot matching the function.
 * content.graphs: [{ id, points: [[x,y],...], label? }]; response: id.
 */
export function GraphSelect({ question, value, onChange }) {
  const graphs = question.content?.graphs ?? [];
  return (
    <div className="grid grid-cols-2 gap-4">
      {graphs.map((g) => (
        <button
          key={g.id}
          onClick={() => onChange(g.id)}
          className={cn(
            'group rounded-lg border p-2 transition-all',
            value === g.id ? 'border-accent bg-accent/10 shadow-accent' : 'border-border hover:border-accent/40',
          )}
        >
          <GraphMini points={g.points} active={value === g.id} />
          {g.label && (
            <p className="mt-1 text-center text-sm">
              <MathRenderer>{g.label}</MathRenderer>
            </p>
          )}
        </button>
      ))}
    </div>
  );
}

/** Tiny line plot over a fixed [-5,5] x [-5,5] view box. */
function GraphMini({ points = [], active }) {
  const W = 160;
  const H = 120;
  const sx = (x) => ((x + 5) / 10) * W;
  const sy = (y) => H - ((y + 5) / 10) * H;
  const d = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      {/* axes */}
      <line x1={sx(-5)} y1={sy(0)} x2={sx(5)} y2={sy(0)} stroke="var(--border)" strokeWidth="1" />
      <line x1={sx(0)} y1={sy(-5)} x2={sx(0)} y2={sy(5)} stroke="var(--border)" strokeWidth="1" />
      <path d={d} fill="none" stroke={active ? 'var(--accent)' : 'var(--text-secondary)'} strokeWidth="2" />
    </svg>
  );
}
