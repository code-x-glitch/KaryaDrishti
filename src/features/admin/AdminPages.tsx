import { AdminAnalyticsPage as LiveAdminAnalyticsPage } from './AdminLivePages';
import { AdminReportsPage as LiveAdminReportsPage } from './AdminReportsPage';
import { PlaceholderPage } from '@/app/layouts/PlaceholderPage';
import { Card, CardHeader, StatusBadge } from '@/components/ui';
import InteractiveMap from '@/components/shared/InteractiveMap';
import { useAuth } from '@/app/providers/AuthProvider';
import { useEffect, useState } from 'react';
import { Button, Input } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import { AdminMaintenanceCalendarPage } from './AdminMaintenanceCalendarPage';

export function AdminReportsPage() {
  return <LiveAdminReportsPage />;
}

export { AdminAssetsPage } from './AdminAssetsPage';
export { AdminMaintenancePage } from './AdminMaintenancePage';
export function AdminCalendarPage() {
  return <AdminMaintenanceCalendarPage />;
}
type AdminUserProfile = {
  id: string;
  full_name: string;
  phone: string | null;
  role: 'citizen' | 'staff' | 'admin';
  account_status: 'active' | 'suspended';
  created_at: string;
};

export function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserProfile[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [usersError, setUsersError] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  useEffect(() => {
    let active = true;

    async function loadUsers() {
      if (!supabase) {
        if (active) {
          setUsersError('Supabase is not configured. Check your local environment variables.');
          setLoadingUsers(false);
        }
        return;
      }

      setLoadingUsers(true);
      setUsersError('');
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, phone, role, account_status, created_at')
        .order('created_at', { ascending: false });

      if (!active) return;
      if (error) {
        setUsersError(`Unable to load users: ${error.message}`);
        setUsers([]);
      } else {
        setUsers((data ?? []) as AdminUserProfile[]);
      }
      setLoadingUsers(false);
    }

    void loadUsers();
    return () => { active = false; };
  }, []);

  const filteredUsers = users.filter((person) => {
    const matchesSearch = `${person.full_name} ${person.phone ?? ''} ${person.id}`
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    return matchesSearch && (roleFilter === 'all' || person.role === roleFilter);
  });

  const formatCreatedAt = (value: string) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? 'Not available'
      : date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const roleTone = (role: AdminUserProfile['role']) =>
    role === 'admin' ? 'info' : role === 'staff' ? 'success' : 'neutral';

  return (
    <PlaceholderPage title="Users" description="Review citizen, maintenance staff and administrator accounts.">
      <Card padding="lg">
        <CardHeader
          title="Registered users"
          subtitle={`${users.length} account${users.length === 1 ? '' : 's'} available in the system.`}
        />

        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_190px]">
          <Input
            label="Search users"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name, phone or profile ID"
          />
          <label className="block text-sm font-medium text-[var(--color-text)]">
            Role
            <select
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
              className="mt-2 h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-action)]"
            >
              <option value="all">All roles</option>
              <option value="citizen">Citizens</option>
              <option value="staff">Maintenance staff</option>
              <option value="admin">Administrators</option>
            </select>
          </label>
        </div>

        {loadingUsers ? (
          <div className="rounded-xl border border-[var(--color-border)] px-4 py-12 text-center text-sm text-[var(--color-text-muted)]">
            Loading registered users...
          </div>
        ) : usersError ? (
          <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/5 px-4 py-4 text-sm text-red-400">
            {usersError}
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="rounded-xl border border-[var(--color-border)] px-4 py-12 text-center text-sm text-[var(--color-text-muted)]">
            {users.length === 0 ? 'No user profiles were returned by the database.' : 'No users match your search or role filter.'}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]">
                <tr>
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Account status</th>
                  <th className="px-4 py-3 font-medium">Registered</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((person) => (
                  <tr key={person.id} className="border-t border-[var(--color-border)]">
                    <td className="px-4 py-4">
                      <p className="font-medium text-[var(--color-text)]">{person.full_name}</p>
                      <p className="mt-1 font-mono text-[11px] text-[var(--color-text-muted)]">{person.id}</p>
                    </td>
                    <td className="px-4 py-4 text-[var(--color-text-muted)]">{person.phone || 'Not provided'}</td>
                    <td className="px-4 py-4">
                      <StatusBadge tone={roleTone(person.role)} label={person.role === 'staff' ? 'Maintenance staff' : person.role} />
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge tone={person.account_status === 'active' ? 'success' : 'rejected'} label={person.account_status} />
                    </td>
                    <td className="px-4 py-4 text-[var(--color-text-muted)]">{formatCreatedAt(person.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </PlaceholderPage>
  );
}

export function AdminAnalyticsPage() {
  return <LiveAdminAnalyticsPage />;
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

