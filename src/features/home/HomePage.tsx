import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight, MapPin, ClipboardCheck, ShieldCheck, Clock,
  Building2, AlertTriangle, CheckCircle2, Users, ChevronDown, CalendarDays,
  MessageSquarePlus, Phone, Mail,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button, Card, CardHeader, StatusBadge } from '@/components/ui';
import { StatCard } from '@/components/shared/StatCard';

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const } },
};
const stagger = { show: { transition: { staggerChildren: 0.08 } } };

export function HomePage() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const anim = (delay = 0) => reduce ? {} : { initial: 'hidden' as const, whileInView: 'show' as const, viewport: { once: true, margin: '-40px' }, variants: { hidden: fadeUp.hidden, show: { ...fadeUp.show, transition: { ...fadeUp.show.transition, delay } } } };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-bg)]">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute -top-24 -right-24 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(66,183,165,0.22),transparent_68%)]" />
          <div className="absolute top-1/2 -left-20 h-[320px] w-[320px] rounded-full bg-[radial-gradient(circle,rgba(8,126,139,0.14),transparent_70%)]" />
          <div className="absolute bottom-0 right-1/4 h-[260px] w-[260px] rounded-full bg-[radial-gradient(circle,rgba(230,162,60,0.10),transparent_70%)]" />
        </div>
        <div className="container-shell relative py-16 lg:py-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div {...(reduce ? {} : { initial: 'hidden', animate: 'show', variants: stagger })}>
              <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] text-[12px] font-medium text-[var(--color-text-muted)] shadow-[var(--shadow-sm)] mb-6">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-teal)]" />
                {t('home.heroNote')}
              </motion.div>
              <motion.h1 variants={fadeUp} className="text-[36px] sm:text-[44px] lg:text-[52px] font-bold leading-[1.1] tracking-[-0.02em] text-[var(--color-text)] max-w-[640px]">
                {t('home.heroTitle')}
              </motion.h1>
              <motion.p variants={fadeUp} className="mt-6 text-[17px] text-[var(--color-text-muted)] leading-relaxed max-w-[560px]">
                {t('home.heroBody')}
              </motion.p>
                      <motion.div variants={fadeUp} className="mt-8 flex flex-wrap items-center gap-4">
                <Link to="/register">
                  <Button size="lg" magnetic rightIcon={<ArrowRight className="h-4 w-4" />}>{t('common.reportIssue')}</Button>
                </Link>
                <Link to="/track-report">
                  <Button size="lg" variant="secondary" magnetic>{t('common.trackReport')}</Button>
                </Link>
              </motion.div>
              <motion.p variants={fadeUp} className="mt-5 text-[12px] text-[var(--color-text-muted)] max-w-[520px] leading-relaxed">
                "Report an Issue" opens the registration/login entry in Phase 1 (workflow connected later).
              </motion.p>
            </motion.div>

            {/* Hero illustration placeholder - final 3D artwork to be supplied */}
            <motion.div {...anim(0.1)} className="relative">
              <div className="relative rounded-[24px] border border-[var(--color-border)] bg-[linear-gradient(180deg,#F8FBFD_0%,#EAF3F7_100%)] dark:bg-[linear-gradient(180deg,#1A2E40_0%,#142433_100%)] shadow-[var(--shadow-lg)] overflow-hidden aspect-[4/3]">
                <div className="absolute inset-0 p-6 sm:p-8 flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-text-muted)]">Civic infrastructure view</span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-[#16845B] font-medium"><span className="h-1.5 w-1.5 rounded-full bg-[#16845B]" />System concept preview</span>
                  </div>
                  {/* Stylized city illustration (SVG) - placeholder for final 3D artwork */}
                  <div className="flex-1 relative rounded-[14px] bg-[linear-gradient(180deg,#DCEFF4_0%,#CFE6DA_45%,#D9E8D2_100%)] dark:bg-[linear-gradient(180deg,#1F3F52_0%,#1A3A3A_45%,#22362D_100%)] overflow-hidden border border-[rgba(18,59,93,0.08)]">
                    <svg viewBox="0 0 800 460" className="absolute inset-0 w-full h-full" role="img" aria-label="Illustration of a city with roads, streetlights, parks, buildings and public facilities representing civic infrastructure management">
                      <defs>
                        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#BFE3F2" stopOpacity="0.6"/><stop offset="100%" stopColor="#BFE3F2" stopOpacity="0"/></linearGradient>
                        <linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8A9AAA"/><stop offset="100%" stopColor="#6E8092"/></linearGradient>
                      </defs>
                      <rect width="800" height="460" fill="url(#sky)"/>
                      {/* clouds */}
                      <g fill="white" fillOpacity="0.55">
                        <ellipse cx="120" cy="70" rx="70" ry="22"/><ellipse cx="170" cy="62" rx="45" ry="26"/>
                        <ellipse cx="620" cy="58" rx="80" ry="24"/><ellipse cx="680" cy="68" rx="50" ry="20"/>
                      </g>
                      {/* ground */}
                      <path d="M0 340 L800 340 L800 460 L0 460 Z" fill="#C9DDBF" fillOpacity="0.7"/>
                      <path d="M0 370 C120 355 200 385 340 365 C480 345 560 390 800 360 L800 460 L0 460 Z" fill="#B7D0A8" fillOpacity="0.55"/>
                      {/* road */}
                      <path d="M-20 460 L320 340 L470 340 L820 460 Z" fill="url(#road)"/>
                      <path d="M380 348 L410 348 L520 460 L270 460 Z" fill="#9AAABB" fillOpacity="0.35"/>
                      <g stroke="white" strokeWidth="3" strokeDasharray="18 14" strokeLinecap="round" opacity="0.8">
                        <line x1="395" y1="355" x2="395" y2="455"/>
                      </g>
                      {/* buildings back */}
                      <g>
                        <rect x="60" y="190" width="90" height="150" rx="4" fill="#5F7F93"/>
                        <rect x="72" y="205" width="14" height="16" rx="2" fill="#D7EDF8" fillOpacity="0.8"/>
                        <rect x="94" y="205" width="14" height="16" rx="2" fill="#D7EDF8" fillOpacity="0.8"/>
                        <rect x="116" y="205" width="14" height="16" rx="2" fill="#D7EDF8" fillOpacity="0.8"/>
                        <rect x="72" y="232" width="14" height="16" rx="2" fill="#D7EDF8" fillOpacity="0.6"/>
                        <rect x="94" y="232" width="14" height="16" rx="2" fill="#F4D58A" fillOpacity="0.8"/>
                        <rect x="116" y="232" width="14" height="16" rx="2" fill="#D7EDF8" fillOpacity="0.6"/>
                        <rect x="72" y="259" width="14" height="16" rx="2" fill="#D7EDF8" fillOpacity="0.6"/>
                        <rect x="94" y="259" width="14" height="16" rx="2" fill="#D7EDF8" fillOpacity="0.6"/>
                        <rect x="116" y="259" width="14" height="16" rx="2" fill="#D7EDF8" fillOpacity="0.6"/>
                        <rect x="165" y="220" width="70" height="120" rx="4" fill="#4F728A"/>
                        <rect x="175" y="235" width="12" height="14" rx="2" fill="#D7EDF8" fillOpacity="0.7"/>
                        <rect x="195" y="235" width="12" height="14" rx="2" fill="#D7EDF8" fillOpacity="0.7"/>
                        <rect x="215" y="235" width="12" height="14" rx="2" fill="#F4D58A" fillOpacity="0.7"/>
                        <rect x="175" y="260" width="12" height="14" rx="2" fill="#D7EDF8" fillOpacity="0.5"/>
                        <rect x="195" y="260" width="12" height="14" rx="2" fill="#D7EDF8" fillOpacity="0.5"/>
                        <rect x="215" y="260" width="12" height="14" rx="2" fill="#D7EDF8" fillOpacity="0.5"/>
                        <rect x="560" y="175" width="100" height="165" rx="4" fill="#567B90"/>
                        {Array.from({length: 4}).map((_,r) => Array.from({length:3}).map((__,c) => (
                          <rect key={`b3-${r}-${c}`} x={575+c*26} y={192+r*28} width="14" height="16" rx="2" fill={r===1&&c===1 ? '#F4D58A' : '#D7EDF8'} fillOpacity={r===1&&c===1?0.85:0.65}/>
                        )))}
                        <rect x="675" y="210" width="80" height="130" rx="4" fill="#6A8EA2"/>
                        {Array.from({length: 3}).map((_,r) => Array.from({length:3}).map((__,c) => (
                          <rect key={`b4-${r}-${c}`} x={688+c*20} y={225+r*26} width="11" height="14" rx="2" fill="#D7EDF8" fillOpacity="0.6"/>
                        )))}
                      </g>
                      {/* public facility */}
                      <g>
                        <rect x="455" y="255" width="90" height="85" rx="4" fill="#7FA7A0"/>
                        <path d="M445 255 L500 220 L555 255 Z" fill="#5C8E87"/>
                        <rect x="492" y="300" width="18" height="40" rx="2" fill="#EAF5F2"/>
                        <rect x="462" y="272" width="18" height="14" rx="2" fill="#EAF5F2" fillOpacity="0.9"/>
                        <rect x="520" y="272" width="18" height="14" rx="2" fill="#EAF5F2" fillOpacity="0.9"/>
                        <text x="500" y="252" textAnchor="middle" fontSize="8" fill="white" fontFamily="Inter, sans-serif" fontWeight="700">PUBLIC FACILITY</text>
                      </g>
                      {/* park trees */}
                      <g>
                        <rect x="255" y="300" width="8" height="40" rx="2" fill="#7A5C3A"/>
                        <circle cx="259" cy="288" r="22" fill="#5FA06A"/>
                        <circle cx="244" cy="300" r="16" fill="#6FB078"/>
                        <circle cx="276" cy="302" r="15" fill="#4E915C"/>
                        <rect x="300" y="308" width="7" height="32" rx="2" fill="#7A5C3A"/>
                        <circle cx="303" cy="298" r="18" fill="#6AAA72"/>
                        <circle cx="290" cy="308" r="13" fill="#5A9C64"/>
                        <rect x="720" y="305" width="7" height="35" rx="2" fill="#7A5C3A"/>
                        <circle cx="723" cy="292" r="20" fill="#5FA06A"/>
                        <circle cx="738" cy="304" r="14" fill="#6FB078"/>
                      </g>
                      {/* streetlights */}
                      <g stroke="#5B6F80" strokeWidth="4" strokeLinecap="round">
                        <line x1="360" y1="260" x2="360" y2="355"/>
                        <line x1="360" y1="262" x2="385" y2="262"/>
                        <line x1="440" y1="260" x2="440" y2="355"/>
                        <line x1="440" y1="262" x2="415" y2="262"/>
                      </g>
                      <g fill="#F7E7A1">
                        <circle cx="387" cy="268" r="5"/><circle cx="413" cy="268" r="5"/>
                        <ellipse cx="387" cy="290" rx="18" ry="24" fill="#F7E7A1" fillOpacity="0.15"/>
                        <ellipse cx="413" cy="290" rx="18" ry="24" fill="#F7E7A1" fillOpacity="0.15"/>
                      </g>
                      {/* digital monitoring markers */}
                      <g>
                        <circle cx="500" cy="170" r="18" fill="#087E8B" fillOpacity="0.18" stroke="#087E8B" strokeWidth="1.5"/>
                        <circle cx="500" cy="170" r="4" fill="#087E8B"/>
                        <path d="M500 152 L500 142 M518 170 L528 170 M500 188 L500 198 M482 170 L472 170" stroke="#087E8B" strokeWidth="1.5" strokeLinecap="round"/>
                        <path d="M130 150 L130 135 L175 135" stroke="#42B7A5" strokeWidth="1.5" strokeDasharray="4 3" fill="none"/>
                        <circle cx="130" cy="150" r="3" fill="#42B7A5"/>
                        <rect x="176" y="126" width="62" height="20" rx="10" fill="white" fillOpacity="0.85" stroke="#42B7A5" strokeWidth="1"/>
                        <text x="207" y="140" textAnchor="middle" fontSize="9" fill="#123B5D" fontFamily="Inter, sans-serif" fontWeight="600">Asset OK</text>
                      </g>
                      {/* person */}
                      <g>
                        <circle cx="330" cy="395" r="7" fill="#F2D6C2"/>
                        <path d="M330 402 C322 404 318 418 318 430 L342 430 C342 418 338 404 330 402 Z" fill="#123B5D"/>
                        <line x1="322" y1="430" x2="320" y2="450" stroke="#5B6F80" strokeWidth="3" strokeLinecap="round"/>
                        <line x1="338" y1="430" x2="340" y2="450" stroke="#5B6F80" strokeWidth="3" strokeLinecap="round"/>
                      </g>
                    </svg>
                  </div>
                  <p className="mt-3 text-[11px] text-[var(--color-text-muted)]">
                    Placeholder illustration. Final custom 3D city infrastructure artwork will be supplied by the project owner.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Live Overview */}
      <section className="container-shell section-block">
        <motion.div {...anim()}>
          <div className="flex items-end justify-between gap-6 flex-wrap section-heading">
            <div>
              <p className="section-kicker">Public snapshot</p>
              <h2 className="section-title">{t('home.overviewTitle')}</h2>
              <p className="section-lead">{t('home.overviewBody')}</p>
            </div>
            <span className="text-[12px] text-[var(--color-text-muted)] bg-[var(--color-surface)] border border-[var(--color-border)] px-3 py-1.5 rounded-full">{t('common.demoData')}</span>
          </div>
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard label="Reports tracked" value="—" note="Live data in a later phase" icon={<ClipboardCheck className="h-5 w-5" />} tone="teal" />
            <StatCard label="Issues resolved" value="—" note="Live data in a later phase" icon={<CheckCircle2 className="h-5 w-5" />} tone="navy" />
            <StatCard label="Assets monitored" value="—" note="Live data in a later phase" icon={<Building2 className="h-5 w-5" />} tone="amber" />
            <StatCard label="Avg. response" value="—" note="Live data in a later phase" icon={<Clock className="h-5 w-5" />} tone="neutral" />
          </div>
        </motion.div>
      </section>

      {/* Map + Recent Reports */}
      <section className="bg-[var(--color-surface-alt)] border-y border-[var(--color-border)]">
        <div className="container-shell section-block grid lg:grid-cols-2 gap-8">
          <motion.div {...anim()}>
            <Card padding="lg" className="h-full">
              <CardHeader icon={<MapPin className="h-5 w-5" />} title={t('home.mapTitle')} subtitle={t('home.mapBody')} action={<Link to="/community-map" className="text-[13px] font-medium text-[var(--color-action)] hover:underline">Open map</Link>} />
              <div className="rounded-[12px] border border-[var(--color-border)] bg-[linear-gradient(180deg,#D9EBF2_0%,#D7E8D8_100%)] dark:bg-[linear-gradient(180deg,#1D3444_0%,#1B332D_100%)] aspect-[16/10] relative overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center px-6">
                    <MapPin className="h-8 w-8 text-[var(--color-action)] mx-auto mb-3 opacity-70" />
                    <p className="text-[14px] font-medium text-[var(--color-text)]">Interactive community map</p>
                    <p className="text-[13px] text-[var(--color-text-muted)] mt-1">Map data connection planned for a later phase.</p>
                  </div>
                </div>
                {/* decorative pins */}
                <span className="absolute top-[28%] left-[24%] h-3 w-3 rounded-full bg-[#D97706] ring-4 ring-[#D97706]/20" />
                <span className="absolute top-[52%] left-[58%] h-3 w-3 rounded-full bg-[#16845B] ring-4 ring-[#16845B]/20" />
                <span className="absolute top-[40%] left-[72%] h-3 w-3 rounded-full bg-[#2878C7] ring-4 ring-[#2878C7]/20" />
                <span className="absolute top-[62%] left-[35%] h-3 w-3 rounded-full bg-[#C44545] ring-4 ring-[#C44545]/20" />
              </div>
            </Card>
          </motion.div>
          <motion.div {...anim(0.05)}>
            <Card padding="lg" className="h-full">
              <CardHeader icon={<ClipboardCheck className="h-5 w-5" />} title={t('home.recentTitle')} subtitle={t('home.recentBody')} action={<Link to="/search-reports" className="text-[13px] font-medium text-[var(--color-action)] hover:underline">Search reports</Link>} />
              <div className="space-y-3">
                {[
                  { title: 'Streetlight not working', area: 'Ward 12, Main Road', status: 'progress' as const, time: 'Sample' },
                  { title: 'Pothole near school crossing', area: 'Ward 4, School Street', status: 'info' as const, time: 'Sample' },
                  { title: 'Park bench damaged', area: 'Ward 7, Central Park', status: 'success' as const, time: 'Sample' },
                  { title: 'Drainage blockage reported', area: 'Ward 2, Market Area', status: 'awaiting' as const, time: 'Sample' },
                ].map((r) => (
                  <div key={r.title} className="flex items-center gap-4 p-3 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)]">
                    <div className="h-9 w-9 rounded-[8px] bg-[var(--color-action-soft)] text-[var(--color-action)] flex items-center justify-center shrink-0">
                      <AlertTriangle className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[14px] font-medium text-[var(--color-text)] truncate">{r.title}</p>
                      <p className="text-[12px] text-[var(--color-text-muted)] truncate">{r.area}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <StatusBadge tone={r.status} />
                      <p className="text-[11px] text-[var(--color-text-muted)] mt-1">{r.time}</p>
                    </div>
                  </div>
                ))}
                <p className="text-[12px] text-[var(--color-text-muted)] pt-1">{t('common.demoData')}</p>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section className="container-shell section-block">
        <motion.div {...anim()}>
          <div className="section-heading max-w-[680px]">
            <p className="section-kicker">Process</p>
            <h2 className="section-title">{t('home.howTitle')}</h2>
            <p className="section-lead">{t('home.howBody')}</p>
          </div>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {[
              { icon: <ClipboardCheck className="h-5 w-5" />, title: 'Report an Issue', body: 'Citizens submit a clear report with location, category, and details.', n: '01' },
              { icon: <Clock className="h-5 w-5" />, title: 'Receive Report ID', body: 'A trackable report ID is issued so progress stays visible from the start.', n: '02' },
              { icon: <Users className="h-5 w-5" />, title: 'Review and Assignment', body: 'Administrators review the report and assign the right maintenance team.', n: '03' },
              { icon: <Building2 className="h-5 w-5" />, title: 'Maintenance Work', body: 'Staff carry out the work and update progress through the system.', n: '04' },
              { icon: <ShieldCheck className="h-5 w-5" />, title: 'Verification', body: 'Completed work is checked to confirm the issue is properly resolved.', n: '05' },
              { icon: <CheckCircle2 className="h-5 w-5" />, title: 'Resolution', body: 'The report is closed with a transparent record for future reference.', n: '06' },
            ].map((s) => (
              <Card key={s.n} padding="lg" className="relative h-full">
                <span className="absolute top-5 right-5 text-[12px] font-semibold text-[var(--color-text-muted)]/60">{s.n}</span>
                <div className="h-11 w-11 rounded-[12px] bg-[var(--color-action-soft)] text-[var(--color-action)] flex items-center justify-center mb-5">{s.icon}</div>
                <h3 className="text-[18px] font-semibold text-[var(--color-text)]">{s.title}</h3>
                <p className="mt-2 text-[14px] text-[var(--color-text-muted)] leading-relaxed">{s.body}</p>
              </Card>
            ))}
          </div>
        </motion.div>
      </section>

      {/* About / FAQ */}
      <section className="bg-[var(--color-surface-alt)] border-y border-[var(--color-border)]">
        <div className="container-shell section-block grid lg:grid-cols-2 gap-10 items-start">
          <motion.div {...anim()}>
            <p className="section-kicker">About</p>
            <h2 className="section-title mb-4">{t('home.aboutTitle')}</h2>
            <p className="text-[16px] text-[var(--color-text-muted)] leading-relaxed mb-6 max-w-[560px]">{t('home.aboutBody')}</p>
            <div className="grid grid-cols-2 gap-4 max-w-[420px]">
              {[{k:'Transparent',v:'Clear status and history'},{k:'Coordinated',v:'Citizens, staff, admins'}].map((x)=> (
                <div key={x.k} className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                  <p className="text-[14px] font-semibold text-[var(--color-text)]">{x.k}</p>
                  <p className="text-[12px] text-[var(--color-text-muted)] mt-1">{x.v}</p>
                </div>
              ))}
            </div>
          </motion.div>
          <motion.div {...anim(0.05)}>
            <p className="section-kicker">FAQ</p>
            <h3 className="text-[22px] font-semibold text-[var(--color-text)] mb-4">Common questions</h3>
            <div className="space-y-3">
              {[
                { q: 'Who can report an issue?', a: 'Citizens can report public infrastructure problems. Reporting workflow will be enabled in a later phase.' },
                { q: 'How is progress tracked?', a: 'Each report moves through clear statuses so citizens, staff, and administrators share the same view.' },
                { q: 'Is this an official government system?', a: 'KaryaDrishti is an academic project foundation designed for civic infrastructure management use cases.' },
              ].map((f) => (
                <details key={f.q} className="group rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-4">
                  <summary className="flex items-center justify-between gap-4 cursor-pointer list-none text-[14px] font-medium text-[var(--color-text)]">
                    {f.q}
                    <ChevronDown className="h-4 w-4 text-[var(--color-text-muted)] transition-transform duration-200 group-open:rotate-180 shrink-0" />
                  </summary>
                  <p className="mt-3 text-[14px] text-[var(--color-text-muted)] leading-relaxed pr-6">{f.a}</p>
                </details>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Calendar / Feedback / Contact */}
      <section className="container-shell section-block">
        <motion.div {...anim()} className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          <Card padding="lg">
            <CardHeader icon={<CalendarDays className="h-5 w-5" />} title={t('home.calendarTitle')} subtitle={t('home.calendarBody')} action={<Link to="/maintenance-calendar" className="text-[13px] font-medium text-[var(--color-action)] hover:underline">View calendar</Link>} />
            <div className="rounded-[10px] border border-dashed border-[var(--color-border)] bg-[var(--color-bg)] p-6 text-center text-[14px] text-[var(--color-text-muted)] min-h-[120px] flex items-center justify-center">
              Public maintenance schedule preview (no data connected).
            </div>
          </Card>
          <Card padding="lg">
            <CardHeader icon={<MessageSquarePlus className="h-5 w-5" />} title={t('home.feedbackTitle')} subtitle={t('home.feedbackBody')} />
            <Link to="/contact"><Button variant="secondary">Share feedback</Button></Link>
          </Card>
          <Card padding="lg">
            <CardHeader icon={<Phone className="h-5 w-5" />} title={t('home.contactTitle')} subtitle={t('home.contactBody')} />
            <div className="flex flex-col gap-3 text-[14px] text-[var(--color-text-muted)]">
              <span className="inline-flex items-center gap-2"><Mail className="h-4 w-4 text-[var(--color-action)]" /> Official email: to be provided by the project owner</span>
              <span className="inline-flex items-center gap-2"><Phone className="h-4 w-4 text-[var(--color-action)]" /> Official phone: to be provided by the deploying authority</span>
            </div>
          </Card>
        </motion.div>
      </section>

      {/* Bottom CTA */}
      <section className="container-shell pb-20">
        <motion.div {...anim()} className="rounded-[20px] bg-[linear-gradient(135deg,#123B5D_0%,#0C6472_100%)] p-8 sm:p-12 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div>
            <h2 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.01em]">Ready to improve public infrastructure?</h2>
            <p className="mt-3 text-[15px] text-white/80 max-w-[560px] leading-relaxed">Join KaryaDrishti to report issues, track progress, and support transparent civic maintenance.</p>
          </div>
          <div className="flex gap-3 shrink-0 flex-wrap">
            <Link to="/register"><Button size="lg" magnetic className="bg-white !text-[#123B5D] hover:bg-white/92">{t('nav.register')}</Button></Link>
            <Link to="/about"><Button size="lg" variant="outline" magnetic className="border-white/40 !text-white hover:bg-white/10">{t('common.learnMore')}</Button></Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
