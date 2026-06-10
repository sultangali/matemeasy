/**
 * GitHub-style activity heatmap for the last ~17 weeks.
 * data: [{ date: 'YYYY-MM-DD', count }]
 */
export function ActivityHeatmap({ data = [] }) {
  const counts = new Map(data.map((d) => [d.date, d.count]));
  const days = [];
  const today = new Date();
  for (let i = 118; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push({ key, count: counts.get(key) ?? 0 });
  }
  // Group into weeks (columns of 7).
  const weeks = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));

  const shade = (c) =>
    c === 0 ? 'var(--bg-elevated)' : c < 2 ? 'var(--accent)' : c < 4 ? 'var(--accent)' : 'var(--accent)';
  const opacity = (c) => (c === 0 ? 1 : Math.min(0.3 + c * 0.2, 1));

  return (
    <div className="flex gap-1 overflow-x-auto">
      {weeks.map((week, wi) => (
        <div key={wi} className="flex flex-col gap-1">
          {week.map((d) => (
            <div
              key={d.key}
              title={`${d.key}: ${d.count}`}
              className="h-3 w-3 rounded-sm border border-border"
              style={{ backgroundColor: shade(d.count), opacity: opacity(d.count) }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
