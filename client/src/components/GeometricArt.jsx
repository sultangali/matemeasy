import { motion } from 'motion/react';

/**
 * Decorative animated geometric composition — circles, triangles, a hexagon
 * and a large math glyph. Used on the auth split-screen. Purely decorative.
 */
export function GeometricArt() {
  return (
    <div className="mesh-bg grain relative h-full w-full overflow-hidden bg-bg-secondary" aria-hidden="true">
      {/* Giant background glyph */}
      <span className="absolute -right-8 bottom-0 z-[1] select-none font-display text-[20rem] leading-none text-accent/[0.08]">
        ∑
      </span>

      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 600" fill="none">
        <motion.circle
          cx="120"
          cy="140"
          r="60"
          stroke="var(--accent)"
          strokeWidth="2"
          fill="none"
          animate={{ y: [0, -14, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.path
          d="M260 120 L320 230 L200 230 Z"
          fill="var(--accent)"
          fillOpacity="0.12"
          stroke="var(--accent)"
          strokeWidth="2"
          animate={{ rotate: [0, 8, 0] }}
          style={{ originX: '260px', originY: '190px' }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.rect
          x="90"
          y="360"
          width="110"
          height="110"
          rx="20"
          stroke="var(--text-tertiary)"
          strokeWidth="2"
          fill="none"
          animate={{ rotate: [0, -6, 0], y: [0, 10, 0] }}
          style={{ originX: '145px', originY: '415px' }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.polygon
          points="300,360 340,383 340,427 300,450 260,427 260,383"
          fill="var(--success)"
          fillOpacity="0.12"
          stroke="var(--success)"
          strokeWidth="2"
          animate={{ scale: [1, 1.08, 1] }}
          style={{ originX: '300px', originY: '405px' }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>

      <div className="absolute bottom-10 left-10 right-10">
        <p className="font-display text-2xl font-semibold text-text-primary">MatemEasy</p>
      </div>
    </div>
  );
}
