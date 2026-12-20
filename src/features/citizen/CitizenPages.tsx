import { PlaceholderPage } from '@/app/layouts/PlaceholderPage';
import { Card, CardHeader, StatusBadge } from '@/components/ui';

export function CitizenReportsPage() {
  return (
    <PlaceholderPage title="My Reports" description="View and track reports you have submitted. Report creation and live data will be connected in a later phase.">
      <Card padding="lg">
        <CardHeader title="Reports" subtitle="Demonstration layout." />
        <div className="overflow-x-auto">
          <table className="w-full text-[14px]">
            <thead><tr className="border-b border-[var(--color-border)] text-left text-[12px] uppercase tracking-[0.05em] text-[var(--color-text-muted)]"><th className="py-3 pr-4 font-semibold">Report</th><th className="py-3 pr-4 font-semibold">Location</th><th className="py-3 pr-4 font-semibold">Status</th><th className="py-3 font-semibold">Updated</th></tr></thead>
            <tbody>
              {[
                { id:'KD-101', title:'Streetlight not working', loc:'Ward 12', status:'progress' as const },
                { id:'KD-098', title:'Pothole near school crossing', loc:'Ward 4', status:'info' as const },
                { id:'KD-091', title:'Park bench damaged', loc:'Ward 7', status:'success' as const },
              ].map(r => (
                <tr key={r.id} className="border-b border-[var(--color-border)] last:border-0">
                  <td className="py-3 pr-4"><span className="font-medium text-[var(--color-text)]">{r.title}</span><span className="block text-[12px] text-[var(--color-text-muted)]">{r.id} · demo</span></td>
                  <td className="py-3 pr-4 text-[var(--color-text-muted)]">{r.loc}</td>
                  <td className="py-3 pr-4"><StatusBadge tone={r.status} /></td>
                  <td className="py-3 text-[var(--color-text-muted)]">Sample</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </PlaceholderPage>
  );
}

export function CitizenMapPage() {
  return (
    <PlaceholderPage title="Community Map" description="View reported issues and public assets near you. Interactive data will be connected in a later phase.">
      <Card padding="none" className="overflow-hidden"><div className="h-[420px] bg-[linear-gradient(180deg,#D9EBF2_0%,#D7E8D8_100%)] dark:bg-[linear-gradient(180deg,#1D3444_0%,#1B332D_100%)] flex items-center justify-center text-[var(--color-text-muted)]">Map preview (Leaflet integration prepared, data later)</div></Card>
    </PlaceholderPage>
  );
}

export function CitizenHistoryPage() {
  return <PlaceholderPage title="History" description="Your past reports and actions will appear here. History data will be connected in a later phase." />;
}
export function CitizenFeedbackPage() {
  return <PlaceholderPage title="Feedback & Suggestions" description="Share feedback to improve public infrastructure services. Submission will be connected in a later phase." />;
}
export function CitizenNotificationsPage() {
  return <PlaceholderPage title="Notifications" description="Updates about your reports and community activity will appear here. Notification delivery will be connected in a later phase." />;
}
export function CitizenProfilePage() {
  return <PlaceholderPage title="My Profile" description="Manage your profile details. Profile editing and account data will be connected in a later phase." />;
}
export function CitizenSettingsPage() {
  return <PlaceholderPage title="Settings" description="Manage preferences such as theme and language. Account-level settings will be connected in a later phase." />;
}
