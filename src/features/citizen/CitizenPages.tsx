import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock3, XCircle, AlertTriangle, RefreshCw, Bell, Check, MapPin } from 'lucide-react';
import { PlaceholderPage } from '@/app/layouts/PlaceholderPage';
import { Card, CardHeader, StatusBadge, Button, Input, Textarea } from '@/components/ui';
import { StaffApplicationForm } from '@/features/authentication/components/StaffApplicationForm';
import { useAuth } from '@/app/providers/AuthProvider';
import { useToast } from '@/components/feedback/Toast';
import { getMyLatestStaffApplication, submitCitizenConversionApplication, canSubmitNewApplication } from '@/lib/api/staffApplications';
import type { StaffApplication } from '@/types';
import type { StaffApplicationFormValues as FormValues } from '@/lib/validation/staffApplication';
import InteractiveMap from '@/components/shared/InteractiveMap';
import { loadCitizenReports, loadCitizenReportDetails, loadCitizenHistory, loadCitizenFeedback, submitCitizenFeedback, loadCitizenNotifications, markCitizenNotificationRead, markAllCitizenNotificationsRead, updateCitizenProfile } from '@/lib/api/citizen';
import type { CitizenNotification } from '@/lib/api/citizen';

function useLoad<T>(loader: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null); const [error, setError] = useState(''); const [loading, setLoading] = useState(true);
  const refresh = useCallback(async () => { setLoading(true); setError(''); try { setData(await loader()); } catch (e) { setError(e instanceof Error ? e.message : 'Unable to load data.'); } finally { setLoading(false); } }, [loader]);
  useEffect(() => { void refresh(); }, [refresh]); return { data, error, loading, refresh };
}
const shell = (title: string, description: string, children: React.ReactNode) => <PlaceholderPage title={title} description={description}>{children}</PlaceholderPage>;
const dateText = (v: string) => new Date(v).toLocaleString();
const statusText = (v: string) => v.replaceAll('_',' ');

