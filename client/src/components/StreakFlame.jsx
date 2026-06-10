import { Flame } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

/** Animated streak flame; intensity scales with the streak length. */
export function StreakFlame({ count = 0, size = 20 }) {
  const hot = count >= 7;
  return (
    <span className="inline-flex items-center gap-1">
      <motion.span
        animate={count > 0 ? { scale: [1, 1.15, 1] } : {}}
        transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
        className={cn(count === 0 ? 'text-text-tertiary' : hot ? 'text-error' : 'text-warning')}
      >
        <Flame size={size} fill={count > 0 ? 'currentColor' : 'none'} />
      </motion.span>
      <span className="font-mono text-sm font-semibold">{count}</span>
    </span>
  );
}
