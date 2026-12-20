import { forwardRef, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';

interface Option { value: string; label: string; }
interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
  options: Option[];
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, hint, error, options, placeholder, className, id, required, ...props }, ref,
) {
  const inputId = id || (label ? label.toLowerCase().replace(/[^a-z0-9]+/g, '-') : undefined);
  const describedBy = [error ? `${inputId}-error` : null, !error && hint ? `${inputId}-hint` : null].filter(Boolean).join(' ') || undefined;
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="block text-[13px] font-medium text-[var(--color-text)] mb-1.5">
          {label} {required && <span className="text-[#C44545]">*</span>}
        </label>
      )}
      <div className="relative">
        <select
          ref={ref}
          id={inputId}
          required={required}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={cn(
            'w-full h-10 px-3.5 pr-10 rounded-[10px] border bg-[var(--color-surface)] text-[14px] text-[var(--color-text)] appearance-none transition-colors',
            'border-[var(--color-border)] hover:border-[#9fb3c5] focus:border-[var(--color-action)] focus:outline-none focus:ring-2 focus:ring-[var(--color-action-soft)]',
            error && 'border-[#C44545]',
            className,
          )}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)] pointer-events-none" />
      </div>
      {error && <p id={`${inputId}-error`} className="mt-1.5 text-[12px] text-[#C44545]">{error}</p>}
      {!error && hint && <p id={`${inputId}-hint`} className="mt-1.5 text-[12px] text-[var(--color-text-muted)]">{hint}</p>}
    </div>
  );
});
