export const motionDur = {
  fast: 0.18,
  base: 0.24,
  slow: 0.36,
  page: 0.32,
} as const;

export const easeOut = [0.22, 1, 0.36, 1] as const;

export const fadeRise = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: motionDur.slow, ease: easeOut } },
};

export const stagger = (delay = 0.06) => ({ show: { transition: { staggerChildren: delay } } });