export function CitizenReportsPage() {
  const q = useLoad(loadCitizenReports);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [details, setDetails] = useState<Awaited<ReturnType<typeof loadCitizenReportDetails>> | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState('');

  const toggleDetails = async (reportId: string) => {
    if (selectedId === reportId) { setSelectedId(null); setDetails(null); return; }
    setSelectedId(reportId); setDetails(null); setDetailsError(''); setDetailsLoading(true);
    try { setDetails(await loadCitizenReportDetails(reportId)); }
    catch (error) { setDetailsError(error instanceof Error ? error.message : 'Unable to load report details.'); }
    finally { setDetailsLoading(false); }
  };

  return shell('My Reports','Review the infrastructure issues submitted from your account and follow their progress.',
    <Card padding="lg"><CardHeader title="Your submissions" subtitle="Live reports associated with your signed-in citizen account."/>
      <div className="space-y-3">
        {q.loading ? <p className="py-8 text-center text-sm">Loading reports…</p> : q.error ? <p role="alert" className="text-sm text-red-600">{q.error}</p> : !q.data?.length ? <p className="py-10 text-center text-sm text-[var(--color-text-muted)]">You have not submitted any reports yet.</p> : q.data.map((r) => <div key={r.id} className="rounded-xl border border-[var(--color-border)] overflow-hidden">
          <button type="button" aria-expanded={selectedId === r.id} onClick={() => void toggleDetails(r.id)} className="w-full p-4 text-left hover:bg-[var(--color-surface-alt)] transition-colors">
            <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-semibold text-[var(--color-text)]">#{r.report_number} · {r.title}</p><p className="mt-1 text-xs text-[var(--color-text-muted)]">{r.category?.name || 'Uncategorized'} · {dateText(r.created_at)}</p></div><div className="flex items-center gap-2"><StatusBadge tone={['resolved','closed'].includes(r.status) ? 'success' : 'info'} label={statusText(r.status)}/><span className="text-xs text-[var(--color-action)]">{selectedId === r.id ? 'Hide details' : 'View details'} ↓</span></div></div>
            <p className="mt-3 text-sm text-[var(--color-text-muted)] line-clamp-2">{r.description}</p><p className="mt-2 flex items-center gap-1 text-xs text-[var(--color-text-muted)]"><MapPin className="h-3 w-3"/>{r.location_label}</p>
          </button>
          {selectedId === r.id && <div className="border-t border-[var(--color-border)] bg-[var(--color-surface-alt)] p-4 space-y-4">
            {detailsLoading ? <p className="text-sm">Loading full report details…</p> : detailsError ? <p role="alert" className="text-sm text-red-600">{detailsError}</p> : details && <>
              <div className="grid gap-3 sm:grid-cols-2 text-sm"><p><span className="text-[var(--color-text-muted)]">Report ID:</span><br/><span className="font-mono text-xs break-all">{r.id}</span></p><p><span className="text-[var(--color-text-muted)]">Last updated:</span><br/>{dateText(r.updated_at)}</p><p><span className="text-[var(--color-text-muted)]">Coordinates:</span><br/>{r.latitude != null && r.longitude != null ? `${r.latitude}, ${r.longitude}` : 'Not provided'}</p><p><span className="text-[var(--color-text-muted)]">Resolved:</span><br/>{r.resolved_at ? dateText(r.resolved_at) : 'Not resolved'}</p></div>
              {details.media.length > 0 && <section><h3 className="font-semibold text-sm mb-2">Attached photos</h3><div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{details.media.map(file => file.url ? <a key={file.id} href={file.url} target="_blank" rel="noreferrer"><img src={file.url} alt={file.caption || 'Report attachment'} className="w-full h-36 object-cover rounded-lg"/><span className="text-xs text-[var(--color-text-muted)]">{file.caption || 'Open photo'}</span></a> : <p key={file.id} className="text-xs text-[var(--color-text-muted)]">{file.caption || 'Attachment unavailable'}</p>)}</div></section>}
              <section><h3 className="font-semibold text-sm mb-2">Status timeline</h3>{details.statusHistory.length ? <div className="space-y-3">{details.statusHistory.map(item => <div key={item.id} className="border-l-2 border-[var(--color-action)] pl-3"><p className="text-sm font-medium">{item.old_status ? statusText(item.old_status) + ' → ' : ''}{statusText(item.new_status)}</p>{item.note && <p className="text-sm text-[var(--color-text-muted)]">{item.note}</p>}<p className="text-xs text-[var(--color-text-muted)]">{dateText(item.created_at)}</p></div>)}</div> : <p className="text-sm text-[var(--color-text-muted)]">No status updates have been recorded yet.</p>}</section>
              <section><h3 className="font-semibold text-sm mb-2">Updates and comments</h3>{details.comments.length ? <div className="space-y-2">{details.comments.map(item => <div key={item.id} className="rounded-lg border border-[var(--color-border)] p-3"><p className="text-sm">{item.body}</p><p className="mt-1 text-xs text-[var(--color-text-muted)]">{dateText(item.created_at)}</p></div>)}</div> : <p className="text-sm text-[var(--color-text-muted)]">No comments or updates yet.</p>}</section>
            </>}
          </div>}
        </div>)}
      </div><div className="mt-4 flex justify-end"><Button variant="outline" onClick={() => { setSelectedId(null); setDetails(null); void q.refresh(); }} leftIcon={<RefreshCw className="h-4 w-4"/>}>Refresh reports</Button></div>
    </Card>);
}

