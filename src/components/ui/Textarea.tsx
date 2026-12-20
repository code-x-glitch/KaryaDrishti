import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hint, error, className, id, required, ...props }, ref,
) {
  const inputId = id || (label ? label.toLowerCase().replace(/[^a-z0-9]+/g, '-') : undefined);
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="block text-[13px] font-medium text-[var(--color-text)] mb-1.5">
          {label} {required && <span className="text-[#C44545]">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        id={inputId}
        required={required}
        aria-invalid={!!error}
        className={cn(
          'w-full min-h-[110px] px-3.5 py-2.5 rounded-[10px] border bg-[var(--color-surface)] text-[14px] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/70 transition-colors resize-y',
          'border-[var(--color-border)] hover:border-[#9fb3c5] focus:border-[var(--color-action)] focus:outline-none focus:ring-2 focus:ring-[var(--color-action-soft)]',
          error && 'border-[#C44545]',
          className,
        )}
        {...props}
      />
      {error && <p className="mt-1.5 text-[12px] text-[#C44545]">{error}</p>}
      {!error && hint && <p className="mt-1.5 text-[12px] text-[var(--color-text-muted)]">{hint}</p>}
    </div>
  );
});
