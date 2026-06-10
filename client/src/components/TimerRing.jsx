import { useEffect, useState } from 'react';

/**
 * Circular countdown timer. Colour shifts green → yellow → red as time runs
 * out. Calls onExpire once when it hits zero.
 */
export function TimerRing({ expiresAt, onExpire, size = 56 }) {
  const [remaining, setRemaining] = useState(() => secsLeft(expiresAt));

  useEffect(() => {
    if (!expiresAt) return undefined;
    const id = setInterval(() => {
      const left = secsLeft(expiresAt);
      setRemaining(left);
      if (left <= 0) {
        clearInterval(id);
        onExpire?.();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [expiresAt, onExpire]);

  if (!expiresAt) return null;

  const total = Math.max(remaining, 0);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  // We don't know the original duration; ring reflects last 5 min visually.
  const frac = Math.min(total / 300, 1);
  const r = size / 2 - 4;
  const circ = 2 * Math.PI * r;
  const color = total > 120 ? 'var(--success)' : total > 30 ? 'var(--warning)' : 'var(--error)';

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border)" strokeWidth="4" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - frac)}
          style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.3s' }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-mono text-xs font-medium">
        {mins}:{String(secs).padStart(2, '0')}
      </span>
    </div>
  );
}

function secsLeft(expiresAt) {
  if (!expiresAt) return 0;
  return Math.max(0, Math.round((new Date(expiresAt).getTime() - Date.now()) / 1000));
}
