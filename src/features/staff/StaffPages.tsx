import { PlaceholderPage } from '@/app/layouts/PlaceholderPage';
import { Card, CardHeader, StatusBadge } from '@/components/ui';

export function StaffTasksPage() {
  return (
    <PlaceholderPage title="My Assigned Tasks" description="Tasks assigned to you by administrators. Task workflows will be connected in a later phase.">
      <Card padding="lg">
        <CardHeader title="Assigned tasks" subtitle="Demonstration layout." />
        <div className="space-y-3">
          {[
            { id:'TSK-21', title:'Repair streetlight', status:'progress' as const },
            { id:'TSK-18', title:'Fill pothole', status:'awaiting' as const },
            { id:'TSK-15', title:'Replace park bench', status:'verification' as const },
          ].map(t => (
            <div key={t.id} className="flex items-center justify-between gap-4 p-4 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)]">
              <div><p className="text-[14px] font-medium text-[var(--color-text)]">{t.title}</p><p className="text-[12px] text-[var(--color-text-muted)]">{t.id} · demo</p></div>
              <StatusBadge tone={t.status} />
            </div>
          ))}
        </div>
      </Card>
    </PlaceholderPage>
  );
}

export function StaffResponsibilitiesPage() { return <PlaceholderPage title="My Responsibilities" description="Assets and areas assigned to you. Responsibility management will be connected in a later phase." />; }
export function StaffWorkHistoryPage() { return <PlaceholderPage title="My Work History" description="Completed work and maintenance history. History data will be connected in a later phase." />; }
export function StaffCalendarPage() { return <PlaceholderPage title="Personal Maintenance Calendar" description="Your maintenance schedule and reminders. Calendar data will be connected in a later phase." />; }
export function StaffNotificationsPage() { return <PlaceholderPage title="Notifications" description="Task updates and reminders will appear here. Notification delivery will be connected in a later phase." />; }
export function StaffProfilePage() { return <PlaceholderPage title="My Profile" description="Manage your profile and skills. Profile management will be connected in a later phase." />; }
export function StaffSettingsPage() { return <PlaceholderPage title="Settings" description="Manage your preferences. Account-level settings will be connected in a later phase." />; }
