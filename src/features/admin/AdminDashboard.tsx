import { Card, CardHeader, StatusBadge } from '@/components/ui';
import { StatCard } from '@/components/shared/StatCard';
import { FileText, Building2, Users, AlertTriangle, Clock, CheckCircle2 } from 'lucide-react';

export function AdminDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--color-action)] mb-2">Administrator dashboard</p>
        <h1 className="text-[30px] font-bold text-[var(--color-text)] tracking-[-0.01em]">System overview</h1>
        <p className="mt-1 text-[14px] text-[var(--color-text-muted)]">Monitor reports, assets, maintenance, and users across KaryaDrishti. <span className="italic">Sample layout preview.</span></p>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Open reports" value="—" note="Demo layout" icon={<FileText className="h-5 w-5" />} tone="teal" />
        <StatCard label="Assets tracked" value="—" note="Demo layout" icon={<Building2 className="h-5 w-5" />} tone="navy" />
        <StatCard label="Staff available" value="—" note="Demo layout" icon={<Users className="h-5 w-5" />} tone="amber" />
        <StatCard label="Overdue items" value="—" note="Demo layout" icon={<AlertTriangle className="h-5 w-5" />} tone="neutral" />
      </div>

      <div className="grid xl:grid-cols-3 gap-6">
        <Card padding="lg" className="xl:col-span-2">
          <CardHeader title="Recent Reports" subtitle="Latest infrastructure reports (demonstration)." />
          <div className="overflow-x-auto">
            <table className="w-full text-[14px]">
              <thead><tr className="border-b border-[var(--color-border)] text-left text-[12px] uppercase tracking-[0.05em] text-[var(--color-text-muted)]"><th className="py-3 pr-4 font-semibold">Report</th><th className="py-3 pr-4 font-semibold">Category</th><th className="py-3 pr-4 font-semibold">Status</th><th className="py-3 font-semibold">Priority</th></tr></thead>
              <tbody>
                {[
                  { id:'KD-101', title:'Streetlight not working', cat:'Electrical', status:'progress' as const, p:'High' },
                  { id:'KD-100', title:'Drainage blockage', cat:'Sanitation', status:'awaiting' as const, p:'Medium' },
                  { id:'KD-099', title:'Pothole near school', cat:'Roads', status:'info' as const, p:'High' },
                  { id:'KD-091', title:'Park bench damaged', cat:'Parks', status:'success' as const, p:'Low' },
                ].map((r) => (
                  <tr key={r.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-surface-alt)]/50">
                    <td className="py-3 pr-4"><span className="font-medium text-[var(--color-text)]">{r.title}</span><span className="block text-[12px] text-[var(--color-text-muted)]">{r.id} · demo</span></td>
                    <td className="py-3 pr-4 text-[var(--color-text-muted)]">{r.cat}</td>
                    <td className="py-3 pr-4"><StatusBadge tone={r.status} /></td>
                    <td className="py-3 text-[var(--color-text-muted)]">{r.p}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card padding="lg">
          <CardHeader title="Pending Staff Applications" subtitle="Applications awaiting review (demo)." />
          <div className="space-y-3">
            {[
              { name: 'Sample Applicant A', role: 'Electrician', time: 'Sample' },
              { name: 'Sample Applicant B', role: 'Road maintenance', time: 'Sample' },
              { name: 'Sample Applicant C', role: 'Sanitation', time: 'Sample' },
            ].map((a) => (
              <div key={a.name} className="flex items-center gap-3 p-3 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)]">
                <div className="h-9 w-9 rounded-full bg-[var(--color-action-soft)] text-[var(--color-action)] flex items-center justify-center text-[12px] font-semibold shrink-0">{a.name.split(' ').slice(1,3).map(p=>p[0]).join('')}</div>
                <div className="min-w-0 flex-1"><p className="text-[14px] font-medium text-[var(--color-text)] truncate">{a.name}</p><p className="text-[12px] text-[var(--color-text-muted)]">{a.role}</p></div>
                <span className="text-[11px] text-[var(--color-text-muted)]">{a.time}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <Card padding="lg">
          <CardHeader title="Report analytics" subtitle="Preview only." />
          <div className="space-y-4">
            {[{label:'Resolved', val:62, color:'var(--status-success)'},{label:'In progress', val:24, color:'var(--status-progress)'},{label:'Awaiting', val:14, color:'var(--status-awaiting)'}].map((b) => (
              <div key={b.label}>
                <div className="flex justify-between text-[13px] mb-1.5"><span className="text-[var(--color-text-muted)]">{b.label}</span><span className="text-[var(--color-text)] font-medium">{b.val}%</span></div>
                <div className="h-2 rounded-full bg-[var(--color-surface-alt)] overflow-hidden"><div className="h-full rounded-full" style={{ width: `${b.val}%`, background: b.color }} /></div>
              </div>
            ))}
            <p className="text-[12px] text-[var(--color-text-muted)]">Demonstration values; real analytics in a later phase.</p>
          </div>
        </Card>
        <Card padding="lg">
          <CardHeader title="Asset registry summary" subtitle="Preview only." />
          <div className="space-y-3">
            {['Roads & footpaths','Streetlights','Water & drainage','Parks & public facilities'].map((a) => (
              <div key={a} className="flex items-center justify-between text-[14px] py-2 border-b border-[var(--color-border)] last:border-0">
                <span className="text-[var(--color-text)]">{a}</span>
                <span className="text-[var(--color-text-muted)]">—</span>
              </div>
            ))}
          </div>
        </Card>
        <Card padding="lg">
          <CardHeader title="System activity" subtitle="Recent events (demo)." />
          <div className="space-y-4">
            {[
              { icon: <CheckCircle2 className="h-4 w-4 text-[#16845B]" />, text: 'Report KD-091 marked resolved' },
              { icon: <Clock className="h-4 w-4 text-[#D97706]" />, text: 'Task TSK-18 awaiting acceptance' },
              { icon: <Users className="h-4 w-4 text-[var(--color-action)]" />, text: 'New staff application received' },
              { icon: <FileText className="h-4 w-4 text-[#2878C7]" />, text: 'New report submitted (sample)' },
            ].map((e, i) => (
              <div key={i} className="flex gap-3 text-[13px]"><span className="mt-0.5 shrink-0">{e.icon}</span><span className="text-[var(--color-text-muted)]">{e.text}</span></div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
