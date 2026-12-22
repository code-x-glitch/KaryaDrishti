import { Card, CardHeader, StatusBadge } from '@/components/ui';
import { FileText, Building2, Users, AlertTriangle, Clock, CheckCircle2, ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';


const demoReports = [
  {
    id: 'KD-101',
    title: 'Streetlight not working',
    cat: 'Electrical',
    status: 'progress',
    p: 'High',
  },
  {
    id: 'KD-100',
    title: 'Drainage blockage',
    cat: 'Sanitation',
    status: 'awaiting',
    p: 'Medium',
  },
  {
    id: 'KD-099',
    title: 'Pothole near school',
    cat: 'Roads',
    status: 'info',
    p: 'High',
  },
  {
    id: 'KD-091',
    title: 'Park bench damaged',
    cat: 'Parks',
    status: 'success',
    p: 'Low',
  },
] as const;

const totalDemoReports = demoReports.length;

const demoReportAnalytics = [
  {
    label: 'Resolved',
    count: demoReports.filter((report) => report.status === 'success').length,
    color: 'var(--status-success)',
  },
  {
    label: 'In progress',
    count: demoReports.filter((report) => report.status === 'progress').length,
    color: 'var(--status-progress)',
  },
  {
    label: 'Awaiting',
    count: demoReports.filter((report) => report.status === 'awaiting').length,
    color: 'var(--status-awaiting)',
  },
  {
    label: 'Under review',
    count: demoReports.filter((report) => report.status === 'info').length,
    color: '#2878C7',
  },
].map((item) => ({
  ...item,
  percentage: totalDemoReports
    ? Math.round((item.count / totalDemoReports) * 100)
    : 0,
}));


export function AdminDashboard() {
  const reduce = useReducedMotion();
  const anim = (d = 0) => reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.38, delay: d, ease: [0.22, 1, 0.36, 1] as const } };

  return (
    <div className="space-y-6">
      <motion.div {...anim(0)}>
        <p className="section-kicker mb-3">Administrator dashboard</p>
        <h1 className="page-title">System overview</h1>
        <p className="mt-2 text-[15px] text-[var(--color-text-muted)] leading-relaxed max-w-[760px]">Monitor reports, assets, maintenance, and users across KaryaDrishti. <span>Sample layout preview.</span></p>
      </motion.div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Open reports', value: '—', note: 'Demo layout', icon: <FileText className="h-5 w-5" />, tone: 'bg-[rgba(8,126,139,0.1)] text-[var(--color-teal)]' },
          { label: 'Assets tracked', value: '—', note: 'Demo layout', icon: <Building2 className="h-5 w-5" />, tone: 'bg-[rgba(18,59,93,0.08)] text-[var(--color-navy)] dark:bg-[rgba(66,183,165,0.12)] dark:text-[var(--color-aqua)]' },
          { label: 'Staff available', value: '—', note: 'Demo layout', icon: <Users className="h-5 w-5" />, tone: 'bg-[rgba(22,132,91,0.1)] text-[#16845B]' },
          { label: 'Overdue items', value: '—', note: 'Demo layout', icon: <AlertTriangle className="h-5 w-5" />, tone: 'bg-[rgba(230,162,60,0.12)] text-[#C7851C] dark:text-[var(--color-amber)]' },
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
            <CardHeader title="Recent Reports" subtitle="Latest infrastructure reports (demonstration)." action={<span className="text-[12px] text-[var(--color-text-muted)] px-2.5 py-1 rounded-md bg-[var(--color-surface-alt)] border border-[var(--color-border)]">Demo</span>} />
            <div className="overflow-x-auto">
              <table className="w-full text-[14px] min-w-[620px]">
                <thead><tr className="border-b border-[var(--color-border)] text-left text-[12px] uppercase tracking-[0.06em] text-[var(--color-text-muted)]"><th className="py-3 pr-4 font-semibold">Report</th><th className="py-3 pr-4 font-semibold">Category</th><th className="py-3 pr-4 font-semibold">Status</th><th className="py-3 font-semibold">Priority</th></tr></thead>
                <tbody>
                  {demoReports.map((r) => (
                    <tr key={r.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-surface-alt)]/50 transition-colors">
                      <td className="py-4 pr-4"><span className="font-medium text-[var(--color-text)]">{r.title}</span><span className="block text-[12px] text-[var(--color-text-muted)] mt-0.5">{r.id} · demo</span></td>
                      <td className="py-4 pr-4 text-[var(--color-text-muted)]">{r.cat}</td>
                      <td className="py-4 pr-4"><StatusBadge tone={r.status} /></td>
                      <td className="py-4 text-[var(--color-text-muted)]">{r.p}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </motion.div>

        <motion.div {...anim(0.2)}>
          <Card padding="lg" className="h-full">
            <CardHeader title="Pending Staff Applications" subtitle="Applications awaiting review (demo)." />
            <div className="space-y-3">
              {[
                { name: 'Sample Applicant A', role: 'Electrician', time: 'Sample' },
                { name: 'Sample Applicant B', role: 'Road maintenance', time: 'Sample' },
                { name: 'Sample Applicant C', role: 'Sanitation', time: 'Sample' },
              ].map((a) => (
                <div key={a.name} className="flex items-center gap-3 p-3 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-bg)] hover:bg-[var(--color-surface-alt)]/60 transition-colors">
                  <div className="h-10 w-10 rounded-full bg-[var(--color-action-soft)] text-[var(--color-action)] flex items-center justify-center text-[12px] font-semibold shrink-0">{a.name.split(' ').slice(1,3).map(p=>p[0]).join('')}</div>
                  <div className="min-w-0 flex-1"><p className="text-[14px] font-medium text-[var(--color-text)] truncate">{a.name}</p><p className="text-[12px] text-[var(--color-text-muted)]">{a.role}</p></div>
                  <span className="text-[11px] text-[var(--color-text-muted)]">{a.time}</span>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
        <motion.div {...anim(0.24)}>
          <Card padding="lg" className="h-full">
            <CardHeader title="Report analytics" subtitle="Preview only." />
            <div className="space-y-5">
              {demoReportAnalytics.map((b) => (
                <div key={b.label}>
                  <div className="flex justify-between text-[13px] mb-2"><span className="text-[var(--color-text-muted)]">{b.label}</span><span className="text-[var(--color-text)] font-medium">{b.percentage}%</span></div>
                  <div className="h-2.5 rounded-full bg-[var(--color-surface-alt)] overflow-hidden">
                    <motion.div className="h-full rounded-full" initial={reduce ? false : { width: 0 }} whileInView={{ width: `${b.percentage}%` }} viewport={{ once: true }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} style={{ background: b.color }} />
                  </div>
                </div>
              ))}
              <p className="text-[12px] text-[var(--color-text-muted)] pt-1">
  Calculated from {totalDemoReports} sample reports. Demonstration data only.
</p>
            </div>
          </Card>
        </motion.div>

        <motion.div {...anim(0.28)}>
          <Card padding="lg" className="h-full">
            <CardHeader title="Asset registry summary" subtitle="Preview only." />
            <div className="space-y-1">
              {['Roads & footpaths','Streetlights','Water & drainage','Parks & public facilities'].map((a) => (
                <div key={a} className="flex items-center justify-between text-[14px] py-3 border-b border-[var(--color-border)] last:border-0">
                  <span className="text-[var(--color-text)]">{a}</span>
                  <span className="inline-flex items-center gap-1 text-[var(--color-text-muted)]">— <ArrowUpRight className="h-3.5 w-3.5 opacity-40" /></span>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        <motion.div {...anim(0.32)}>
          <Card padding="lg" className="h-full">
            <CardHeader title="System activity" subtitle="Recent events (demo)." />
            <div className="space-y-4">
              {[
                { icon: <CheckCircle2 className="h-4 w-4 text-[#16845B]" />, text: 'Report KD-091 marked resolved' },
                { icon: <Clock className="h-4 w-4 text-[#D97706]" />, text: 'Task TSK-18 awaiting acceptance' },
                { icon: <Users className="h-4 w-4 text-[var(--color-action)]" />, text: 'New staff application received' },
                { icon: <FileText className="h-4 w-4 text-[#2878C7]" />, text: 'New report submitted (sample)' },
              ].map((e, i) => (
                <div key={i} className="flex gap-3 text-[13px] items-start">
                  <span className="mt-0.5 shrink-0 h-8 w-8 rounded-[10px] bg-[var(--color-surface-alt)] border border-[var(--color-border)] flex items-center justify-center">{e.icon}</span>
                  <span className="text-[var(--color-text-muted)] pt-1.5 leading-relaxed">{e.text}</span>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
