import { cn } from '@/lib/utils';

/** Surface card. Rounded-xl (28px), layered shadow, lifts on hover when interactive. */
export function Card({ className, interactive = false, ...props }) {
  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-bg-elevated p-7 shadow-sm',
        interactive &&
          'cursor-pointer transition-all duration-300 ease-out hover:-translate-y-1 hover:border-accent/30 hover:shadow-lg',
        className,
      )}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }) {
  return <h3 className={cn('font-display text-xl font-semibold tracking-tight', className)} {...props} />;
}

export function CardBody({ className, ...props }) {
  return <p className={cn('mt-2 leading-relaxed text-text-secondary', className)} {...props} />;
}
