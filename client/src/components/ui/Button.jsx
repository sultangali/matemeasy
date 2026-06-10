import { cn } from '@/lib/utils';

const VARIANTS = {
  primary:
    'bg-accent text-accent-fg shadow-accent hover:bg-accent-hover hover:-translate-y-0.5 active:translate-y-0',
  secondary:
    'bg-bg-elevated text-text-primary border border-border-strong shadow-sm hover:border-accent/50 hover:-translate-y-0.5',
  ghost: 'bg-transparent text-text-secondary hover:bg-bg-secondary hover:text-text-primary',
  outline:
    'bg-transparent border border-accent text-accent hover:bg-accent hover:text-accent-fg hover:-translate-y-0.5',
  soft: 'bg-accent-soft text-accent hover:brightness-95',
};

const SIZES = {
  sm: 'h-10 px-4 text-sm gap-1.5',
  md: 'h-12 px-6 text-sm gap-2',
  lg: 'h-14 px-8 text-base gap-2.5',
};

/** Branded button. Pill-rounded, soft accent shadow, lifts on hover. */
export function Button({ variant = 'primary', size = 'md', className, ...props }) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-lg font-semibold tracking-tight',
        'transition-all duration-200 ease-out will-change-transform',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary',
        'disabled:pointer-events-none disabled:opacity-50',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    />
  );
}
