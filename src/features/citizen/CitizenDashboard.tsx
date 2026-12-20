import { Card, CardHeader, StatusBadge, Button } from '@/components/ui';
import { FileText, CheckCircle2, Clock, Bell, Plus, MapPin, ArrowRight, TrendingUp, MessageSquarePlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

const sampleReports = [
  { id: 'KD-101', title: 'Streetlight not working', area: 'Ward 12, Main Road', status: 'progress' as const, date: 'Sample date' },
  { id: 'KD-098', title: 'Pothole near school crossing', area: 'Ward 4, School Street', status: 'info' as const, date: 'Sample date' },
  { id: 'KD-091', title: 'Park bench damaged', area: 'Ward 7, Central Park', status: 'success' as const, date: 'Sample date' },
];

export function CitizenDashboard() {
  const reduce = useReducedMotion();
  const anim = (d = 0) => reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.38, delay: d, ease: [0.22, 1, 0.36, 1] as const } };

  return (
    <div className="space-y-6">
      <motion.div {...anim(0)} className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="section-kicker mb-3">Citizen dashboard</p>
          <h1 className="page-title">Welcome back</h1>
          <p className="mt-2 text-[15px] text-[var(--color-text-muted)] leading-relaxed max-w-[700px]">Track your reports and stay informed about community infrastructure. <span className="text-[var(--color-text-muted)]">Sample layout preview.</span></p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} disabled title="Report submission is enabled in a later phase">Report an Issue</Button>
      </motion.div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'My reports', value: '—', note: 'Demo layout', icon: <FileText className="h-5 w-5" />, tone: 'bg-[rgba(8,126,139,0.1)] text-[var(--color-teal)]' },
          { label: 'In progress', value: '—', note: 'Demo layout', icon: <Clock className="h-5 w-5" />, tone: 'bg-[rgba(230,162,60,0.12)] text-[#C7851C] dark:text-[var(--color-amber)]' },
          { label: 'Resolved', value: '—', note: 'Demo layout', icon: <CheckCircle2 className="h-5 w-5" />, tone: 'bg-[rgba(22,132,91,0.1)] text-[#16845B]' },
          { label: 'Notifications', value: '—', note: 'Demo layout', icon: <Bell className="h-5 w-5" />, tone: 'bg-[rgba(18,59,93,0.08)] text-[var(--color-navy)] dark:bg-[rgba(66,183,165,0.12)] dark:text-[var(--color-aqua)]' },
        ].map((s, i) => (
          <motion.div key={s.label} {...anim(0.05 + i * 0.04)}>
            <Card padding="md" className="h-full hover:shadow-[var(--shadow-md)] transition-all duration-300 hover:-translate-y-[1px]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[13px] font-medium text-[var(--color-text-muted)]">{s.label}</p>
                  <p className="mt-3 text-[30px] font-bold text-[var(--color-text)] tracking-[-0.02em] leading-none">{s.value}</p>
                  <p className="mt-2 text-[11px] text-[var(--color-text-muted)]">{s.note}</p>
                </div>
                <div className={`h-10 w-10 rounded-[12px] flex items-center justify-center shrink-0 ${s.tone}`}>{s.icon}</div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid xl:grid-cols-3 gap-6">
        <motion.div {...anim(0.16)} className="xl:col-span-2">
          <Card padding="lg" className="h-full">
            <CardHeader title="My Reports" subtitle="Recent reports you have submitted." action={<Link to="/citizen/reports" className="text-[13px] font-medium text-[var(--color-action)] hover:underline inline-flex items-center gap-1">View all <ArrowRight className="h-3.5 w-3.5" /></Link>} />
            <div className="overflow-x-auto">
              <table className="w-full text-[14px] min-w-[560px]">
                <thead><tr className="border-b border-[var(--color-border)] text-left text-[12px] uppercase tracking-[0.06em] text-[var(--color-text-muted)]"><th className="py-3 pr-4 font-semibold">Report</th><th className="py-3 pr-4 font-semibold">Location</th><th className="py-3 pr-4 font-semibold">Status</th><th className="py-3 font-semibold">Date</th></tr></thead>
                <tbody>
                  {sampleReports.map((r) => (
                    <tr key={r.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-surface-alt)]/50 transition-colors">
                      <td className="py-4 pr-4"><span className="font-medium text-[var(--color-text)]">{r.title}</span><span className="block text-[12px] text-[var(--color-text-muted)] mt-0.5">{r.id} · demo</span></td>
                      <td className="py-4 pr-4 text-[var(--color-text-muted)]">{r.area}</td>
                      <td className="py-4 pr-4"><StatusBadge tone={r.status} /></td>
                      <td className="py-4 text-[var(--color-text-muted)]">{r.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </motion.div>

        <motion.div {...anim(0.2)}>
          <Card padding="lg" className="h-full">
            <CardHeader title="Notifications" subtitle="Recent updates." action={<Link to="/citizen/notifications" className="text-[13px] font-medium text-[var(--color-action)] hover:underline">View all</Link>} />
            <div className="space-y-4">
              {[
                { title: 'Report status updated', body: 'KD-101 moved to In Progress.', time: 'Sample' },
                { title: 'Issue resolved', body: 'KD-091 was marked resolved.', time: 'Sample' },
                { title: 'Welcome to KaryaDrishti', body: 'Your dashboard is ready.', time: 'Sample' },
              ].map((n) => (
                <div key={n.title} className="flex gap-3 p-3 rounded-[12px] hover:bg-[var(--color-surface-alt)] transition-colors">
                  <span className="mt-1.5 h-2 w-2 rounded-full bg-[var(--color-action)] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium text-[var(--color-text)]">{n.title}</p>
                    <p className="text-[13px] text-[var(--color-text-muted)] mt-0.5 leading-relaxed">{n.body}</p>
                    <p className="text-[11px] text-[var(--color-text-muted)] mt-1">{n.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div {...anim(0.24)}>
          <Card padding="lg" className="h-full">
            <CardHeader icon={<MapPin className="h-5 w-5" />} title="Community Map" subtitle="Nearby issues and assets (preview)." action={<Link to="/citizen/map" className="text-[13px] font-medium text-[var(--color-action)] hover:underline">Open map</Link>} />
            <div className="rounded-[14px] border border-[var(--color-border)] bg-[linear-gradient(180deg,#D9EBF2_0%,#D7E8D8_100%)] dark:bg-[linear-gradient(180deg,#1D3444_0%,#1B332D_100%)] h-[240px] relative overflow-hidden">
              <div className="absolute inset-0 opacity-40" style={{ backgroundImage: 'linear-gradient(to right, rgba(18,59,93,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(18,59,93,0.08) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
              <span className="absolute top-[30%] left-[24%] h-3 w-3 rounded-full bg-[#D97706] ring-4 ring-[#D97706]/15" />
              <span className="absolute top-[52%] left-[58%] h-3 w-3 rounded-full bg-[#16845B] ring-4 ring-[#16845B]/15" />
              <span className="absolute top-[40%] left-[72%] h-3 w-3 rounded-full bg-[#2878C7] ring-4 ring-[#2878C7]/15" />
              <div className="absolute inset-0 flex items-end p-4">
                <div className="bg-[var(--color-surface)]/90 backdrop-blur-sm border border-[var(--color-border)] rounded-[10px] px-3 py-2 text-[12px] text-[var(--color-text-muted)] shadow-[var(--shadow-sm)]">Map preview (data connected later)</div>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div {...anim(0.28)}>
          <Card padding="lg" className="h-full">
            <CardHeader title="Quick Actions" subtitle="Common actions (placeholders in Phase 1)." />
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                { label: 'Report an Issue', to: '/citizen/reports', icon: <Plus className="h-4 w-4" /> },
                { label: 'Track Reports', to: '/citizen/reports', icon: <TrendingUp className="h-4 w-4" /> },
                { label: 'View Map', to: '/citizen/map', icon: <MapPin className="h-4 w-4" /> },
                { label: 'Give Feedback', to: '/citizen/feedback', icon: <MessageSquarePlus className="h-4 w-4" /> },
              ].map((a) => (
                <Link key={a.label} to={a.to} className="group flex items-center gap-3 p-4 rounded-[14px] border border-[var(--color-border)] hover:bg-[var(--color-surface-alt)] hover:border-[color-mix(in_srgb,var(--color-action)_22%,var(--color-border))] text-[14px] font-medium text-[var(--color-text)] transition-all duration-200">
                  <span className="h-9 w-9 rounded-[10px] bg-[var(--color-action-soft)] text-[var(--color-action)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">{a.icon}</span>
                  <span className="flex-1">{a.label}</span>
                  <ArrowRight className="h-4 w-4 text-[var(--color-text-muted)] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                </Link>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
