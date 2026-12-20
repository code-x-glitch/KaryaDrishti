import { Card, CardHeader, StatusBadge } from '@/components/ui';
import { StatCard } from '@/components/shared/StatCard';
import { ClipboardList, Clock, CheckCircle2, AlertTriangle, CalendarDays, Wrench } from 'lucide-react';

const sampleTasks = [
  { id: 'TSK-21', title: 'Repair streetlight', area: 'Ward 12, Main Road', status: 'progress' as const, due: 'Sample' },
  { id: 'TSK-18', title: 'Fill pothole', area: 'Ward 4, School Street', status: 'awaiting' as const, due: 'Sample' },
  { id: 'TSK-15', title: 'Replace park bench', area: 'Ward 7, Central Park', status: 'verification' as const, due: 'Sample' },
];

export function StaffDashboard() {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--color-action)] mb-2">Maintenance staff dashboard</p>
          <h1 className="text-[30px] font-bold text-[var(--color-text)] tracking-[-0.01em]">Welcome back</h1>
          <p className="mt-1 text-[14px] text-[var(--color-text-muted)]">Your assignments, responsibilities, and schedule at a glance. <span className="italic">Sample layout preview.</span></p>
        </div>
        <div className="flex items-center gap-3 p-3 rounded-[12px] bg-[var(--color-surface)] border border-[var(--color-border)]">
          <div>
            <p className="text-[13px] font-medium text-[var(--color-text)]">Work availability</p>
            <p className="text-[12px] text-[var(--color-text-muted)]">Placeholder control</p>
          </div>
          <button type="button" className="relative inline-flex h-6 w-11 items-center rounded-full bg-[#16845B]/25 border border-[#16845B]/30" aria-label="Availability toggle (placeholder)" aria-pressed="true" title="Availability control will be connected in a later phase">
            <span className="inline-block h-4 w-4 translate-x-6 rounded-full bg-[#16845B] transition-transform" />
          </button>
          <span className="text-[12px] font-medium text-[#16845B]">Available</span>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Assigned tasks" value="—" note="Demo layout" icon={<ClipboardList className="h-5 w-5" />} tone="teal" />
        <StatCard label="Awaiting acceptance" value="—" note="Demo layout" icon={<Clock className="h-5 w-5" />} tone="amber" />
        <StatCard label="Completed" value="—" note="Demo layout" icon={<CheckCircle2 className="h-5 w-5" />} tone="navy" />
        <StatCard label="Overdue" value="—" note="Demo layout" icon={<AlertTriangle className="h-5 w-5" />} tone="neutral" />
      </div>

      <div className="grid xl:grid-cols-3 gap-6">
        <Card padding="lg" className="xl:col-span-2">
          <CardHeader title="Active Tasks" subtitle="Tasks currently assigned to you." action={<span className="text-[12px] text-[var(--color-text-muted)]">Demo</span>} />
          <div className="overflow-x-auto">
            <table className="w-full text-[14px]">
              <thead><tr className="border-b border-[var(--color-border)] text-left text-[12px] uppercase tracking-[0.05em] text-[var(--color-text-muted)]"><th className="py-3 pr-4 font-semibold">Task</th><th className="py-3 pr-4 font-semibold">Location</th><th className="py-3 pr-4 font-semibold">Status</th><th className="py-3 font-semibold">Due</th></tr></thead>
              <tbody>
                {sampleTasks.map((r) => (
                  <tr key={r.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-surface-alt)]/50">
                    <td className="py-3 pr-4"><span className="font-medium text-[var(--color-text)]">{r.title}</span><span className="block text-[12px] text-[var(--color-text-muted)]">{r.id} · demo</span></td>
                    <td className="py-3 pr-4 text-[var(--color-text-muted)]">{r.area}</td>
                    <td className="py-3 pr-4"><StatusBadge tone={r.status} /></td>
                    <td className="py-3 text-[var(--color-text-muted)]">{r.due}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card padding="lg">
          <CardHeader icon={<CalendarDays className="h-5 w-5" />} title="Task Deadlines & Reminders" subtitle="Upcoming items (sample)." />
          <div className="space-y-3">
            {[
              { title: 'Repair streetlight', when: 'Due: sample', tone: 'progress' as const },
              { title: 'Routine inspection', when: 'Scheduled: sample', tone: 'info' as const },
              { title: 'Follow-up verification', when: 'Reminder: sample', tone: 'verification' as const },
            ].map((d) => (
              <div key={d.title} className="p-3 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)]">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[14px] font-medium text-[var(--color-text)]">{d.title}</p>
                  <StatusBadge tone={d.tone} />
                </div>
                <p className="text-[12px] text-[var(--color-text-muted)] mt-1">{d.when}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card padding="lg">
          <CardHeader icon={<Wrench className="h-5 w-5" />} title="My Responsibilities" subtitle="Assets/areas assigned to you (preview)." />
          <ul className="space-y-3 text-[14px]">
            {['Streetlights - Ward 12', 'Road maintenance - Ward 4', 'Public park facilities - Ward 7'].map((r) => (
              <li key={r} className="flex items-center gap-3 p-3 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)]">
                <span className="h-2 w-2 rounded-full bg-[var(--color-aqua)] shrink-0" /> <span className="text-[var(--color-text)]">{r}</span><span className="ml-auto text-[12px] text-[var(--color-text-muted)]">Demo</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card padding="lg">
          <CardHeader title="Skills Summary" subtitle="Profile skills (preview)." />
          <div className="flex flex-wrap gap-2">
            {['Electrical repair', 'Road maintenance', 'Inspection', 'Public facilities', 'Safety checks'].map((s) => (
              <span key={s} className="inline-flex px-3 py-1.5 rounded-full bg-[var(--color-surface-alt)] border border-[var(--color-border)] text-[13px] text-[var(--color-text)]">{s}</span>
            ))}
          </div>
          <p className="mt-4 text-[12px] text-[var(--color-text-muted)]">Skills and profile management will be connected in a later phase.</p>
        </Card>
      </div>
    </div>
  );
}
