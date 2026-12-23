import { motion, useReducedMotion } from 'framer-motion';
import { EmptyState } from '@/components/shared/EmptyState';

interface Props {
  title: string;
  description: string;
  children?: React.ReactNode;
}

/** Shared dashboard page shell. Pages without records receive a neutral empty state, never demo content. */
export function PlaceholderPage({ title, description, children }: Props) {
  const reduce = useReducedMotion();
  const anim = (d = 0) => reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.38, delay: d, ease: [0.22, 1, 0.36, 1] as const } };
  return (
    <div className="space-y-6">
      <motion.div {...anim(0)}>
        <p className="section-kicker mb-3">Workspace</p>
        <h1 className="page-title">{title}</h1>
        <p className="mt-3 max-w-[760px] text-[15px] leading-[1.8] text-[var(--color-text-muted)]">{description}</p>
      </motion.div>
      {children ? <motion.div {...anim(0.06)}>{children}</motion.div> : (
        <motion.div {...anim(0.06)} className="rounded-[18px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)]">
          <EmptyState title={`No ${title.toLowerCase()} to display`} description="There are currently no records available in this section." />
        </motion.div>
      )}
    </div>
  );
}
