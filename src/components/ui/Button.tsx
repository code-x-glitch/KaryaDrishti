import { forwardRef, type ButtonHTMLAttributes, type ReactNode, type MouseEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  block?: boolean;
  magnetic?: boolean;
}

const base = 'inline-flex items-center justify-center gap-2 font-medium rounded-[10px] border border-transparent transition-[background-color,border-color,color,box-shadow,transform] duration-200 select-none whitespace-nowrap disabled:opacity-55 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]';
const variants: Record<Variant, string> = {
  primary: 'bg-[var(--color-action)] text-white hover:bg-[var(--color-action-hover)] shadow-[0_1px_2px_rgba(18,59,93,0.12)] hover:shadow-[0_6px_16px_rgba(8,126,139,0.2)]',
  secondary: 'bg-[var(--color-surface)] text-[var(--color-text)] border-[var(--color-border)] hover:bg-[var(--color-surface-alt)]',
  outline: 'bg-transparent text-[var(--color-action)] border-[var(--color-action)] hover:bg-[var(--color-action-soft)]',
  ghost: 'bg-transparent text-[var(--color-text)] hover:bg-[var(--color-surface-alt)]',
  danger: 'bg-[#C44545] text-white hover:bg-[#AE3838]',
};
const sizes: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-[13px]',
  md: 'h-10 px-4 text-[14px]',
  lg: 'h-12 px-6 text-[15px]',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading, leftIcon, rightIcon, block, magnetic = false, className, children, disabled, onMouseMove, onMouseLeave, ...props },
  ref,
) {
  const reduce = useReducedMotion();
  const fine = typeof window !== 'undefined' && window.matchMedia('(pointer:fine)').matches;
  const enabled = magnetic && !reduce && fine && !disabled && !loading;

  const handleMove = (e: MouseEvent<HTMLButtonElement>) => {
    onMouseMove?.(e);
    if (!enabled) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = ((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * 6;
    const y = ((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * 6;
    el.style.transform = `translate(${x}px, ${y}px)`;
  };
  const handleLeave = (e: MouseEvent<HTMLButtonElement>) => {
    onMouseLeave?.(e);
    e.currentTarget.style.transform = '';
  };

  const Comp: any = enabled ? motion.button : 'button';
  return (
    <Comp
      ref={ref}
      className={cn(base, variants[variant], sizes[size], block && 'w-full', className)}
      disabled={disabled || loading}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      whileTap={enabled ? { scale: 0.985 } : undefined}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : leftIcon}
      <span>{children}</span>
      {!loading && rightIcon}
    </Comp>
  );
});
