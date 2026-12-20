import { Card, CardHeader, StatusBadge, Button } from '@/components/ui';
import { StatCard } from '@/components/shared/StatCard';
import { FileText, CheckCircle2, Clock, Bell, Plus, MapPin, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const sampleReports = [
  { id: 'KD-101', title: 'Streetlight not working', area: 'Ward 12, Main Road', status: 'progress' as const, date: 'Sample date' },
  { id: 'KD-098', title: 'Pothole near school crossing', area: 'Ward 4, School Street', status: 'info' as const, date: 'Sample date' },
  { id: 'KD-091', title: 'Park bench damaged', area: 'Ward 7, Central Park', status: 'success' as const, date: 'Sample date' },
];

export function CitizenDashboard() {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--color-action)] mb-2">Citizen dashboard</p>
          <h1 className="text-[30px] font-bold text-[var(--color-text)] tracking-[-0.01em]">Welcome back</h1>
          <p className="mt-1 text-[14px] text-[var(--color-text-muted)]">Track your reports and stay informed about community infrastructure. <span className="italic">Sample layout preview.</span></p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} disabled title="Report submission is enabled in a later phase">Report an Issue</Button>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="My reports" value="—" note="Demo layout" icon={<FileText className="h-5 w-5" />} tone="teal" />
        <StatCard label="In progress" value="—" note="Demo layout" icon={<Clock className="h-5 w-5" />} tone="amber" />
        <StatCard label="Resolved" value="—" note="Demo layout" icon={<CheckCircle2 className="h-5 w-5" />} tone="navy" />
        <StatCard label="Notifications" value="—" note="Demo layout" icon={<Bell className="h-5 w-5" />} tone="neutral" />
      </div>

      <div className="grid xl:grid-cols-3 gap-6">
        <Card padding="lg" className="xl:col-span-2">
          <CardHeader title="My Reports" subtitle="Recent reports you have submitted." action={<Link to="/citizen/reports" className="text-[13px] font-medium text-[var(--color-action)] hover:underline inline-flex items-center gap-1">View all <ArrowRight className="h-3.5 w-3.5" /></Link>} />
          <div className="overflow-x-auto">
            <table className="w-full text-[14px]">
              <thead><tr className="border-b border-[var(--color-border)] text-left text-[12px] uppercase tracking-[0.05em] text-[var(--color-text-muted)]"><th className="py-3 pr-4 font-semibold">Report</th><th className="py-3 pr-4 font-semibold">Location</th><th className="py-3 pr-4 font-semibold">Status</th><th className="py-3 font-semibold">Date</th></tr></thead>
              <tbody>
                {sampleReports.map((r) => (
                  <tr key={r.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-surface-alt)]/50">
                    <td className="py-3 pr-4"><span className="font-medium text-[var(--color-text)]">{r.title}</span><span className="block text-[12px] text-[var(--color-text-muted)]">{r.id} · demo</span></td>
                    <td className="py-3 pr-4 text-[var(--color-text-muted)]">{r.area}</td>
                    <td className="py-3 pr-4"><StatusBadge tone={r.status} /></td>
                    <td className="py-3 text-[var(--color-text-muted)]">{r.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card padding="lg">
          <CardHeader title="Notifications" subtitle="Recent updates." action={<Link to="/citizen/notifications" className="text-[13px] font-medium text-[var(--color-action)] hover:underline">View all</Link>} />
          <div className="space-y-4">
            {[
              { title: 'Report status updated', body: 'KD-101 moved to In Progress.', time: 'Sample' },
              { title: 'Issue resolved', body: 'KD-091 was marked resolved.', time: 'Sample' },
              { title: 'Welcome to KaryaDrishti', body: 'Your dashboard is ready.', time: 'Sample' },
            ].map((n) => (
              <div key={n.title} className="flex gap-3">
                <span className="mt-1 h-2 w-2 rounded-full bg-[var(--color-action)] shrink-0" />
                <div className="min-w-0">
                  <p className="text-[14px] font-medium text-[var(--color-text)]">{n.title}</p>
                  <p className="text-[13px] text-[var(--color-text-muted)]">{n.body}</p>
                  <p className="text-[11px] text-[var(--color-text-muted)] mt-0.5">{n.time}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card padding="lg">
          <CardHeader icon={<MapPin className="h-5 w-5" />} title="Community Map" subtitle="Nearby issues and assets (preview)." action={<Link to="/citizen/map" className="text-[13px] font-medium text-[var(--color-action)] hover:underline">Open map</Link>} />
          <div className="rounded-[10px] border border-[var(--color-border)] bg-[linear-gradient(180deg,#D9EBF2_0%,#D7E8D8_100%)] dark:bg-[linear-gradient(180deg,#1D3444_0%,#1B332D_100%)] h-[220px] flex items-center justify-center text-[14px] text-[var(--color-text-muted)]">Map preview (data connected later)</div>
        </Card>
        <Card padding="lg">
          <CardHeader title="Quick Actions" subtitle="Common actions (placeholders in Phase 1)." />
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              { label: 'Report an Issue', to: '/citizen/reports', icon: <Plus className="h-4 w-4" /> },
              { label: 'Track Reports', to: '/citizen/reports', icon: <FileText className="h-4 w-4" /> },
              { label: 'View Map', to: '/citizen/map', icon: <MapPin className="h-4 w-4" /> },
              { label: 'Give Feedback', to: '/citizen/feedback', icon: <ArrowRight className="h-4 w-4" /> },
            ].map((a) => (
              <Link key={a.label} to={a.to} className="flex items-center gap-3 p-3 rounded-[10px] border border-[var(--color-border)] hover:bg-[var(--color-surface-alt)] text-[14px] font-medium text-[var(--color-text)]">
                <span className="text-[var(--color-action)]">{a.icon}</span>{a.label}
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
