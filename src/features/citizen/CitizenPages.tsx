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
