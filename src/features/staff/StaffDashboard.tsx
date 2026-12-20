import { Card, CardHeader, StatusBadge } from '@/components/ui';
import { ClipboardList, Clock, CheckCircle2, AlertTriangle, CalendarDays, Wrench } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

const sampleTasks = [
  { id: 'TSK-21', title: 'Repair streetlight', area: 'Ward 12, Main Road', status: 'progress' as const, due: 'Sample' },
  { id: 'TSK-18', title: 'Fill pothole', area: 'Ward 4, School Street', status: 'awaiting' as const, due: 'Sample' },
  { id: 'TSK-15', title: 'Replace park bench', area: 'Ward 7, Central Park', status: 'verification' as const, due: 'Sample' },
];

export function StaffDashboard() {
  const reduce = useReducedMotion();
  const anim = (d = 0) => reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.38, delay: d, ease: [0.22, 1, 0.36, 1] as const } };

  return (
    <div className="space-y-6">
      <motion.div {...anim(0)} className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="section-kicker mb-3">Maintenance staff dashboard</p>
          <h1 className="page-title">Welcome back</h1>
          <p className="mt-2 text-[15px] text-[var(--color-text-muted)] leading-relaxed max-w-[700px]">Your assignments, responsibilities, and schedule at a glance. <span>Sample layout preview.</span></p>
        </div>
        <div className="flex items-center gap-3 px-4 py-3 rounded-[16px] bg-[var(--color-surface)] border border-[var(--color-border)] shadow-[var(--shadow-xs)]">
          <div>
            <p className="text-[13px] font-medium text-[var(--color-text)]">Work availability</p>
            <p className="text-[12px] text-[var(--color-text-muted)]">Placeholder control</p>
          </div>
          <button type="button" className="relative inline-flex h-7 w-12 items-center rounded-full bg-[#16845B]/20 border border-[#16845B]/25 transition-colors" aria-label="Availability toggle (placeholder)" aria-pressed="true" title="Availability control will be connected in a later phase">
            <span className="inline-block h-5 w-5 translate-x-6 rounded-full bg-[#16845B] shadow-sm transition-transform" />
          </button>
          <span className="text-[12px] font-semibold text-[#16845B]">Available</span>
        </div>
      </motion.div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Assigned tasks', value: '—', note: 'Demo layout', icon: <ClipboardList className="h-5 w-5" />, tone: 'bg-[rgba(8,126,139,0.1)] text-[var(--color-teal)]' },
          { label: 'Awaiting acceptance', value: '—', note: 'Demo layout', icon: <Clock className="h-5 w-5" />, tone: 'bg-[rgba(230,162,60,0.12)] text-[#C7851C] dark:text-[var(--color-amber)]' },
          { label: 'Completed', value: '—', note: 'Demo layout', icon: <CheckCircle2 className="h-5 w-5" />, tone: 'bg-[rgba(22,132,91,0.1)] text-[#16845B]' },
          { label: 'Overdue', value: '—', note: 'Demo layout', icon: <AlertTriangle className="h-5 w-5" />, tone: 'bg-[rgba(196,69,69,0.1)] text-[#C44545]' },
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
            <CardHeader title="Active Tasks" subtitle="Tasks currently assigned to you." action={<span className="text-[12px] text-[var(--color-text-muted)] px-2.5 py-1 rounded-md bg-[var(--color-surface-alt)] border border-[var(--color-border)]">Demo</span>} />
            <div className="overflow-x-auto">
              <table className="w-full text-[14px] min-w-[560px]">
                <thead><tr className="border-b border-[var(--color-border)] text-left text-[12px] uppercase tracking-[0.06em] text-[var(--color-text-muted)]"><th className="py-3 pr-4 font-semibold">Task</th><th className="py-3 pr-4 font-semibold">Location</th><th className="py-3 pr-4 font-semibold">Status</th><th className="py-3 font-semibold">Due</th></tr></thead>
                <tbody>
                  {sampleTasks.map((r) => (
                    <tr key={r.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-surface-alt)]/50 transition-colors">
                      <td className="py-4 pr-4"><span className="font-medium text-[var(--color-text)]">{r.title}</span><span className="block text-[12px] text-[var(--color-text-muted)] mt-0.5">{r.id} · demo</span></td>
                      <td className="py-4 pr-4 text-[var(--color-text-muted)]">{r.area}</td>
                      <td className="py-4 pr-4"><StatusBadge tone={r.status} /></td>
                      <td className="py-4 text-[var(--color-text-muted)]">{r.due}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </motion.div>

        <motion.div {...anim(0.2)}>
          <Card padding="lg" className="h-full">
            <CardHeader icon={<CalendarDays className="h-5 w-5" />} title="Task Deadlines & Reminders" subtitle="Upcoming items (sample)." />
            <div className="space-y-3">
              {[
                { title: 'Repair streetlight', when: 'Due: sample', tone: 'progress' as const },
                { title: 'Routine inspection', when: 'Scheduled: sample', tone: 'info' as const },
                { title: 'Follow-up verification', when: 'Reminder: sample', tone: 'verification' as const },
              ].map((d) => (
                <div key={d.title} className="p-4 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-bg)] hover:bg-[var(--color-surface-alt)]/60 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[14px] font-medium text-[var(--color-text)]">{d.title}</p>
                    <StatusBadge tone={d.tone} />
                  </div>
                  <p className="text-[12px] text-[var(--color-text-muted)] mt-1.5">{d.when}</p>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div {...anim(0.24)}>
          <Card padding="lg" className="h-full">
            <CardHeader icon={<Wrench className="h-5 w-5" />} title="My Responsibilities" subtitle="Assets/areas assigned to you (preview)." />
            <ul className="space-y-3">
              {['Streetlights - Ward 12', 'Road maintenance - Ward 4', 'Public park facilities - Ward 7'].map((r) => (
                <li key={r} className="flex items-center gap-3 p-3.5 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg)]">
                  <span className="h-2 w-2 rounded-full bg-[var(--color-aqua)] shrink-0" />
                  <span className="text-[14px] text-[var(--color-text)] flex-1">{r}</span>
                  <span className="text-[11px] text-[var(--color-text-muted)] px-2 py-1 rounded-md bg-[var(--color-surface)] border border-[var(--color-border)]">Demo</span>
                </li>
              ))}
            </ul>
          </Card>
        </motion.div>
        <motion.div {...anim(0.28)}>
          <Card padding="lg" className="h-full">
            <CardHeader title="Skills Summary" subtitle="Profile skills (preview)." />
            <div className="flex flex-wrap gap-2.5">
              {['Electrical repair', 'Road maintenance', 'Inspection', 'Public facilities', 'Safety checks'].map((s) => (
                <span key={s} className="inline-flex px-3.5 py-2 rounded-full bg-[var(--color-surface-alt)] border border-[var(--color-border)] text-[13px] text-[var(--color-text)]">{s}</span>
              ))}
            </div>
            <p className="mt-5 text-[12px] text-[var(--color-text-muted)] leading-relaxed">Skills and profile management will be connected in a later phase.</p>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
