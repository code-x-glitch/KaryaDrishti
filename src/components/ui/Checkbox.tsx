import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  hint?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, hint, className, id, ...props }, ref,
) {
  const inputId = id || label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return (
    <label htmlFor={inputId} className={cn('inline-flex items-start gap-3 cursor-pointer', className)}>
      <input
        ref={ref}
        id={inputId}
        type="checkbox"
        className="mt-0.5 h-4 w-4 rounded border-[var(--color-border)] text-[var(--color-action)] accent-[var(--color-action)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]"
        {...props}
      />
      <span className="min-w-0">
        <span className="block text-[14px] text-[var(--color-text)] leading-snug">{label}</span>
        {hint && <span className="block text-[12px] text-[var(--color-text-muted)] mt-0.5">{hint}</span>}
      </span>
    </label>
  );
});
