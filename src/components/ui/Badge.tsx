import type { ReactNode } from 'react';
import * as Icons from 'lucide-react';
import { cn } from '@/lib/cn';
import { statusMeta } from '@/lib/status';
import type { StatusTone } from '@/types';

export function StatusBadge({ tone, label, showIcon = true, className }: { tone: StatusTone; label?: string; showIcon?: boolean; className?: string }) {
  const meta = statusMeta[tone];
  const Icon = (Icons as unknown as Record<string, React.ComponentType<{ className?: string }>>)[meta.icon] || Icons.Circle;
  return (
    <span
      className={cn('inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium leading-tight', className)}
      style={{ color: meta.color, backgroundColor: meta.bg }}
    >
      {showIcon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      <span className="min-w-0 break-words">{label || meta.label}</span>
    </span>
  );
}

export function CountBadge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#C44545] text-white text-[11px] font-semibold leading-none">
      {children}
    </span>
  );
}
