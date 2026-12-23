import { PlaceholderPage } from '@/app/layouts/PlaceholderPage';
import { Card, CardHeader, StatusBadge } from '@/components/ui';
import InteractiveMap from '@/components/shared/InteractiveMap';
import { useAuth } from '@/app/providers/AuthProvider';
import { useEffect, useState } from 'react';
import { Button, Input } from '@/components/ui';
import { AnalyticsPage } from '@/features/analytics/AnalyticsPage';
import { AdminMaintenanceCalendarPage } from './AdminMaintenanceCalendarPage';

export function AdminReportsPage() {
  return (
    <PlaceholderPage title="Reports" description="Review, prioritize and manage infrastructure reports submitted by citizens.">
      <Card padding="lg">
        <CardHeader title="Infrastructure reports" subtitle="All reports available to the administration." />
        <div className="rounded-xl border border-[var(--color-border)] px-4 py-12 text-center text-sm text-[var(--color-text-muted)]">No reports have been submitted yet.</div>
      </Card>
    </PlaceholderPage>
  );
}

export { AdminAssetsPage } from './AdminAssetsPage';
export { AdminMaintenancePage } from './AdminMaintenancePage';
export function AdminCalendarPage() {
  return <AdminMaintenanceCalendarPage />;
}
export function AdminUsersPage() {
  return (
    <PlaceholderPage title="Users" description="Review citizen, maintenance staff and administrator accounts.">
      <Card padding="lg">
        <CardHeader title="Registered users" subtitle="Accounts available in the system." />
        <div className="rounded-xl border border-[var(--color-border)] px-4 py-12 text-center text-sm text-[var(--color-text-muted)]">No user records are available.</div>
      </Card>
    </PlaceholderPage>
  );
}

export function AdminAnalyticsPage() {
  return <AnalyticsPage />;
}
export function AdminMapPage() {
  return (
    <PlaceholderPage
      title="Community Map"
      description="Explore locations and select a location on the interactive administrative map."
    >
      <Card padding="none" className="overflow-hidden">
        <InteractiveMap className="h-[420px] sm:h-[500px] w-full" />
      </Card>
    </PlaceholderPage>
  );
}
export { AdminFeedbackPage } from './AdminFeedbackPage';
export { AdminHistoryPage } from './AdminHistoryPage';
export { AdminNotificationsPage } from './AdminNotificationsPage';
export { AdminSettingsPage } from './AdminSettingsPage';


export function AdminProfilePage() {
  const { profile, user, loading, profileError } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [draftName, setDraftName] = useState('');
  const [draftPhone, setDraftPhone] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setPhone(profile.phone || '');
      setDraftName(profile.full_name || '');
      setDraftPhone(profile.phone || '');
    }
  }, [profile]);

  const formatDate = (value?: string) => {
    if (!value) return 'Not available';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return 'Not available';

    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  const initials = fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const startEditing = () => {
    setDraftName(fullName);
    setDraftPhone(phone);
    setValidationError('');
    setSavedNotice(false);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setDraftName(fullName);
    setDraftPhone(phone);
    setValidationError('');
    setIsEditing(false);
  };

  const savePreview = () => {
    if (!draftName.trim()) {
      setValidationError('Full name is required.');
      return;
    }

    setFullName(draftName.trim());
    setPhone(draftPhone.trim());
    setIsEditing(false);
    setValidationError('');
    setSavedNotice(true);
  };

  if (loading) {
    return (
      <PlaceholderPage
        title="My Profile"
        description="Loading your account information..."
      />
    );
  }

  if (profileError || !profile) {
    return (
      <PlaceholderPage
        title="My Profile"
        description={profileError || 'Your profile information is currently unavailable.'}
      />
    );
  }

  return (
    <PlaceholderPage
      title="My Profile"
      description="View and manage your administrator account information."
    >
      <div className="space-y-6">
        <Card padding="lg">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div className="flex items-center gap-5 min-w-0">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] text-2xl font-bold text-white">
                {initials || 'AD'}
              </div>

              <div className="min-w-0">
                <h2 className="text-xl font-semibold text-[var(--color-text)]">
                  {fullName || 'Administrator'}
                </h2>
                <p className="mt-1 break-all text-sm text-[var(--color-text-muted)]">
                  {user?.email || 'Email not available'}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <StatusBadge tone="info" label="Administrator" />
                  <StatusBadge
                    tone={profile.account_status === 'active' ? 'success' : 'awaiting'}
                    label={profile.account_status === 'active' ? 'Active' : 'Suspended'}
                  />
                </div>
              </div>
            </div>

            {!isEditing && (
              <Button onClick={startEditing} variant="outline">
                Edit Profile
              </Button>
            )}
          </div>
        </Card>

        {savedNotice && (
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-sm text-[var(--color-text-muted)]">
            Preview updated locally. Changes have not been saved to your account.
          </div>
        )}

        <Card padding="lg">
          <CardHeader
            title="Personal Information"
            subtitle="Manage your administrator account details."
          />

          {isEditing ? (
            <div className="space-y-5">
              <Input
                label="Full Name"
                value={draftName}
                onChange={(event) => setDraftName(event.target.value)}
                placeholder="Enter your full name"
                required
              />

              <Input
                label="Phone Number"
                type="tel"
                value={draftPhone}
                onChange={(event) => setDraftPhone(event.target.value)}
                placeholder="Enter your phone number"
              />

              <Input
                label="Email Address"
                value={user?.email || ''}
                disabled
              />

              {validationError && (
                <p className="text-sm text-red-500">{validationError}</p>
              )}

              <div className="flex flex-wrap gap-3">
                <Button onClick={savePreview}>
                  Save Changes
                </Button>
                <Button variant="secondary" onClick={cancelEditing}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <p className="text-sm text-[var(--color-text-muted)]">Full Name</p>
                <p className="mt-1 font-medium text-[var(--color-text)]">
                  {fullName || 'Not provided'}
                </p>
              </div>

              <div>
                <p className="text-sm text-[var(--color-text-muted)]">Email Address</p>
                <p className="mt-1 break-all font-medium text-[var(--color-text)]">
                  {user?.email || 'Not available'}
                </p>
              </div>

              <div>
                <p className="text-sm text-[var(--color-text-muted)]">Phone Number</p>
                <p className="mt-1 font-medium text-[var(--color-text)]">
                  {phone || 'Not provided'}
                </p>
              </div>

              <div>
                <p className="text-sm text-[var(--color-text-muted)]">Account Role</p>
                <p className="mt-1 font-medium capitalize text-[var(--color-text)]">
                  {profile.role}
                </p>
              </div>
            </div>
          )}
        </Card>

        <Card padding="lg">
          <CardHeader
            title="Account Information"
            subtitle="Account registration and update details."
          />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <p className="text-sm text-[var(--color-text-muted)]">Account Created</p>
              <p className="mt-1 font-medium text-[var(--color-text)]">
                {formatDate(profile.created_at)}
              </p>
            </div>

            <div>
              <p className="text-sm text-[var(--color-text-muted)]">Last Updated</p>
              <p className="mt-1 font-medium text-[var(--color-text)]">
                {formatDate(profile.updated_at)}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </PlaceholderPage>
  );
}

