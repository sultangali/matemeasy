import { cn } from '@/lib/utils';

const VARIANTS = {
  neutral: 'bg-bg-secondary text-text-secondary border-border',
  accent: 'bg-accent-soft text-accent border-transparent',
  success: 'bg-success-soft text-success border-transparent',
  warning: 'bg-warning-soft text-warning border-transparent',
  error: 'bg-error-soft text-error border-transparent',
};

/** Small status pill. */
export function Badge({ variant = 'neutral', className, ...props }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-tight',
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  );
}
