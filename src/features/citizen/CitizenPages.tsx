import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock3, XCircle, AlertTriangle } from 'lucide-react';
import { PlaceholderPage } from '@/app/layouts/PlaceholderPage';
import { Card, CardHeader, StatusBadge, Button } from '@/components/ui';
import { StaffApplicationForm } from '@/features/authentication/components/StaffApplicationForm';
import { useAuth } from '@/app/providers/AuthProvider';
import { useToast } from '@/components/feedback/Toast';
import { getMyLatestStaffApplication, submitCitizenConversionApplication, canSubmitNewApplication } from '@/lib/api/staffApplications';
import type { StaffApplication } from '@/types';
import type { StaffApplicationFormValues as FormValues } from '@/lib/validation/staffApplication';
import InteractiveMap from '@/components/shared/InteractiveMap';
import { getDevPreviewProfile } from '@/lib/devPreviewProfiles';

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
    <PlaceholderPage
      title="Community Map"
      description="Explore nearby locations and select a location on the interactive map."
    >
      <Card padding="none" className="overflow-hidden">
        <InteractiveMap className="h-[420px] sm:h-[500px] w-full" />
      </Card>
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
  const { profile, user, loading, profileError } = useAuth();

  const preview = getDevPreviewProfile('citizen');
  const displayProfile = preview?.profile ?? profile;
  const displayEmail = preview?.email ?? user?.email;
  const isPreview = Boolean(preview);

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

  if (!isPreview && loading) {
    return (
      <PlaceholderPage
        title="My Profile"
        description="Loading your account information..."
      />
    );
  }

  if (!isPreview && (profileError || !profile)) {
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
      description="View and manage your citizen account information."
    >
      <div className="space-y-6">
        {isPreview && (
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
            <p className="text-sm font-semibold text-[var(--color-text)]">
              Development demo profile
            </p>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              This is fictional sample information, not a real registered account.
              Changes are only local previews and are not saved to Supabase.
            </p>
          </div>
        )}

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
              {initials || 'CI'}
            </div>

            <div className="min-w-0">
              <h2 className="text-xl font-semibold text-[var(--color-text)]">
                {fullName || 'Citizen'}
              </h2>
              <p className="mt-1 break-all text-sm text-[var(--color-text-muted)]">
                {displayEmail || 'Email not available'}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <StatusBadge tone="info" label="Citizen" />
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
            subtitle="Information associated with your citizen account."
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



function statusTone(status: StaffApplication['status']) {
  switch (status) {
    case 'approved': return 'success' as const;
    case 'rejected': return 'rejected' as const;
    case 'pending': return 'awaiting' as const;
    case 'approved_pending_account_creation': return 'progress' as const;
    case 'account_creation_failed': return 'rework' as const;
    default: return 'neutral' as const;
  }
}

export function CitizenSettingsPage() {
  const { profile, user, refreshProfile } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [application, setApplication] = useState<StaffApplication | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const app = await getMyLatestStaffApplication();
        if (mounted) setApplication(app);
      } catch (e) {
        notify({ type: 'error', title: 'Could not load application', message: e instanceof Error ? e.message : 'Please try again.' });
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [notify]);

  const submission = canSubmitNewApplication(application);
  const canApply = !loading && submission.allowed && profile?.role === 'citizen' && profile.account_status === 'active';

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    try {
      await submitCitizenConversionApplication({
        fullName: values.fullName,
        phone: values.phone,
        address: values.address,
        skills: values.skills,
        experienceYears: Number(values.experienceYears),
        qualifications: values.qualifications || undefined,
        preferredCategories: values.preferredCategories || [],
        message: values.message || undefined,
        email: values.email,
      });
      notify({ type: 'success', title: 'Application submitted', message: 'Your maintenance staff application is waiting for administrator review.' });
      setShowForm(false);
      const app = await getMyLatestStaffApplication();
      setApplication(app);
      await refreshProfile();
    } catch (e) {
      notify({ type: 'error', title: 'Could not submit application', message: e instanceof Error ? e.message : 'Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (profile?.role === 'staff') {
      navigate('/staff/dashboard', { replace: true });
    }
  }, [profile?.role, navigate]);

  return (
    <PlaceholderPage title="Settings" description="Manage your account and maintenance staff application.">
      <div className="grid gap-6">
        <Card padding="lg">
          <CardHeader title="Account information" subtitle="Your current account role and status." />
          <div className="grid sm:grid-cols-2 gap-4 text-[14px]">
            <div><p className="text-[12px] text-[var(--color-text-muted)]">Full name</p><p className="mt-1 text-[var(--color-text)] font-medium">{profile?.full_name || '—'}</p></div>
            <div><p className="text-[12px] text-[var(--color-text-muted)]">Role</p><p className="mt-1 text-[var(--color-text)] font-medium capitalize">{profile?.role || '—'}</p></div>
            <div><p className="text-[12px] text-[var(--color-text-muted)]">Account status</p><p className="mt-1 text-[var(--color-text)] font-medium capitalize">{profile?.account_status || '—'}</p></div>
            <div><p className="text-[12px] text-[var(--color-text-muted)]">Email</p><p className="mt-1 text-[var(--color-text)] font-medium">{user?.email || '—'}</p></div>
          </div>
        </Card>

        <Card padding="lg">
          <CardHeader title="Apply for Maintenance Staff Account" subtitle="Interested in joining the KaryaDhrishti maintenance team? Submit your skills and experience for administrator review." />
          {loading ? (
            <p className="text-[14px] text-[var(--color-text-muted)]">Loading application status…</p>
          ) : application ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex items-start gap-3">
                  {application.status === 'approved' ? <CheckCircle2 className="h-5 w-5 text-[#16845B] mt-0.5" /> : application.status === 'rejected' ? <XCircle className="h-5 w-5 text-[#C44545] mt-0.5" /> : application.status === 'account_creation_failed' ? <AlertTriangle className="h-5 w-5 text-[#D97706] mt-0.5" /> : <Clock3 className="h-5 w-5 text-[var(--color-action)] mt-0.5" />}
                  <div>
                    <p className="text-[15px] font-medium text-[var(--color-text)]">
                      {application.status === 'pending' && 'Your application is waiting for administrator review.'}
                      {application.status === 'approved_pending_account_creation' && 'Your application was approved and is being finalized.'}
                      {application.status === 'approved' && 'Your maintenance staff application was approved.'}
                      {application.status === 'rejected' && 'Your application was reviewed.'}
                      {application.status === 'account_creation_failed' && 'Your application was approved, but account setup needs attention.'}
                    </p>
                    <p className="mt-1 text-[13px] text-[var(--color-text-muted)]">Submitted {new Date(application.created_at).toLocaleString()}</p>
                    {application.review_note && <p className="mt-2 text-[13px] text-[var(--color-text-muted)]"><span className="text-[var(--color-text)]">Review note:</span> {application.review_note}</p>}
                  </div>
                </div>
                <StatusBadge tone={statusTone(application.status)} label={application.status.replaceAll('_', ' ')} />
              </div>

              {application.status === 'approved' && profile?.role !== 'staff' && (
                <div className="flex gap-3">
                  <Button onClick={() => { void refreshProfile(); }}>Refresh account status</Button>
                </div>
              )}

              {submission.allowed && !showForm && (
                <Button onClick={() => setShowForm(true)}>Submit a new application</Button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-[14px] text-[var(--color-text-muted)] leading-relaxed">Your existing citizen account remains active while your application is pending. If approved, the same account is converted to a staff account.</p>
              {!showForm ? <Button onClick={() => setShowForm(true)}>Apply for Maintenance Staff Account</Button> : null}
            </div>
          )}

          {showForm && canApply && (
            <div className="mt-6 border-t border-[var(--color-border)] pt-6">
              <StaffApplicationForm
                mode="citizen"
                submitting={submitting}
                submitLabel="Submit staff application"
                emailReadOnly
                defaultValues={{
                  fullName: profile?.full_name || '',
                  email: user?.email || '',
                  phone: profile?.phone || '',
                  address: '',
                  skills: [],
                  experienceYears: 0,
                  qualifications: '',
                  preferredCategories: [],
                  message: '',
                }}
                onSubmit={onSubmit}
              />
              <div className="mt-3">
                <Button variant="ghost" type="button" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </div>
          )}

          {showForm && !canApply && !loading && (
            <p className="mt-4 text-[13px] text-[#C44545]">{submission.reason || 'You cannot submit a new application right now.'}</p>
          )}
        </Card>
      </div>
    </PlaceholderPage>
  );
}
