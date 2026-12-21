import { useId, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import {
  ArrowRight, MapPin, ClipboardCheck, ShieldCheck, Clock,
  Building2, AlertTriangle, CheckCircle2, Users, ChevronDown, CalendarDays,
  MessageSquarePlus, Phone, Mail, CircleDot, Search, Sparkles,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button, Card, StatusBadge } from '@/components/ui';
import { cn } from '@/lib/cn';
import { easeOut, motionDur } from '@/lib/motion';

const EASE = easeOut;

function Reveal({ children, className, delay = 0, y = 20 }: { children: ReactNode; className?: string; delay?: number; y?: number }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: motionDur.slow, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

export function HomePage() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const heroFade = useTransform(scrollYProgress, [0, 0.8], [1, 0.55]);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const fine = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(pointer:fine)').matches;

  const onHeroMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reduce || !fine) return;
    const r = e.currentTarget.getBoundingClientRect();
    setPointer({
      x: (e.clientX - (r.left + r.width / 2)) / (r.width / 2),
      y: (e.clientY - (r.top + r.height / 2)) / (r.height / 2),
    });
  };
  const onHeroLeave = () => setPointer({ x: 0, y: 0 });

  const stats = [
    { label: 'Reports tracked', value: '—', note: 'Live data in a later phase', icon: <ClipboardCheck className="h-5 w-5" />, tone: 'teal' as const },
    { label: 'Issues resolved', value: '—', note: 'Live data in a later phase', icon: <CheckCircle2 className="h-5 w-5" />, tone: 'navy' as const },
    { label: 'Assets monitored', value: '—', note: 'Live data in a later phase', icon: <Building2 className="h-5 w-5" />, tone: 'amber' as const },
    { label: 'Avg. response', value: '—', note: 'Live data in a later phase', icon: <Clock className="h-5 w-5" />, tone: 'aqua' as const },
  ];

  const toneStyles = {
    teal: 'bg-[rgba(8,126,139,0.1)] text-[var(--color-teal)]',
    navy: 'bg-[rgba(18,59,93,0.08)] text-[var(--color-navy)] dark:bg-[rgba(66,183,165,0.12)] dark:text-[var(--color-aqua)]',
    amber: 'bg-[rgba(230,162,60,0.12)] text-[#B7791F] dark:text-[#E6A23C]',
    aqua: 'bg-[rgba(66,183,165,0.12)] text-[#2E9B8A] dark:text-[#42B7A5]',
  };

  return (
    <div className="overflow-x-clip">
      {/* Hero */}
      <section ref={heroRef} onMouseMove={onHeroMove} onMouseLeave={onHeroLeave} className="relative overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-bg)]">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute inset-0 bg-grid-pattern opacity-70" />
          <motion.div style={reduce ? undefined : { y: heroY }} className="absolute inset-0">
            <div className="absolute -top-28 right-[-6%] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(66,183,165,0.22),transparent_68%)]" />
            <div className="absolute top-[20%] left-[-8%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(8,126,139,0.14),transparent_72%)]" />
            <div className="absolute bottom-[-8%] right-[28%] h-[320px] w-[320px] rounded-full bg-[radial-gradient(circle,rgba(230,162,60,0.12),transparent_72%)]" />
          </motion.div>
          <svg className="absolute top-16 right-[8%] w-[220px] h-[120px] text-[var(--color-border)] opacity-60 hidden xl:block" viewBox="0 0 220 120" fill="none">
            <path d="M10 100 C 40 60, 80 60, 110 78 S 180 110, 210 50" stroke="currentColor" strokeWidth="1.2" strokeDasharray="5 6" />
            <circle cx="110" cy="78" r="4" fill="var(--color-teal)" fillOpacity="0.35" />
            <circle cx="210" cy="50" r="4" fill="var(--color-amber)" fillOpacity="0.4" />
          </svg>
        </div>

        <motion.div style={reduce ? undefined : { opacity: heroFade }} className="container-wide relative py-14 sm:py-18 lg:py-24">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            <div className="lg:col-span-6 xl:col-span-6">
              <motion.div initial={reduce ? false : 'hidden'} animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } } }}>
                <motion.div variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } } }}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--color-surface)]/90 border border-[var(--color-border)] text-[12px] font-medium text-[var(--color-text-muted)] shadow-[var(--shadow-sm)] mb-7">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-[var(--color-teal)] opacity-60 animate-ping" style={{ animationDuration: '2.4s' }} />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--color-teal)]" />
                  </span>
                  {t('home.heroNote')}
                </motion.div>

                <motion.p variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } } }}
                  className="section-kicker mb-5">Public infrastructure, clearly managed</motion.p>

                <motion.h1 variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } } }}
                  className="text-[38px] sm:text-[48px] xl:text-[58px] font-bold leading-[1.06] tracking-[-0.03em] text-[var(--color-text)] max-w-[680px]">
                  <span className="block">A clearer vision for</span>
                  <span className="block text-[var(--color-action)]">better public infrastructure.</span>
                </motion.h1>

                <motion.p variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } }}
                  className="mt-6 text-[17px] sm:text-[18px] text-[var(--color-text-muted)] leading-[1.8] max-w-[580px]">
                  {t('home.heroBody')}
                </motion.p>

                <motion.div variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } }}
                  className="mt-9 flex flex-wrap items-center gap-4">
                  <Link to="/register">
                    <Button size="lg" magnetic leftIcon={<Sparkles className="h-4 w-4" />} rightIcon={<ArrowRight className="h-4 w-4" />}>
                      {t('common.reportIssue')}
                    </Button>
                  </Link>
                  <Link to="/track-report">
                    <Button size="lg" variant="secondary" magnetic leftIcon={<Search className="h-4 w-4" />}>
                      {t('common.trackReport')}
                    </Button>
                  </Link>
                </motion.div>

                <motion.div variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } }}
                  className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-[13px] text-[var(--color-text-muted)]">
                  {['Transparent status tracking', 'Role-based coordination', 'Public accountability'].map((item) => (
                    <span key={item} className="inline-flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[var(--color-aqua)]" />
                      {item}
                    </span>
                  ))}
                </motion.div>

                <motion.p variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.5, ease: EASE } } }}
                  className="mt-5 text-[12px] text-[var(--color-text-muted)] max-w-[520px] leading-relaxed">
                  "Report an Issue" opens the registration/login entry in Phase 1 (workflow connected later).
                </motion.p>
              </motion.div>
            </div>

            {/* Hero visual */}
            <motion.div
              className="lg:col-span-6 xl:col-span-6 relative"
              initial={reduce ? false : { opacity: 0, y: 24, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.15 }}
            >
              <motion.div
                className="relative"
                animate={reduce ? undefined : { x: pointer.x * -10, y: pointer.y * -8 }}
                transition={{ type: 'spring', stiffness: 120, damping: 20, mass: 0.5 }}
              >
                <div className="absolute -inset-4 bg-[radial-gradient(ellipse_at_center,rgba(8,126,139,0.12),transparent_70%)] blur-2xl pointer-events-none" aria-hidden="true" />
                <div className="relative rounded-[28px] border border-[var(--color-border)] bg-[linear-gradient(180deg,#F9FCFE_0%,#EDF5F8_100%)] dark:bg-[linear-gradient(180deg,#1A2E40_0%,#142433_100%)] shadow-[var(--shadow-lg)] overflow-hidden">
                  <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[var(--color-border)] bg-[var(--color-surface)]/70">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#E07A6A]/70" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-amber)]/70" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-aqua)]/70" />
                      <span className="ml-3 text-[12px] font-medium text-[var(--color-text-muted)]">Civic infrastructure overview</span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-[#16845B] font-semibold bg-[#16845B]/10 px-2.5 py-1 rounded-full">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#16845B] animate-pulse" />
                      Live concept
                    </span>
                  </div>

                  <div className="relative aspect-[5/4] sm:aspect-[4/3]">
                    <CivicIllustration reduce={!!reduce} pointer={pointer} />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-[var(--color-border)] border-t border-[var(--color-border)]">
                    {[
                      { label: 'Report', value: 'Capture clearly', color: 'var(--color-teal)' },
                      { label: 'Coordinate', value: 'Assign & track', color: 'var(--color-amber)' },
                      { label: 'Resolve', value: 'Close transparently', color: 'var(--color-aqua)' },
                    ].map((item) => (
                      <div key={item.label} className="bg-[var(--color-surface)]/90 px-4 py-3">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="h-1.5 w-1.5 rounded-full" style={{ background: item.color }} />
                          <p className="text-[12px] font-semibold text-[var(--color-text)]">{item.label}</p>
                        </div>
                        <p className="text-[11px] text-[var(--color-text-muted)]">{item.value}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Floating cards */}
                <motion.div
                  className="absolute -left-2 sm:-left-6 top-[18%] hidden lg:block"
                  animate={reduce ? undefined : { x: pointer.x * 10, y: pointer.y * 6 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                >
                  <div className="rounded-[14px] bg-[var(--color-surface)]/95 border border-[var(--color-border)] shadow-[var(--shadow-md)] px-4 py-3 backdrop-blur-md">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-[10px] bg-[#16845B]/12 text-[#16845B] flex items-center justify-center"><CheckCircle2 className="h-4 w-4" /></div>
                      <div>
                        <p className="text-[12px] font-semibold text-[var(--color-text)]">Issue resolved</p>
                        <p className="text-[11px] text-[var(--color-text-muted)]">Transparent closure record</p>
                      </div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  className="absolute -right-2 sm:-right-4 bottom-[16%] hidden lg:block"
                  animate={reduce ? undefined : { x: pointer.x * -12, y: pointer.y * -6 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                >
                  <div className="rounded-[14px] bg-[var(--color-surface)]/95 border border-[var(--color-border)] shadow-[var(--shadow-md)] px-4 py-3 backdrop-blur-md">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-[10px] bg-[rgba(8,126,139,0.12)] text-[var(--color-action)] flex items-center justify-center"><MapPin className="h-4 w-4" /></div>
                      <div>
                        <p className="text-[12px] font-semibold text-[var(--color-text)]">Location tracked</p>
                        <p className="text-[11px] text-[var(--color-text-muted)]">Ward-level visibility</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>

              <p className="mt-3 text-[11px] text-[var(--color-text-muted)] px-1">
                Placeholder illustration. Final custom 3D city infrastructure artwork will be supplied by the project owner.
              </p>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Live Overview */}
      <section className="container-wide section-block">
        <Reveal>
          <div className="flex items-end justify-between gap-6 flex-wrap section-heading">
            <div>
              <p className="section-kicker">Public snapshot</p>
              <h2 className="section-title">{t('home.overviewTitle')}</h2>
              <p className="section-lead">{t('home.overviewBody')}</p>
            </div>
            <span className="inline-flex items-center gap-2 text-[12px] font-medium text-[var(--color-text-muted)] bg-[var(--color-surface)] border border-[var(--color-border)] px-3.5 py-2 rounded-full shadow-[var(--shadow-xs)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-amber)]" />
              {t('common.demoData')}
            </span>
          </div>
        </Reveal>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.06}>
              <Card padding="none" className="h-full group hover:shadow-[var(--shadow-md)] transition-all duration-300 hover:-translate-y-[2px] overflow-hidden">
                <div className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className={cn('h-11 w-11 rounded-[12px] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105', toneStyles[s.tone])}>
                      {s.icon}
                    </div>
                    <span className="text-[11px] font-medium text-[var(--color-text-muted)] bg-[var(--color-surface-alt)] px-2 py-1 rounded-md border border-[var(--color-border)]">Live later</span>
                  </div>
                  <p className="mt-6 text-[34px] font-bold tracking-[-0.02em] text-[var(--color-text)] leading-none">{s.value}</p>
                  <p className="mt-2 text-[14px] font-medium text-[var(--color-text)]">{s.label}</p>
                  <p className="mt-1.5 text-[12px] text-[var(--color-text-muted)] leading-relaxed">{s.note}</p>
                </div>
                <div className="h-1 w-full bg-[linear-gradient(90deg,var(--color-teal),var(--color-aqua))] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </Card>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Map + Recent Reports */}
      <section className="bg-[var(--color-surface-alt)] border-y border-[var(--color-border)] overflow-hidden">
        <div className="container-wide section-block">
          <div className="grid lg:grid-cols-2 gap-6 lg:gap-8 items-stretch">
            <Reveal>
              <Card padding="none" className="h-full overflow-hidden">
                <div className="p-6 sm:p-7 border-b border-[var(--color-border)] flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <p className="section-kicker mb-3">Community view</p>
                    <h3 className="text-[22px] font-semibold text-[var(--color-text)] tracking-[-0.01em]">{t('home.mapTitle')}</h3>
                    <p className="mt-2 text-[14px] text-[var(--color-text-muted)] leading-relaxed max-w-[420px]">{t('home.mapBody')}</p>
                  </div>
                  <Link to="/community-map" className="inline-flex items-center gap-2 text-[13px] font-semibold text-[var(--color-action)] hover:gap-2.5 transition-all">
                    Open map <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="relative bg-[linear-gradient(180deg,#D9EBF2_0%,#D7E8D8_100%)] dark:bg-[linear-gradient(180deg,#1D3444_0%,#1B332D_100%)] aspect-[16/10] min-h-[280px]">
                  <svg className="absolute inset-0 w-full h-full" viewBox="0 0 800 500" aria-hidden="true">
                    <defs>
                      <pattern id="mapgrid" width="80" height="80" patternUnits="userSpaceOnUse">
                        <path d="M 80 0 L 0 0 0 80" fill="none" stroke="rgba(18,59,93,0.07)" strokeWidth="1"/>
                      </pattern>
                    </defs>
                    <rect width="800" height="500" fill="url(#mapgrid)" />
                    <path d="M0 340 C 120 320 200 360 340 330 S 560 280 800 310" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="18" />
                    <path d="M280 0 L320 180 L420 260 L520 500" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="14" />
                    <path d="M0 180 L200 190 L360 160 L800 200" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="10" />
                    <path d="M560 0 L540 160 L600 260 L580 500" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="10" />
                    <ellipse cx="170" cy="250" rx="90" ry="55" fill="rgba(66,183,165,0.14)" />
                    <ellipse cx="620" cy="360" rx="110" ry="65" fill="rgba(66,183,165,0.12)" />
                    <ellipse cx="640" cy="120" rx="70" ry="45" fill="rgba(8,126,139,0.08)" />
                  </svg>
                  {/* Pins */}
                  {[
                    { x: '24%', y: '32%', color: '#D97706', label: 'In progress' },
                    { x: '58%', y: '52%', color: '#16845B', label: 'Resolved' },
                    { x: '72%', y: '28%', color: '#2878C7', label: 'Under review' },
                    { x: '38%', y: '64%', color: '#C44545', label: 'Needs attention' },
                    { x: '48%', y: '36%', color: '#7256C1', label: 'Awaiting' },
                  ].map((p) => (
                    <div key={p.label} className="absolute" style={{ left: p.x, top: p.y }}>
                      <span className="absolute inline-flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 animate-ping" style={{ background: p.color, animationDuration: '2.8s' }} />
                      <span className="absolute inline-flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: p.color, opacity: 0.14 }} />
                      <span className="relative block h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-sm" style={{ background: p.color }} />
                    </div>
                  ))}
                  <div className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-2">
                    {[
                      { c: '#D97706', l: 'In progress' },
                      { c: '#16845B', l: 'Resolved' },
                      { c: '#2878C7', l: 'Under review' },
                    ].map((k) => (
                      <span key={k.l} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--color-surface)]/90 border border-[var(--color-border)] text-[11px] text-[var(--color-text-muted)] backdrop-blur-sm">
                        <span className="h-2 w-2 rounded-full" style={{ background: k.c }} />{k.l}
                      </span>
                    ))}
                  </div>
                </div>
              </Card>
            </Reveal>

            <Reveal delay={0.08}>
              <Card padding="none" className="h-full overflow-hidden">
                <div className="p-6 sm:p-7 border-b border-[var(--color-border)] flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <p className="section-kicker mb-3">Recent activity</p>
                    <h3 className="text-[22px] font-semibold text-[var(--color-text)] tracking-[-0.01em]">{t('home.recentTitle')}</h3>
                    <p className="mt-2 text-[14px] text-[var(--color-text-muted)] leading-relaxed max-w-[420px]">{t('home.recentBody')}</p>
                  </div>
                  <Link to="/search-reports" className="inline-flex items-center gap-2 text-[13px] font-semibold text-[var(--color-action)] hover:gap-2.5 transition-all">
                    Search reports <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="p-4 sm:p-5 space-y-3">
                  {[
                    { title: 'Streetlight not working', area: 'Ward 12, Main Road', status: 'progress' as const, time: 'Sample', icon: <AlertTriangle className="h-4 w-4" /> },
                    { title: 'Pothole near school crossing', area: 'Ward 4, School Street', status: 'info' as const, time: 'Sample', icon: <CircleDot className="h-4 w-4" /> },
                    { title: 'Park bench damaged', area: 'Ward 7, Central Park', status: 'success' as const, time: 'Sample', icon: <CheckCircle2 className="h-4 w-4" /> },
                    { title: 'Drainage blockage reported', area: 'Ward 2, Market Area', status: 'awaiting' as const, time: 'Sample', icon: <Clock className="h-4 w-4" /> },
                  ].map((r, i) => (
                    <motion.div
                      key={r.title}
                      initial={reduce ? false : { opacity: 0, x: 10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.35, delay: i * 0.05, ease: EASE }}
                      className="group flex items-center gap-4 p-4 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-bg)] hover:border-[color-mix(in_srgb,var(--color-action)_25%,var(--color-border))] transition-all duration-200"
                    >
                      <div className="h-10 w-10 rounded-[10px] bg-[var(--color-action-soft)] text-[var(--color-action)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200">
                        {r.icon}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[14px] font-medium text-[var(--color-text)] truncate" title={r.title}>{r.title}</p>
                        <p className="text-[12px] text-[var(--color-text-muted)] truncate mt-0.5" title={r.area}>{r.area}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <StatusBadge tone={r.status} />
                        <p className="text-[11px] text-[var(--color-text-muted)] mt-1.5">{r.time}</p>
                      </div>
                    </motion.div>
                  ))}
                  <p className="text-[12px] text-[var(--color-text-muted)] pt-2 flex items-center gap-2">
                    <span className="h-1 w-1 rounded-full bg-[var(--color-text-muted)]" />
                    {t('common.demoData')}
                  </p>
                </div>
              </Card>
            </Reveal>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="container-wide section-block">
        <Reveal>
          <div className="section-heading max-w-[720px]">
            <p className="section-kicker">Process</p>
            <h2 className="section-title">{t('home.howTitle')}</h2>
            <p className="section-lead">{t('home.howBody')}</p>
          </div>
        </Reveal>
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5 lg:gap-6">
          {[
            { icon: <ClipboardCheck className="h-5 w-5" />, title: 'Report an Issue', body: 'Citizens submit a clear report with location, category, and details.', n: '01' },
            { icon: <Search className="h-5 w-5" />, title: 'Receive Report ID', body: 'A trackable report ID is issued so progress stays visible from the start.', n: '02' },
            { icon: <Users className="h-5 w-5" />, title: 'Review and Assignment', body: 'Administrators review the report and assign the right maintenance team.', n: '03' },
            { icon: <Building2 className="h-5 w-5" />, title: 'Maintenance Work', body: 'Staff carry out the work and update progress through the system.', n: '04' },
            { icon: <ShieldCheck className="h-5 w-5" />, title: 'Verification', body: 'Completed work is checked to confirm the issue is properly resolved.', n: '05' },
            { icon: <CheckCircle2 className="h-5 w-5" />, title: 'Resolution', body: 'The report is closed with a transparent record for future reference.', n: '06' },
          ].map((s, i) => (
            <Reveal key={s.n} delay={i * 0.05} className="h-full">
              <Card padding="none" className="relative h-full group hover:shadow-[var(--shadow-md)] transition-all duration-300 hover:-translate-y-[2px]">
                <div className="p-6 sm:p-7">
                  <div className="flex items-start justify-between gap-4 mb-6">
                    <div className="h-12 w-12 rounded-[14px] bg-[var(--color-action-soft)] text-[var(--color-action)] flex items-center justify-center ring-1 ring-[rgba(8,126,139,0.08)] group-hover:scale-105 transition-transform duration-300">
                      {s.icon}
                    </div>
                    <span className="text-[13px] font-bold text-[var(--color-text-muted)]/45 tabular-nums">{s.n}</span>
                  </div>
                  <h3 className="text-[18px] font-semibold text-[var(--color-text)] tracking-[-0.01em]">{s.title}</h3>
                  <p className="mt-2.5 text-[14px] text-[var(--color-text-muted)] leading-[1.75]">{s.body}</p>
                </div>
                <div className="px-6 sm:px-7 pb-5">
                  <div className="h-px w-full bg-[var(--color-border)] overflow-hidden">
                    <div className="h-full w-0 group-hover:w-full bg-[linear-gradient(90deg,var(--color-teal),var(--color-aqua))] transition-all duration-500" />
                  </div>
                </div>
              </Card>
            </Reveal>
          ))}
        </div>
      </section>

      {/* About / FAQ */}
      <section className="bg-[var(--color-surface-alt)] border-y border-[var(--color-border)] overflow-hidden">
        <div className="container-wide section-block grid lg:grid-cols-2 gap-10 xl:gap-16 items-start">
          <Reveal>
            <p className="section-kicker">About</p>
            <h2 className="section-title mb-5">{t('home.aboutTitle')}</h2>
            <p className="text-[16px] sm:text-[17px] text-[var(--color-text-muted)] leading-[1.85] max-w-[560px] mb-8">{t('home.aboutBody')}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-[520px]">
              {[
                { k: 'Transparent', v: 'Clear status, history, and public visibility.', icon: <ShieldCheck className="h-4 w-4" /> },
                { k: 'Coordinated', v: 'Citizens, staff, and administrators in one flow.', icon: <Users className="h-4 w-4" /> },
                { k: 'Accountable', v: 'Every report moves through visible stages.', icon: <ClipboardCheck className="h-4 w-4" /> },
                { k: 'Practical', v: 'Built for everyday civic infrastructure work.', icon: <Building2 className="h-4 w-4" /> },
              ].map((x) => (
                <div key={x.k} className="rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 hover:shadow-[var(--shadow-sm)] transition-shadow duration-200">
                  <div className="h-9 w-9 rounded-[10px] bg-[var(--color-action-soft)] text-[var(--color-action)] flex items-center justify-center mb-3">{x.icon}</div>
                  <p className="text-[14px] font-semibold text-[var(--color-text)]">{x.k}</p>
                  <p className="text-[13px] text-[var(--color-text-muted)] mt-1 leading-relaxed">{x.v}</p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <p className="section-kicker">FAQ</p>
            <h3 className="text-[24px] sm:text-[28px] font-semibold text-[var(--color-text)] tracking-[-0.01em] mb-5">Common questions</h3>
            <div className="space-y-3">
              {[
                { q: 'Who can report an issue?', a: 'Citizens can report public infrastructure problems. The reporting workflow will be enabled in a later phase; Phase 1 provides the visual entry point.' },
                { q: 'How is progress tracked?', a: 'Each report moves through clear statuses so citizens, staff, and administrators share the same view of progress and resolution.' },
                { q: 'Is this an official government system?', a: 'KaryaDrishti is an academic project foundation designed for civic infrastructure management use cases. Official deployment details are configured by the deploying authority.' },
                { q: 'What kinds of issues can be managed?', a: 'Roads, streetlights, drainage, public facilities, parks, and other civic assets can be represented through the platform’s report and asset workflows.' },
              ].map((f, i) => (
                <FaqItem key={f.q} q={f.q} a={f.a} defaultOpen={i === 0} />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Calendar / Feedback / Contact */}
      <section className="container-wide section-block">
        <Reveal>
          <div className="section-heading">
            <p className="section-kicker">Stay connected</p>
            <h2 className="section-title">Schedules, feedback, and contact.</h2>
            <p className="section-lead">Public information stays visible, and community input has a clear place in the platform.</p>
          </div>
        </Reveal>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          <Reveal delay={0.02} className="h-full">
            <Card padding="lg" className="h-full flex flex-col group hover:shadow-[var(--shadow-md)] transition-all duration-300">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div className="h-11 w-11 rounded-[12px] bg-[rgba(8,126,139,0.1)] text-[var(--color-action)] flex items-center justify-center"><CalendarDays className="h-5 w-5" /></div>
                <Link to="/maintenance-calendar" className="text-[13px] font-semibold text-[var(--color-action)] hover:underline">View calendar</Link>
              </div>
              <h3 className="text-[20px] font-semibold text-[var(--color-text)]">{t('home.calendarTitle')}</h3>
              <p className="mt-2 text-[14px] text-[var(--color-text-muted)] leading-relaxed">{t('home.calendarBody')}</p>
              <div className="mt-6 space-y-3 flex-1">
                {[
                  { title: 'Road resurfacing', meta: 'Ward 4 · Schedule preview' },
                  { title: 'Streetlight inspection', meta: 'Ward 12 · Schedule preview' },
                  { title: 'Park maintenance', meta: 'Central Park · Schedule preview' },
                ].map((item) => (
                  <div key={item.title} className="flex items-center gap-3 p-3 rounded-[12px] bg-[var(--color-surface-alt)] border border-[var(--color-border)]">
                    <div className="h-9 w-9 rounded-[10px] bg-[var(--color-surface)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-action)] shrink-0">
                      <CalendarDays className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-[var(--color-text)] truncate" title={item.title}>{item.title}</p>
                      <p className="text-[11px] text-[var(--color-text-muted)]">{item.meta}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </Reveal>

          <Reveal delay={0.07} className="h-full">
            <Card padding="lg" className="h-full flex flex-col group hover:shadow-[var(--shadow-md)] transition-all duration-300">
              <div className="h-11 w-11 rounded-[12px] bg-[rgba(230,162,60,0.12)] text-[#C7851C] dark:text-[var(--color-amber)] flex items-center justify-center mb-5"><MessageSquarePlus className="h-5 w-5" /></div>
              <h3 className="text-[20px] font-semibold text-[var(--color-text)]">{t('home.feedbackTitle')}</h3>
              <p className="mt-2 text-[14px] text-[var(--color-text-muted)] leading-relaxed">{t('home.feedbackBody')}</p>
              <div className="mt-6 rounded-[14px] border border-dashed border-[var(--color-border)] bg-[var(--color-bg)] p-5 flex-1">
                <p className="text-[13px] font-medium text-[var(--color-text)] mb-3">Community feedback helps improve:</p>
                <ul className="space-y-2.5">
                  {['Reporting clarity', 'Maintenance response', 'Public communication'].map((x) => (
                    <li key={x} className="flex items-center gap-2.5 text-[13px] text-[var(--color-text-muted)]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-amber)]" />{x}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-6">
                <Link to="/contact"><Button variant="secondary">Share feedback</Button></Link>
              </div>
            </Card>
          </Reveal>

          <Reveal delay={0.12} className="h-full">
            <Card padding="lg" className="h-full flex flex-col group hover:shadow-[var(--shadow-md)] transition-all duration-300">
              <div className="h-11 w-11 rounded-[12px] bg-[rgba(18,59,93,0.08)] dark:bg-[rgba(66,183,165,0.12)] text-[var(--color-navy)] dark:text-[var(--color-aqua)] flex items-center justify-center mb-5"><Phone className="h-5 w-5" /></div>
              <h3 className="text-[20px] font-semibold text-[var(--color-text)]">{t('home.contactTitle')}</h3>
              <p className="mt-2 text-[14px] text-[var(--color-text-muted)] leading-relaxed">{t('home.contactBody')}</p>
              <div className="mt-6 space-y-4 flex-1">
                <div className="flex gap-3">
                  <div className="h-10 w-10 rounded-[10px] bg-[var(--color-surface-alt)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-action)] shrink-0"><MapPin className="h-4 w-4" /></div>
                  <div><p className="text-[13px] font-medium text-[var(--color-text)]">Office</p><p className="text-[13px] text-[var(--color-text-muted)] mt-0.5">Configured by deploying authority (placeholder)</p></div>
                </div>
                <div className="flex gap-3">
                  <div className="h-10 w-10 rounded-[10px] bg-[var(--color-surface-alt)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-action)] shrink-0"><Mail className="h-4 w-4" /></div>
                  <div><p className="text-[13px] font-medium text-[var(--color-text)]">Email</p><p className="text-[13px] text-[var(--color-text-muted)] mt-0.5">Official email to be provided by project owner</p></div>
                </div>
                <div className="flex gap-3">
                  <div className="h-10 w-10 rounded-[10px] bg-[var(--color-surface-alt)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-action)] shrink-0"><Phone className="h-4 w-4" /></div>
                  <div><p className="text-[13px] font-medium text-[var(--color-text)]">Phone</p><p className="text-[13px] text-[var(--color-text-muted)] mt-0.5">Official phone to be provided by deploying authority</p></div>
                </div>
              </div>
              <div className="mt-6">
                <Link to="/contact" className="text-[13px] font-semibold text-[var(--color-action)] inline-flex items-center gap-2 hover:gap-2.5 transition-all">Contact page <ArrowRight className="h-4 w-4" /></Link>
              </div>
            </Card>
          </Reveal>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="container-wide pb-20 sm:pb-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-[28px] bg-[linear-gradient(135deg,#123B5D_0%,#0C5F71_55%,#087E8B_100%)] p-8 sm:p-10 lg:p-14 text-white">
            <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
              <div className="absolute -top-20 -right-10 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
              <div className="absolute bottom-0 left-[20%] h-56 w-56 rounded-full bg-[var(--color-aqua)]/20 blur-2xl" />
              <svg className="absolute right-0 top-0 h-full w-[45%] opacity-20" viewBox="0 0 400 300" fill="none">
                <path d="M20 260 L120 160 L200 200 L320 80 L380 110" stroke="white" strokeWidth="1.5" />
                <path d="M20 220 L120 120 L200 160 L320 40 L380 70" stroke="white" strokeWidth="1" />
                <circle cx="120" cy="160" r="5" fill="white" />
                <circle cx="320" cy="80" r="5" fill="#E6A23C" />
              </svg>
            </div>
            <div className="relative flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
              <div className="max-w-[640px]">
                <p className="text-[12px] font-semibold tracking-[0.12em] uppercase text-white/70 mb-4">Built for civic clarity</p>
                <h2 className="text-[30px] sm:text-[38px] font-bold tracking-[-0.02em] leading-[1.15]">Ready to improve public infrastructure?</h2>
                <p className="mt-4 text-[16px] text-white/82 leading-[1.8] max-w-[560px]">Join KaryaDrishti to report issues, track progress, and support transparent civic maintenance.</p>
              </div>
              <div className="flex gap-3 shrink-0 flex-wrap">
                <Link to="/register"><Button size="lg" magnetic className="!bg-white !text-[#123B5D] hover:!bg-white/92 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">{t('nav.register')}</Button></Link>
                <Link to="/about"><Button size="lg" variant="outline" magnetic className="border-white/35 !text-white hover:bg-white/10 hover:border-white/55">{t('common.learnMore')}</Button></Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}

function FaqItem({ q, a, defaultOpen = false }: { q: string; a: string; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const reduce = useReducedMotion();
  const id = useId();
  return (
    <div className={cn('overflow-hidden rounded-[14px] border bg-[var(--color-surface)] transition-all duration-200', open ? 'border-[color-mix(in_srgb,var(--color-action)_28%,var(--color-border))] shadow-[var(--shadow-sm)]' : 'border-[var(--color-border)]')}>
      <button
        type="button"
        className="flex w-full items-center justify-between gap-5 px-6 py-5 text-left sm:px-7"
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        id={`${id}-button`}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="block min-w-0 flex-1 text-[15px] font-medium leading-[1.6] text-[var(--color-text)]">{q}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }} className="ml-2 inline-flex shrink-0 text-[var(--color-text-muted)]">
          <ChevronDown className="h-4 w-4" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: EASE }}
            className="overflow-hidden"
            id={`${id}-panel`}
            role="region"
            aria-labelledby={`${id}-button`}
          >
            <div className="px-6 pb-6">
              <div className="border-t border-[var(--color-border)] pt-4">
                <p className="max-w-[62ch] text-[14px] text-[var(--color-text-muted)] leading-[1.8]">{a}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CivicIllustration({ reduce, pointer }: { reduce: boolean; pointer: { x: number; y: number } }) {
  const drift = (factor: number) => reduce ? undefined : { x: pointer.x * factor, y: pointer.y * factor };
  return (
    <svg viewBox="0 0 800 560" className="absolute inset-0 w-full h-full" role="img" aria-label="Illustration of a city with roads, streetlights, parks, buildings and public facilities representing civic infrastructure management">
      <defs>
        <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#BFE3F2" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#DCEFE6" stopOpacity="0.05" />
        </linearGradient>
        <linearGradient id="roadG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8A9AAA" />
          <stop offset="100%" stopColor="#6E8092" />
        </linearGradient>
        <linearGradient id="roadSide" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#A7B7C5" />
          <stop offset="100%" stopColor="#8FA1B1" />
        </linearGradient>
        <filter id="softGlow"><feGaussianBlur stdDeviation="3" result="blur" /><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>

      <rect width="800" height="560" fill="url(#skyG)" />

      {/* clouds */}
      <motion.g fill="white" animate={drift(6)}>
        <motion.g animate={reduce ? undefined : { x: [0, 12, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}>
          <ellipse cx="140" cy="88" rx="74" ry="24" fillOpacity="0.62" />
          <ellipse cx="192" cy="78" rx="48" ry="28" fillOpacity="0.62" />
          <ellipse cx="96" cy="95" rx="38" ry="18" fillOpacity="0.5" />
        </motion.g>
        <motion.g animate={reduce ? undefined : { x: [0, -10, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}>
          <ellipse cx="640" cy="72" rx="84" ry="24" fillOpacity="0.58" />
          <ellipse cx="700" cy="82" rx="50" ry="20" fillOpacity="0.55" />
          <ellipse cx="585" cy="84" rx="36" ry="16" fillOpacity="0.45" />
        </motion.g>
      </motion.g>

      {/* distant hills */}
      <motion.path d="M0 360 C120 330 220 350 340 320 C460 290 560 330 800 300 L800 420 L0 420 Z" fill="#B8D2C2" fillOpacity="0.45" animate={drift(3)} />
      <motion.path d="M0 392 C140 372 240 402 360 378 C500 350 600 395 800 372 L800 470 L0 470 Z" fill="#AFC8AF" fillOpacity="0.55" animate={drift(5)} />

      {/* ground */}
      <path d="M0 420 L800 420 L800 560 L0 560 Z" fill="#C9DDBF" fillOpacity="0.75" />
      <path d="M0 452 C120 438 220 468 360 448 C500 428 610 474 800 448 L800 560 L0 560 Z" fill="#B7D0A8" fillOpacity="0.6" />

      {/* road */}
      <g>
        <path d="M-30 560 L315 390 L485 390 L830 560 Z" fill="url(#roadG)" />
        <path d="M-30 560 L315 390 L340 390 L30 560 Z" fill="url(#roadSide)" opacity="0.35" />
        <path d="M770 560 L460 390 L485 390 L830 560 Z" fill="url(#roadSide)" opacity="0.22" />
        <g stroke="white" strokeWidth="4" strokeDasharray="20 16" strokeLinecap="round" opacity="0.9">
          <line x1="400" y1="405" x2="400" y2="552" />
        </g>
        <g stroke="white" strokeWidth="2.5" strokeDasharray="10 12" strokeLinecap="round" opacity="0.55">
          <line x1="355" y1="405" x2="255" y2="552" />
          <line x1="445" y1="405" x2="545" y2="552" />
        </g>
      </g>

      {/* back buildings */}
      <motion.g animate={drift(2)}>
        <g>
          <rect x="60" y="235" width="95" height="185" rx="5" fill="#5F7F93" />
          <rect x="60" y="235" width="95" height="10" rx="5" fill="#7693A5" />
          {Array.from({ length: 5 }).map((_, r) => Array.from({ length: 3 }).map((__, c) => (
            <rect key={`a-${r}-${c}`} x={72 + c * 26} y={255 + r * 30} width="15" height="18" rx="2" fill={r === 1 && c === 1 ? '#F4D58A' : '#D7EDF8'} fillOpacity={r === 1 && c === 1 ? 0.95 : 0.65} />
          )))}
        </g>
        <g>
          <rect x="170" y="272" width="78" height="148" rx="5" fill="#4F728A" />
          <rect x="170" y="272" width="78" height="8" rx="5" fill="#6587A0" />
          {Array.from({ length: 4 }).map((_, r) => Array.from({ length: 3 }).map((__, c) => (
            <rect key={`b-${r}-${c}`} x={180 + c * 20} y={292 + r * 28} width="12" height="16" rx="2" fill={r === 2 && c === 2 ? '#F4D58A' : '#D7EDF8'} fillOpacity={r === 2 && c === 2 ? 0.9 : 0.6} />
          )))}
        </g>
        <g>
          <rect x="548" y="220" width="108" height="200" rx="5" fill="#567B90" />
          <rect x="548" y="220" width="108" height="10" rx="5" fill="#6E92A7" />
          {Array.from({ length: 5 }).map((_, r) => Array.from({ length: 4 }).map((__, c) => (
            <rect key={`c-${r}-${c}`} x={560 + c * 22} y={242 + r * 30} width="13" height="17" rx="2" fill={r === 2 && c === 1 ? '#F4D58A' : '#D7EDF8'} fillOpacity={r === 2 && c === 1 ? 0.92 : 0.62} />
          )))}
        </g>
        <g>
          <rect x="668" y="262" width="86" height="158" rx="5" fill="#6A8EA2" />
          {Array.from({ length: 4 }).map((_, r) => Array.from({ length: 3 }).map((__, c) => (
            <rect key={`d-${r}-${c}`} x={680 + c * 22} y={280 + r * 30} width="12" height="16" rx="2" fill="#D7EDF8" fillOpacity={0.58} />
          )))}
        </g>
      </motion.g>

      {/* public facility */}
      <motion.g animate={drift(4)}>
        <rect x="450" y="305" width="100" height="115" rx="5" fill="#7FA7A0" />
        <path d="M438 305 L500 258 L562 305 Z" fill="#5C8E87" />
        <path d="M500 258 L562 305 L548 305 L500 270 Z" fill="#4F7E77" opacity="0.35" />
        <rect x="490" y="365" width="22" height="55" rx="3" fill="#EAF5F2" />
        <rect x="458" y="330" width="20" height="16" rx="2" fill="#EAF5F2" fillOpacity="0.92" />
        <rect x="522" y="330" width="20" height="16" rx="2" fill="#EAF5F2" fillOpacity="0.92" />
        <rect x="458" y="354" width="20" height="10" rx="2" fill="#D8ECEA" fillOpacity="0.85" />
        <rect x="522" y="354" width="20" height="10" rx="2" fill="#D8ECEA" fillOpacity="0.85" />
        <rect x="468" y="286" width="64" height="16" rx="8" fill="rgba(18,59,93,0.7)" />
        <text x="500" y="297" textAnchor="middle" fontSize="8" fill="white" fontFamily="Inter, sans-serif" fontWeight="700" letterSpacing="0.5">PUBLIC FACILITY</text>
      </motion.g>

      {/* trees / park */}
      <g>
        <ellipse cx="275" cy="430" rx="78" ry="18" fill="#97BE8D" fillOpacity="0.55" />
        <g>
          <rect x="250" y="372" width="9" height="52" rx="3" fill="#7A5C3A" />
          <circle cx="254" cy="358" r="26" fill="#5FA06A" />
          <circle cx="236" cy="372" r="18" fill="#6FB078" />
          <circle cx="274" cy="374" r="17" fill="#4E915C" />
        </g>
        <g>
          <rect x="302" y="382" width="8" height="42" rx="3" fill="#7A5C3A" />
          <circle cx="306" cy="370" r="20" fill="#6AAA72" />
          <circle cx="292" cy="382" r="14" fill="#5A9C64" />
          <circle cx="322" cy="384" r="13" fill="#54955E" />
        </g>
        <g>
          <rect x="700" y="378" width="8" height="46" rx="3" fill="#7A5C3A" />
          <circle cx="704" cy="362" r="24" fill="#5FA06A" />
          <circle cx="722" cy="376" r="16" fill="#6FB078" />
          <circle cx="686" cy="380" r="14" fill="#54955E" />
        </g>
        {/* bench */}
        <rect x="610" y="408" width="44" height="6" rx="2" fill="#8A6A4A" />
        <rect x="614" y="414" width="4" height="12" rx="1" fill="#6F543B" />
        <rect x="646" y="414" width="4" height="12" rx="1" fill="#6F543B" />
        <rect x="612" y="398" width="40" height="10" rx="2" fill="#9A7753" />
      </g>

      {/* streetlights */}
      <g>
        <g stroke="#5B6F80" strokeWidth="4.5" strokeLinecap="round">
          <line x1="352" y1="312" x2="352" y2="424" />
          <path d="M352 314 L382 314 L382 326" fill="none" />
          <line x1="448" y1="312" x2="448" y2="424" />
          <path d="M448 314 L418 314 L418 326" fill="none" />
        </g>
        <g filter="url(#softGlow)">
          <motion.circle cx="382" cy="332" r="5" fill="#F7E7A1" animate={reduce ? undefined : { opacity: [0.7, 1, 0.7] }} transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }} />
          <motion.circle cx="418" cy="332" r="5" fill="#F7E7A1" animate={reduce ? undefined : { opacity: [0.7, 1, 0.7] }} transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }} />
        </g>
        <ellipse cx="382" cy="362" rx="22" ry="30" fill="#F7E7A1" fillOpacity="0.13" />
        <ellipse cx="418" cy="362" rx="22" ry="30" fill="#F7E7A1" fillOpacity="0.13" />
      </g>

      {/* digital monitoring markers */}
      <motion.g animate={drift(-5)}>
        <motion.circle cx="500" cy="206" r="20" fill="#087E8B" fillOpacity="0.14" stroke="#087E8B" strokeWidth="1.5" animate={reduce ? undefined : { r: [20, 24, 20], opacity: [1, 0.7, 1] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }} />
        <circle cx="500" cy="206" r="4" fill="#087E8B" />
        <path d="M500 186 L500 174 M520 206 L532 206 M500 226 L500 238 M480 206 L468 206" stroke="#087E8B" strokeWidth="1.5" strokeLinecap="round" />
      </motion.g>

      <motion.g animate={drift(-3)}>
        <path d="M130 188 L130 168 L184 168" stroke="#42B7A5" strokeWidth="1.5" strokeDasharray="4 3" fill="none" />
        <circle cx="130" cy="188" r="4" fill="#42B7A5" />
        <rect x="185" y="156" width="72" height="24" rx="12" fill="white" fillOpacity="0.92" stroke="#42B7A5" strokeWidth="1" />
        <circle cx="198" cy="168" r="3" fill="#16845B" />
        <text x="225" y="172" textAnchor="middle" fontSize="9" fill="#123B5D" fontFamily="Inter, sans-serif" fontWeight="700">Asset OK</text>
      </motion.g>

      <motion.g animate={drift(-4)}>
        <path d="M690 170 L690 148 L628 148" stroke="#E6A23C" strokeWidth="1.5" strokeDasharray="4 3" fill="none" />
        <circle cx="690" cy="170" r="4" fill="#E6A23C" />
        <rect x="548" y="136" width="82" height="24" rx="12" fill="white" fillOpacity="0.92" stroke="#E6A23C" strokeWidth="1" />
        <circle cx="562" cy="148" r="3" fill="#D97706" />
        <text x="594" y="152" textAnchor="middle" fontSize="9" fill="#123B5D" fontFamily="Inter, sans-serif" fontWeight="700">Report live</text>
      </motion.g>

      {/* crosswalk */}
      <g fill="white" fillOpacity="0.75">
        {Array.from({ length: 6 }).map((_, i) => (
          <rect key={i} x={330 + i * 24} y={500} width="14" height="34" rx="1" />
        ))}
      </g>

      {/* person */}
      <g>
        <circle cx="320" cy="474" r="8" fill="#F2D6C2" />
        <path d="M320 482 C311 484 306 500 306 516 L334 516 C334 500 329 484 320 482 Z" fill="#123B5D" />
        <path d="M314 496 L300 508" stroke="#123B5D" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M326 496 L336 506" stroke="#123B5D" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="313" y1="516" x2="310" y2="542" stroke="#5B6F80" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="327" y1="516" x2="330" y2="542" stroke="#5B6F80" strokeWidth="3.5" strokeLinecap="round" />
      </g>

      {/* small vehicle */}
      <g>
        <rect x="560" y="452" width="70" height="24" rx="5" fill="#2E7F8F" />
        <path d="M572 452 L580 436 L620 436 L632 452 Z" fill="#3A95A5" />
        <rect x="584" y="439" width="14" height="10" rx="2" fill="#D7EDF8" fillOpacity="0.85" />
        <rect x="604" y="439" width="14" height="10" rx="2" fill="#D7EDF8" fillOpacity="0.85" />
        <circle cx="575" cy="478" r="8" fill="#425766" />
        <circle cx="575" cy="478" r="3" fill="#8EA0AE" />
        <circle cx="615" cy="478" r="8" fill="#425766" />
        <circle cx="615" cy="478" r="3" fill="#8EA0AE" />
      </g>
    </svg>
  );
}