export function CitizenMapPage() {
  const q = useLoad(loadCitizenReports);
  return shell('Community Map','Explore your community and see the locations of your submitted reports.', <div className="space-y-4"><Card padding="none" className="overflow-hidden"><InteractiveMap className="h-[420px] sm:h-[500px] w-full"/></Card><Card padding="lg"><CardHeader title="Your mapped reports" subtitle="Reports with saved coordinates."/>{q.loading ? 'Loading…' : q.error ? <p className="text-sm text-red-600">{q.error}</p> : <div className="space-y-2">{(q.data ?? []).filter(r => r.latitude != null && r.longitude != null).map(r => <p key={r.id} className="text-sm text-[var(--color-text)]">#{r.report_number} · {r.title} — {r.latitude?.toFixed(5)}, {r.longitude?.toFixed(5)}</p>)}{!(q.data ?? []).some(r => r.latitude != null && r.longitude != null) && <p className="text-sm text-[var(--color-text-muted)]">No reports with map coordinates yet.</p>}</div>}</Card></div>);
}
export function CitizenHistoryPage() {
  const q = useLoad(loadCitizenHistory);
  const entries = [...(q.data?.statusHistory ?? []).map((x: any) => ({ id:x.id, at:x.created_at, title:`Report status: ${statusText(x.old_status || 'created')} → ${statusText(x.new_status)}`, note:x.note, number:x.reports?.report_number })), ...(q.data?.archived ?? []).map((x: any) => ({ id:x.id, at:x.archived_at, title:`Report #${x.report_number} archived`, note:x.title, number:x.report_number }))].sort((a,b) => +new Date(b.at) - +new Date(a.at));
  return shell('History','Review report status changes and archived reports from your account.', <Card padding="lg"><CardHeader title="Report activity" subtitle="Events retrieved from the database."/>{q.loading ? <p>Loading history…</p> : q.error ? <p role="alert" className="text-sm text-red-600">{q.error}</p> : !entries.length ? <p className="py-10 text-center text-sm text-[var(--color-text-muted)]">No report history is available yet.</p> : <div className="space-y-4">{entries.map(e => <div key={e.id} className="border-l-2 border-[var(--color-action)] pl-4"><p className="font-medium text-[var(--color-text)]">{e.title}</p>{e.note && <p className="mt-1 text-sm text-[var(--color-text-muted)]">{e.note}</p>}<p className="mt-1 text-xs text-[var(--color-text-muted)]">{dateText(e.at)}</p></div>)}</div>}</Card>);
}
export function CitizenFeedbackPage() {
  const q = useLoad(loadCitizenFeedback); const [rating,setRating] = useState(5); const [subject,setSubject] = useState(''); const [message,setMessage] = useState(''); const [busy,setBusy] = useState(false); const [error,setError] = useState('');
  const submit = async (e: React.FormEvent) => { e.preventDefault(); setBusy(true); setError(''); try { await submitCitizenFeedback({rating,subject,message}); setSubject(''); setMessage(''); await q.refresh(); } catch (x) { setError(x instanceof Error ? x.message : 'Could not submit feedback.'); } finally { setBusy(false); } };
  return shell('Feedback & Suggestions','Send feedback to the KaryaDrishti administration and review responses.', <div className="grid gap-6 lg:grid-cols-2"><Card padding="lg"><CardHeader title="Submit feedback" subtitle="Your feedback is saved to your account."/><form onSubmit={submit} className="space-y-4"><div><label className="mb-2 block text-sm">Rating</label><select className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3" value={rating} onChange={e=>setRating(Number(e.target.value))}>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} stars</option>)}</select></div><Input label="Subject" value={subject} onChange={e=>setSubject(e.target.value)} placeholder="Feedback subject"/><Textarea label="Message" required value={message} onChange={e=>setMessage(e.target.value)} rows={4} maxLength={5000}/>{error && <p role="alert" className="text-sm text-red-600">{error}</p>}<Button type="submit" disabled={busy || message.trim().length<2}>{busy?'Submitting…':'Submit feedback'}</Button></form></Card><Card padding="lg"><CardHeader title="Your submissions" subtitle="Previous feedback and administrator responses."/>{q.loading?'Loading…':q.error?<p className="text-sm text-red-600">{q.error}</p>:!q.data?.length?<p className="py-8 text-sm text-[var(--color-text-muted)]">No feedback submitted yet.</p>:<div className="space-y-4">{q.data.map((f:any)=><div key={f.id} className="rounded-xl border border-[var(--color-border)] p-4"><p className="font-semibold">{f.subject || 'Feedback'} · {f.rating ?? '—'}/5</p><p className="mt-2 text-sm">{f.message}</p><p className="mt-1 text-xs text-[var(--color-text-muted)]">{dateText(f.created_at)}</p>{(f.feedback_responses ?? []).map((r:any)=><p key={r.id} className="mt-3 rounded-lg bg-[var(--color-surface-alt)] p-3 text-sm">Admin response: {r.response}</p>)}</div>)}</div>}</Card></div>);
}
export function CitizenNotificationsPage() {
  const q = useLoad(loadCitizenNotifications); const [busy,setBusy]=useState(false); const [actionError,setActionError]=useState('');
  const mark = async (id:string) => { setBusy(true); setActionError(''); try { await markCitizenNotificationRead(id); await q.refresh(); } catch(e) { setActionError(e instanceof Error?e.message:'Could not mark notification read.'); } finally { setBusy(false); } };
  const markAll = async () => { setBusy(true); setActionError(''); try { await markAllCitizenNotificationsRead(); await q.refresh(); } catch(e) { setActionError(e instanceof Error?e.message:'Could not mark notifications read.'); } finally { setBusy(false); } };
  return shell('Notifications','Updates about your reports, account and community activity.', <Card padding="lg"><div className="flex flex-wrap items-center justify-between gap-3"><CardHeader title="Your notifications" subtitle="Live notifications delivered to your account."/><Button variant="outline" disabled={busy || !(q.data??[]).some(n=>!n.is_read)} onClick={()=>void markAll()}>Mark all as read</Button></div>{(actionError || q.error) && <p role="alert" className="mb-3 text-sm text-red-600">{actionError || q.error}</p>}{q.loading?'Loading notifications…':!q.data?.length?<p className="py-8 text-center text-sm text-[var(--color-text-muted)]">You have no notifications.</p>:<div className="divide-y divide-[var(--color-border)]">{q.data.map((n:CitizenNotification)=><div key={n.id} className="flex items-start gap-3 py-4"><Bell className="mt-1 h-4 w-4 shrink-0 text-[var(--color-action)]"/><div className="min-w-0 flex-1"><p className="font-semibold text-[var(--color-text)]">{n.title}</p><p className="mt-1 text-sm text-[var(--color-text-muted)]">{n.body}</p><p className="mt-1 text-xs text-[var(--color-text-muted)]">{dateText(n.created_at)} · {n.is_read?'Read':'Unread'}</p></div>{!n.is_read && <Button size="sm" variant="outline" disabled={busy} onClick={()=>void mark(n.id)}><Check className="h-4 w-4"/>Read</Button>}</div>)}</div>}</Card>);
}

export function CitizenProfilePage() {
  const { profile, user, loading, profileError, refreshProfile } = useAuth();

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

  const handleSave = async () => {
    if (!fullName.trim()) { setValidationError('Full name is required.'); return; }
    setValidationError('');
    try {
      await updateCitizenProfile({ full_name: fullName, phone });
      setSavedNotice(true);
      setIsEditing(false);
      await refreshProfile();
    } catch (error) {
      setValidationError(error instanceof Error ? error.message : 'Could not save profile changes.');
    }
  };

  return (
    <PlaceholderPage
      title="My Profile"
      description="View and manage your citizen account information."
    >
      <div className="space-y-6">

        {savedNotice && (
          <div className="rounded-xl border border-[var(--color-border)] p-4">
            <p className="text-sm text-[var(--color-text)]">
              Your profile changes have been saved to your account.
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
                  Save Changes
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
