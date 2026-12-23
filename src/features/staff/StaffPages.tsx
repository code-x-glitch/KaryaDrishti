import { PlaceholderPage } from '@/app/layouts/PlaceholderPage';
import { Card, CardHeader, StatusBadge } from '@/components/ui';
import InteractiveMap from '@/components/shared/InteractiveMap';
import { useAuth } from '@/app/providers/AuthProvider';
import { useEffect, useState } from 'react';

export function StaffMapPage() {
  return (
    <PlaceholderPage
      title="Community Map"
      description="Explore locations and select a location on the interactive maintenance map."
    >
      <Card padding="none" className="overflow-hidden">
        <InteractiveMap className="h-[420px] sm:h-[500px] w-full" />
      </Card>
    </PlaceholderPage>
  );
}

export function StaffTasksPage() {
  return (
    <PlaceholderPage title="My Assigned Tasks" description="Review maintenance work orders assigned to your account, including their priority, location and due dates.">
      <Card padding="lg">
        <CardHeader title="Assigned tasks" subtitle="Work orders currently assigned to you." />
        <div className="rounded-xl border border-[var(--color-border)] px-4 py-12 text-center text-sm text-[var(--color-text-muted)]">No tasks have been assigned to you.</div>
      </Card>
    </PlaceholderPage>
  );
}

export function StaffResponsibilitiesPage() { return <PlaceholderPage title="My Responsibilities" description="Review the assets and service areas assigned to your account."><Card padding="lg"><CardHeader title="Assigned areas and assets" subtitle="Your current maintenance responsibilities." /><p className="py-10 text-center text-sm text-[var(--color-text-muted)]">No assets or service areas have been assigned to you.</p></Card></PlaceholderPage>; }
export function StaffWorkHistoryPage() { return <PlaceholderPage title="My Work History" description="Review completed maintenance work and the actions recorded for each assignment."><Card padding="lg"><CardHeader title="Completed work" subtitle="Your completed maintenance assignments." /><p className="py-10 text-center text-sm text-[var(--color-text-muted)]">No completed work is available.</p></Card></PlaceholderPage>; }
export function StaffCalendarPage() { return <PlaceholderPage title="Personal Maintenance Calendar" description="Review upcoming maintenance assignments and scheduled work."><Card padding="lg"><CardHeader title="Upcoming schedule" subtitle="Dates and deadlines for your assigned work." /><p className="py-10 text-center text-sm text-[var(--color-text-muted)]">There are no scheduled maintenance activities.</p></Card></PlaceholderPage>; }
export function StaffNotificationsPage() { return <PlaceholderPage title="Notifications" description="Updates about assigned tasks, deadlines and maintenance activity."><Card padding="lg"><CardHeader title="Your notifications" subtitle="Recent work and account updates." /><p className="py-10 text-center text-sm text-[var(--color-text-muted)]">You have no notifications.</p></Card></PlaceholderPage>; }


export function StaffProfilePage() {
  const { profile, user, loading, profileError } = useAuth();

  const displayProfile = profile;
  const displayEmail = user?.email;

  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    setFullName(displayProfile?.full_name ?? '');
    setPhone(displayProfile?.phone ?? '');
  }, [displayProfile]);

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

  if (!displayProfile) {
    return (
      <PlaceholderPage
        title="My Profile"
        description="Your profile information is currently unavailable."
      />
    );
  }

  const initials = fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const handleCancel = () => {
    setFullName(displayProfile.full_name);
    setPhone(displayProfile.phone ?? '');
    setValidationError('');
    setSavedNotice(false);
    setIsEditing(false);
  };

  const handleSave = () => {
    if (!fullName.trim()) {
      setValidationError('Full name is required.');
      return;
    }

    setValidationError('');
    setSavedNotice(true);
    setIsEditing(false);
  };

  return (
    <PlaceholderPage
      title="My Profile"
      description="View and manage your maintenance staff account information."
    >
      <div className="space-y-6">

        {savedNotice && (
          <div className="rounded-xl border border-[var(--color-border)] p-4">
            <p className="text-sm text-[var(--color-text)]">
              Preview updated locally. Changes have not been saved to your account.
            </p>
          </div>
        )}

        <Card padding="lg">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] text-2xl font-bold text-white">
              {initials || 'ST'}
            </div>

            <div className="min-w-0">
              <h2 className="text-xl font-semibold text-[var(--color-text)]">
                {fullName || 'Maintenance Staff'}
              </h2>
              <p className="mt-1 break-all text-sm text-[var(--color-text-muted)]">
                {displayEmail || 'Email not available'}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <StatusBadge tone="info" label="Maintenance Staff" />
                <StatusBadge
                  tone={displayProfile.account_status === 'active' ? 'success' : 'awaiting'}
                  label={displayProfile.account_status === 'active' ? 'Active' : 'Suspended'}
                />
              </div>
            </div>

            {!isEditing && (
              <button
                type="button"
                onClick={() => {
                  setSavedNotice(false);
                  setIsEditing(true);
                }}
                className="rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90 sm:ml-auto"
              >
                Edit Profile
              </button>
            )}
          </div>
        </Card>

        <Card padding="lg">
          <CardHeader
            title="Personal Information"
            subtitle="Information associated with your staff account."
          />

          {isEditing ? (
            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--color-text)]">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2.5 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--color-text)]">
                  Email Address
                </label>
                <input
                  type="email"
                  value={displayEmail || ''}
                  disabled
                  className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2.5 text-sm text-[var(--color-text-muted)] opacity-70"
                />
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                  Email cannot be changed here.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--color-text)]">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2.5 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]"
                />
              </div>

              {validationError && (
                <p className="text-sm text-red-500">{validationError}</p>
              )}

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleSave}
                  className="rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
                >
                  Save Preview
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-lg border border-[var(--color-border)] px-5 py-2.5 text-sm font-semibold text-[var(--color-text)] hover:bg-[var(--color-bg)]"
                >
                  Cancel
                </button>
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
                  {displayEmail || 'Not available'}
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
                  {displayProfile.role}
                </p>
              </div>
            </div>
          )}
        </Card>

        <Card padding="lg">
          <CardHeader
            title="Professional Skills"
            subtitle="Skills associated with your maintenance staff account."
          />

          {displayProfile.staff_skills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {displayProfile.staff_skills.map((skill, index) => (
                <span
                  key={`${skill}-${index}`}
                  className="rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text)]"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--color-text-muted)]">
              No professional skills have been added to this account yet.
            </p>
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
                {formatDate(displayProfile.created_at)}
              </p>
            </div>

            <div>
              <p className="text-sm text-[var(--color-text-muted)]">Last Updated</p>
              <p className="mt-1 font-medium text-[var(--color-text)]">
                {formatDate(displayProfile.updated_at)}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </PlaceholderPage>
  );
}


export function StaffSettingsPage() { return <PlaceholderPage title="Settings" description="Review your account and application preferences."><Card padding="lg"><CardHeader title="Account preferences" subtitle="Your current account preferences." /><p className="py-10 text-center text-sm text-[var(--color-text-muted)]">No additional preferences are configured.</p></Card></PlaceholderPage>; }
