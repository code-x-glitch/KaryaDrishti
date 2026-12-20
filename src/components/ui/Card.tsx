import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hover?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const pads = { none: '', sm: 'p-4', md: 'p-5 sm:p-6', lg: 'p-6 sm:p-8' };

export function Card({ children, hover, padding = 'md', className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[14px] shadow-[var(--shadow-sm)]',
        hover && 'transition-all duration-200 hover:shadow-[var(--shadow-md)] hover:-translate-y-[2px] hover:border-[color-mix(in_srgb,var(--color-action)_25%,var(--color-border))]',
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
        {icon && <div className="mt-0.5 text-[var(--color-action)] shrink-0">{icon}</div>}
        <div className="min-w-0">
          <h3 className="text-[17px] font-semibold text-[var(--color-text)] leading-tight">{title}</h3>
          {subtitle && <p className="text-[13px] text-[var(--color-text-muted)] mt-1.5 leading-relaxed">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
