import { useMemo, useRef, useState, useLayoutEffect } from 'react';
import { MathRenderer } from '@/components/math/MathRenderer';
import { cn } from '@/lib/utils';

// Stable empty reference so the "no answer yet" case doesn't create a new
// array every render (which would retrigger the layout effect → infinite loop).
const EMPTY_PAIRS = [];

/**
 * Matching — connect each left item to a right item. Lines are drawn as SVG
 * overlays. content.left/right: [{ id, label }]; response: [[leftId, rightId]].
 */
export function Matching({ question, value, onChange }) {
  const left = question.content?.left ?? [];
  const right = question.content?.right ?? [];
  const pairs = useMemo(() => (Array.isArray(value) ? value : EMPTY_PAIRS), [value]);
  const [activeLeft, setActiveLeft] = useState(null);
  const containerRef = useRef(null);
  const leftRefs = useRef({});
  const rightRefs = useRef({});
  const [lines, setLines] = useState([]);

  const pairFor = (lid) => pairs.find(([l]) => l === lid);

  const pick = (side, id) => {
    if (side === 'left') {
      setActiveLeft(id);
    } else if (activeLeft != null) {
      const next = pairs.filter(([l, r]) => l !== activeLeft && r !== id);
      next.push([activeLeft, id]);
      onChange(next);
      setActiveLeft(null);
    }
  };

  // Recompute connector geometry whenever pairs change.
  useLayoutEffect(() => {
    const box = containerRef.current?.getBoundingClientRect();
    if (!box) return;
    setLines(
      pairs
        .map(([lid, rid]) => {
          const l = leftRefs.current[lid]?.getBoundingClientRect();
          const r = rightRefs.current[rid]?.getBoundingClientRect();
          if (!l || !r) return null;
          return {
            x1: l.right - box.left,
            y1: l.top + l.height / 2 - box.top,
            x2: r.left - box.left,
            y2: r.top + r.height / 2 - box.top,
            key: `${lid}-${rid}`,
          };
        })
        .filter(Boolean),
    );
  }, [pairs]);

  return (
    <div ref={containerRef} className="relative grid grid-cols-2 gap-12">
      <svg className="pointer-events-none absolute inset-0 h-full w-full">
        {lines.map((ln) => (
          <line
            key={ln.key}
            x1={ln.x1}
            y1={ln.y1}
            x2={ln.x2}
            y2={ln.y2}
            stroke="var(--accent)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        ))}
      </svg>

      <div className="space-y-2">
        {left.map((it) => (
          <button
            key={it.id}
            ref={(el) => (leftRefs.current[it.id] = el)}
            onClick={() => pick('left', it.id)}
            className={cn(
              'flex w-full items-center justify-between rounded-lg border p-3 text-left transition-colors',
              activeLeft === it.id
                ? 'border-accent bg-accent/10'
                : pairFor(it.id)
                  ? 'border-success/40'
                  : 'border-border hover:border-accent/40',
            )}
          >
            <MathRenderer>{it.label}</MathRenderer>
            <span className="h-2 w-2 rounded-full bg-accent" />
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {right.map((it) => (
          <button
            key={it.id}
            ref={(el) => (rightRefs.current[it.id] = el)}
            onClick={() => pick('right', it.id)}
            className={cn(
              'flex w-full items-center gap-2 rounded-lg border p-3 text-left transition-colors',
              pairs.some(([, r]) => r === it.id)
                ? 'border-success/40'
                : 'border-border hover:border-accent/40',
            )}
          >
            <span className="h-2 w-2 rounded-full bg-accent" />
            <MathRenderer>{it.label}</MathRenderer>
          </button>
        ))}
      </div>
    </div>
  );
}
