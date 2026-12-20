export const motionDur = {
  micro: 0.15,
  fast: 0.2,
  base: 0.28,
  slow: 0.42,
  page: 0.32,
} as const;

export const easeOut = [0.22, 1, 0.36, 1] as const;
export const easeStandard = [0.2, 0.8, 0.2, 1] as const;

export const fadeRise = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: motionDur.slow, ease: easeOut } },
};

export const fadeIn = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: motionDur.base, ease: easeOut } },
};

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.96, y: 8 },
  show: { opacity: 1, scale: 1, y: 0, transition: { duration: motionDur.base, ease: easeOut } },
  exit: { opacity: 0, scale: 0.98, y: 6, transition: { duration: motionDur.fast, ease: easeOut } },
};

export const stagger = (delay = 0.07, start = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren: delay, delayChildren: start } },
});

export const viewportOnce = { once: true, margin: '-60px' as const };
