import { MathRenderer } from '@/components/math/MathRenderer';

const PALETTE = ['x', 'y', '+', '-', '*', '/', '^', '(', ')', '=', '√', 'π'];
const TOKEN_MAP = { '√': 'sqrt(', π: 'pi' };

/**
 * Lightweight block/symbol formula editor. Tapping palette tokens appends to
 * the expression; a live KaTeX preview shows the rendered formula.
 * response: the expression string (graded by mathjs on the server).
 */
export function FormulaBuilder({ value, onChange }) {
  const expr = value ?? '';
  const append = (tok) => onChange(expr + (TOKEN_MAP[tok] ?? tok));

  return (
    <div className="space-y-3">
      <input
        value={expr}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Собери выражение…"
        className="h-12 w-full rounded border border-border bg-bg-elevated px-3 font-mono text-lg focus-visible:border-accent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
      />
      <div className="flex flex-wrap gap-2">
        {PALETTE.map((tok) => (
          <button
            key={tok}
            onClick={() => append(tok)}
            className="h-10 min-w-10 rounded border border-border bg-bg-secondary px-3 font-mono transition-colors hover:border-accent hover:text-accent active:scale-95"
          >
            {tok}
          </button>
        ))}
        <button
          onClick={() => onChange(expr.slice(0, -1))}
          className="h-10 rounded border border-border bg-bg-secondary px-3 text-sm hover:border-error hover:text-error"
        >
          ⌫
        </button>
      </div>
      {expr && (
        <div className="rounded-lg bg-bg-elevated p-3 text-lg">
          <MathRenderer>{`$${expr}$`}</MathRenderer>
        </div>
      )}
    </div>
  );
}
