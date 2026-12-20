import type { ReactNode } from 'react';
import { Card } from '@/components/ui';
import { cn } from '@/lib/cn';

interface StatCardProps {
  label: string;
  value: string;
  change?: string;
  icon: ReactNode;
  tone?: 'teal' | 'navy' | 'amber' | 'neutral';
  note?: string;
}

const tones = {
  teal: 'bg-[rgba(8,126,139,0.1)] text-[var(--color-teal)]',
  navy: 'bg-[rgba(18,59,93,0.1)] text-[var(--color-navy)] dark:bg-[rgba(66,183,165,0.12)] dark:text-[var(--color-aqua)]',
  amber: 'bg-[rgba(230,162,60,0.14)] text-[#B7791F]',
  neutral: 'bg-[var(--color-surface-alt)] text-[var(--color-text-muted)]',
};

export function StatCard({ label, value, change, icon, tone = 'teal', note }: StatCardProps) {
  return (
    <Card padding="md" className="h-full">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-[var(--color-text-muted)]">{label}</p>
          <p className="mt-2 text-[28px] font-bold text-[var(--color-text)] tracking-[-0.01em] leading-none">{value}</p>
          {change && <p className="mt-2 text-[12px] text-[var(--color-text-muted)]">{change}</p>}
          {note && <p className="mt-2 text-[11px] text-[var(--color-text-muted)] italic">{note}</p>}
        </div>
        <div className={cn('h-10 w-10 rounded-[10px] flex items-center justify-center shrink-0', tones[tone])}>
          {icon}
        </div>
      </div>
    </Card>
  );
}
