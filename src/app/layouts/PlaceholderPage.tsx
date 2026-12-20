import { Card } from '@/components/ui';
import { Construction } from 'lucide-react';

interface Props {
  title: string;
  description: string;
  children?: React.ReactNode;
}

export function PlaceholderPage({ title, description, children }: Props) {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--color-action)] mb-2">Phase 1 foundation</p>
        <h1 className="text-[30px] sm:text-[34px] font-bold text-[var(--color-text)] tracking-[-0.01em]">{title}</h1>
        <p className="mt-2 text-[15px] text-[var(--color-text-muted)] max-w-[720px] leading-relaxed">{description}</p>
      </div>
      {children || (
        <Card className="flex flex-col items-center justify-center py-16 text-center">
          <div className="h-12 w-12 rounded-[12px] bg-[var(--color-action-soft)] text-[var(--color-action)] flex items-center justify-center mb-4">
            <Construction className="h-6 w-6" />
          </div>
          <h2 className="text-[17px] font-semibold text-[var(--color-text)]">Visual foundation only</h2>
          <p className="mt-2 text-[14px] text-[var(--color-text-muted)] max-w-[440px] leading-relaxed">
            This screen is a Phase 1 layout placeholder. The real workflow, data, and permissions will be implemented in a later phase.
          </p>
        </Card>
      )}
    </div>
  );
}
