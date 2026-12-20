import { useRef, useState, type ReactNode, type MouseEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export function Magnetic({ children, strength = 10, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [xy, setXy] = useState({ x: 0, y: 0 });
  const fine = typeof window !== 'undefined' && window.matchMedia('(pointer:fine)').matches;

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reduce || !fine || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const y = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    setXy({ x: x * strength, y: y * strength });
  };
  const reset = () => setXy({ x: 0, y: 0 });

  if (reduce || !fine) return <div className={className} style={{ display: 'inline-block' }}>{children}</div>;

  return (
    <motion.div
      ref={ref}
      className={className}
      onMouseMove={onMove}
      onMouseLeave={reset}
      animate={{ x: xy.x, y: xy.y }}
      transition={{ type: 'spring', stiffness: 260, damping: 18, mass: 0.2 }}
      style={{ display: 'inline-block' }}
    >
      {children}
    </motion.div>
  );
}
