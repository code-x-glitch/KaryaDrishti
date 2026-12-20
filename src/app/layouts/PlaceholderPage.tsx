import { Card } from '@/components/ui';
import { Construction } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

interface Props {
  title: string;
  description: string;
  children?: React.ReactNode;
}

export function PlaceholderPage({ title, description, children }: Props) {
  const reduce = useReducedMotion();
  const anim = (d = 0) => reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.38, delay: d, ease: [0.22, 1, 0.36, 1] as const } };
  return (
    <div className="space-y-6">
      <motion.div {...anim(0)}>
        <p className="section-kicker mb-3">Phase 1 foundation</p>
        <h1 className="page-title">{title}</h1>
        <p className="mt-3 text-[15px] sm:text-[16px] text-[var(--color-text-muted)] max-w-[760px] leading-[1.8]">{description}</p>
      </motion.div>
      {children ? <motion.div {...anim(0.06)}>{children}</motion.div> : (
        <motion.div {...anim(0.06)}>
          <Card className="flex flex-col items-center justify-center py-16 sm:py-20 text-center border-dashed">
            <div className="h-14 w-14 rounded-[16px] bg-[var(--color-action-soft)] text-[var(--color-action)] flex items-center justify-center mb-5 ring-1 ring-[rgba(8,126,139,0.08)]">
              <Construction className="h-6 w-6" />
            </div>
            <h2 className="text-[20px] font-semibold text-[var(--color-text)] tracking-[-0.01em]">Visual foundation only</h2>
            <p className="mt-3 text-[14px] text-[var(--color-text-muted)] max-w-[460px] leading-[1.75]">
              This screen is a Phase 1 layout placeholder. The real workflow, data, and permissions will be implemented in a later phase.
            </p>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
