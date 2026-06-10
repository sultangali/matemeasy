import { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { cn } from '@/lib/utils';

/**
 * Renders a string that mixes plain text with KaTeX.
 * - `$$...$$` → display math
 * - `$...$`   → inline math
 * Everything else is treated as literal text.
 */
function renderSegment(text) {
  const parts = [];
  // Split on $$...$$ first, then $...$.
  const regex = /(\$\$[^$]+\$\$|\$[^$]+\$)/g;
  let last = 0;
  let m;
  let key = 0;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) parts.push({ type: 'text', value: text.slice(last, m.index), key: key++ });
    const token = m[0];
    const display = token.startsWith('$$');
    const tex = token.replace(/^\$\$?|\$\$?$/g, '');
    try {
      const html = katex.renderToString(tex, { displayMode: display, throwOnError: false });
      parts.push({ type: 'math', html, display, key: key++ });
    } catch {
      parts.push({ type: 'text', value: token, key: key++ });
    }
    last = regex.lastIndex;
  }
  if (last < text.length) parts.push({ type: 'text', value: text.slice(last), key: key++ });
  return parts;
}

export function MathRenderer({ children, className }) {
  const text = typeof children === 'string' ? children : '';
  const parts = useMemo(() => renderSegment(text), [text]);

  return (
    <span className={cn('leading-relaxed', className)}>
      {parts.map((p) =>
        p.type === 'text' ? (
          <span key={p.key}>{p.value}</span>
        ) : (
          <span
            key={p.key}
            className={p.display ? 'my-2 block' : 'inline'}
            dangerouslySetInnerHTML={{ __html: p.html }}
          />
        ),
      )}
    </span>
  );
}
