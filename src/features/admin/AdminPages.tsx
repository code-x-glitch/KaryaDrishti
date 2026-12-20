import { PlaceholderPage } from '@/app/layouts/PlaceholderPage';
import { Card, CardHeader, StatusBadge } from '@/components/ui';

function TableShell({ title, cols, rows }: { title: string; cols: string[]; rows: (string | React.ReactNode)[][] }) {
  return (
    <Card padding="lg">
      <CardHeader title={title} subtitle="Demonstration layout. Live data/actions in a later phase." />
      <div className="overflow-x-auto">
        <table className="w-full text-[14px]">
          <thead><tr className="border-b border-[var(--color-border)] text-left text-[12px] uppercase tracking-[0.05em] text-[var(--color-text-muted)]">{cols.map((c) => <th key={c} className="py-3 pr-4 font-semibold">{c}</th>)}</tr></thead>
          <tbody>{rows.map((row, i) => <tr key={i} className="border-b border-[var(--color-border)] last:border-0">{row.map((cell, j) => <td key={`${i}-${j}`} className="py-3 pr-4 text-[var(--color-text-muted)] first:text-[var(--color-text)] first:font-medium">{cell}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </Card>
  );
}

export function AdminReportsPage() {
  return (
    <PlaceholderPage title="Reports" description="Manage and review infrastructure reports. Review, assignment, and status workflows will be connected in a later phase.">
      <TableShell title="Reports" cols={['Report', 'Category', 'Status', 'Priority']} rows={[
        [<span key="r1"><span>Streetlight not working</span><span className="block text-[12px] text-[var(--color-text-muted)] font-normal">KD-101 · demo</span></span>, 'Electrical', <StatusBadge key="s1" tone="progress" />, 'High'],
        [<span key="r2"><span>Drainage blockage</span><span className="block text-[12px] text-[var(--color-text-muted)] font-normal">KD-100 · demo</span></span>, 'Sanitation', <StatusBadge key="s2" tone="awaiting" />, 'Medium'],
        [<span key="r3"><span>Pothole near school</span><span className="block text-[12px] text-[var(--color-text-muted)] font-normal">KD-099 · demo</span></span>, 'Roads', <StatusBadge key="s3" tone="info" />, 'High'],
      ]} />
    </PlaceholderPage>
  );
}

export function AdminAssetsPage() { return <PlaceholderPage title="Asset Registry" description="Manage public infrastructure assets. Asset CRUD and map integration will be connected in a later phase." />; }
export function AdminMaintenancePage() { return <PlaceholderPage title="Maintenance & Assignments" description="Manage maintenance work and staff assignments. Assignment workflows will be connected in a later phase." />; }
export function AdminCalendarPage() { return <PlaceholderPage title="Maintenance Calendar" description="Plan and view maintenance schedules. Calendar data and scheduling will be connected in a later phase." />; }
export function AdminUsersPage() {
  return (
    <PlaceholderPage title="Users" description="Manage citizens, staff, and administrator accounts. User management will be connected in a later phase.">
      <TableShell title="Users" cols={['Name', 'Role', 'Status', 'Joined']} rows={[
        ['Sample Citizen', 'Citizen', <StatusBadge key="u1" tone="success" label="Active" />, 'Demo'],
        ['Sample Staff Member', 'Maintenance Staff', <StatusBadge key="u2" tone="success" label="Active" />, 'Demo'],
        ['Sample Applicant', 'Staff applicant', <StatusBadge key="u3" tone="awaiting" label="Pending" />, 'Demo'],
      ]} />
    </PlaceholderPage>
  );
}
export function AdminAnalyticsPage() { return <PlaceholderPage title="Analytics" description="System analytics and insights. Real calculations and charts will be connected in a later phase." />; }
export function AdminMapPage() { return <PlaceholderPage title="Community Map" description="Administrative map view of reports and assets. Interactive data will be connected in a later phase."><Card padding="none" className="overflow-hidden"><div className="h-[420px] bg-[linear-gradient(180deg,#D9EBF2_0%,#D7E8D8_100%)] dark:bg-[linear-gradient(180deg,#1D3444_0%,#1B332D_100%)] flex items-center justify-center text-[var(--color-text-muted)]">Map preview (data connected later)</div></Card></PlaceholderPage>; }
export function AdminFeedbackPage() { return <PlaceholderPage title="Feedback & Suggestions" description="Review community feedback and suggestions. Data will be connected in a later phase." />; }
export function AdminHistoryPage() { return <PlaceholderPage title="History" description="System and maintenance history records. History data will be connected in a later phase." />; }
export function AdminNotificationsPage() { return <PlaceholderPage title="Notifications" description="Administrative notifications and alerts. Delivery will be connected in a later phase." />; }
export function AdminSettingsPage() { return <PlaceholderPage title="Settings" description="System and account settings. Configuration workflows will be connected in a later phase." />; }
