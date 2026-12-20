import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hover?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const pads = { none: '', sm: 'p-4', md: 'p-5 sm:p-6', lg: 'p-6 sm:p-7' };

export function Card({ children, hover, padding = 'md', className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[18px] shadow-[var(--shadow-sm)]',
        hover && 'transition-all duration-250 hover:shadow-[var(--shadow-md)] hover:-translate-y-[2px] hover:border-[color-mix(in_srgb,var(--color-action)_22%,var(--color-border))]',
        pads[padding],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, icon }: { title: string; subtitle?: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-5">
      <div className="flex items-start gap-3 min-w-0">
        {icon && <div className="mt-0.5 h-10 w-10 rounded-[10px] bg-[var(--color-action-soft)] text-[var(--color-action)] flex items-center justify-center shrink-0">{icon}</div>}
        <div className="min-w-0">
          <h3 className="text-[18px] font-semibold text-[var(--color-text)] leading-tight tracking-[-0.01em]">{title}</h3>
          {subtitle && <p className="text-[13px] text-[var(--color-text-muted)] mt-1.5 leading-relaxed">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
