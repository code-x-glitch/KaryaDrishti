import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightSlot?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, leftIcon, rightSlot, className, id, required, ...props }, ref,
) {
  const inputId = id || (label ? label.toLowerCase().replace(/[^a-z0-9]+/g, '-') : undefined);
  const describedBy = [error ? `${inputId}-error` : null, hint ? `${inputId}-hint` : null].filter(Boolean).join(' ') || undefined;
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="block text-[13px] font-medium text-[var(--color-text)] mb-1.5">
          {label} {required && <span className="text-[#C44545]" aria-hidden="true">*</span>}
        </label>
      )}
      <div className="relative">
        {leftIcon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] pointer-events-none">{leftIcon}</span>}
        <input
          ref={ref}
          id={inputId}
          required={required}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={cn(
            'w-full h-10 px-3.5 rounded-[10px] border bg-[var(--color-surface)] text-[14px] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/70 transition-colors',
            'border-[var(--color-border)] hover:border-[#9fb3c5] focus:border-[var(--color-action)] focus:outline-none focus:ring-2 focus:ring-[var(--color-action-soft)]',
            'disabled:bg-[var(--color-surface-alt)] disabled:text-[var(--color-text-muted)] disabled:cursor-not-allowed',
            error && 'border-[#C44545] focus:border-[#C44545] focus:ring-[rgba(196,69,69,0.12)]',
            Boolean(leftIcon) && 'pl-10',
            Boolean(rightSlot) && 'pr-10',
            className,
          )}
          {...props}
        />
        {rightSlot && <span className="absolute right-2 top-1/2 -translate-y-1/2">{rightSlot}</span>}
      </div>
      {error && <p id={`${inputId}-error`} className="mt-1.5 text-[12px] text-[#C44545]">{error}</p>}
      {!error && hint && <p id={`${inputId}-hint`} className="mt-1.5 text-[12px] text-[var(--color-text-muted)]">{hint}</p>}
    </div>
  );
});
