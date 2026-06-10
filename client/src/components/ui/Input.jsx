import { cn } from '@/lib/utils';

/** Text input. */
export function Input({ className, ...props }) {
  return (
    <input
      className={cn(
        'h-12 w-full rounded-md border border-border-strong bg-bg-elevated px-4 text-text-primary shadow-sm',
        'placeholder:text-text-tertiary',
        'transition-all focus-visible:outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30',
        className,
      )}
      {...props}
    />
  );
}
