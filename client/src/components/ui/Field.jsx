import { useId } from 'react';
import { cn } from '@/lib/utils';

/** Input with a floating label that animates up when filled/focused. */
export function Field({ label, type = 'text', error, className, ...props }) {
  const id = useId();
  return (
    <div className={cn('relative', className)}>
      <input
        id={id}
        type={type}
        placeholder=" "
        className={cn(
          'peer h-14 w-full rounded-md border bg-bg-elevated px-4 pt-5 text-text-primary shadow-sm',
          'transition-all duration-200 focus-visible:outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30',
          error ? 'border-error' : 'border-border-strong',
        )}
        {...props}
      />
      <label
        htmlFor={id}
        className={cn(
          'pointer-events-none absolute left-4 top-4 text-text-tertiary transition-all duration-200',
          'peer-focus:top-2 peer-focus:text-xs peer-focus:font-medium peer-focus:text-accent',
          'peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:text-xs',
        )}
      >
        {label}
      </label>
      {error && <p className="mt-1.5 text-xs text-error">{error}</p>}
    </div>
  );
}
