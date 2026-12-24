import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Card, CardHeader, StatusBadge, Button, Select, Textarea } from '@/components/ui';
import { Dialog } from '@/components/feedback/Dialog';
import { useToast } from '@/components/feedback/Toast';
import { getStaffApplicationEvents, listStaffApplicationsForAdmin, reviewStaffApplication } from '@/lib/api/staffApplications';
import type { StaffApplication, StaffApplicationEvent, StaffApplicationStatus } from '@/types';

function tone(status: StaffApplicationStatus) {
  switch (status) {
    case 'approved': return 'success' as const;
    case 'rejected': return 'rejected' as const;
    case 'pending': return 'awaiting' as const;
    case 'approved_pending_account_creation': return 'progress' as const;
    case 'account_creation_failed': return 'rework' as const;
  }
}

export function AdminStaffApplicationsPage() {
  const { notify } = useToast();
  const [items, setItems] = useState<StaffApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | StaffApplicationStatus>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'direct_registration' | 'citizen_conversion'>('all');
  const [selected, setSelected] = useState<StaffApplication | null>(null);
  const [events, setEvents] = useState<StaffApplicationEvent[]>([]);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [reviewNote, setReviewNote] = useState('');
  const [confirm, setConfirm] = useState<null | { decision: 'approve' | 'reject' }>(null);
  const [acting, setActing] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await listStaffApplicationsForAdmin();
      setItems(data);
} catch (e: unknown) {
  console.error('[Staff Applications] Database error:', e);

  const message =
    e instanceof Error
      ? e.message
      : typeof e === 'object' && e !== null && 'message' in e
        ? String(e.message)
        : JSON.stringify(e);

  notify({
    type: 'error',
    title: 'Could not load applications',
    message: message || 'Unknown database error. Check the browser console.',
  });
}finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!selected) return;
    setEvents([]);
    setEventsLoading(true);
    getStaffApplicationEvents(selected.id)
      .then(setEvents)
      .catch(() => setEvents([]))
      .finally(() => setEventsLoading(false));
  }, [selected]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (sourceFilter !== 'all' && a.application_source !== sourceFilter) return false;
      if (!q) return true;
      return [a.id, a.applicant_full_name, a.applicant_email || '', a.applicant_phone || '', a.status, a.application_source, ...(a.skills || [])]
        .join(' ').toLowerCase().includes(q);
    });
  }, [items, query, statusFilter, sourceFilter]);

  const doReview = async () => {
    if (!selected || !confirm) return;
    if (confirm.decision === 'reject' && !reviewNote.trim()) {
      notify({ type: 'warning', title: 'Review note required', message: 'Please provide a reason before rejecting an application.' });
      return;
    }
    setActing(true);
    try {
      const result = await reviewStaffApplication({ applicationId: selected.id, decision: confirm.decision, reviewNote: reviewNote.trim() || undefined });
      notify({ type: 'success', title: confirm.decision === 'approve' ? 'Application approved' : 'Application rejected', message: result.message });
      setConfirm(null);
      setReviewNote('');
      await load();
      setSelected(null);
    } catch (e) {
      notify({ type: 'error', title: 'Review action failed', message: e instanceof Error ? e.message : 'Please try again.' });
    } finally {
      setActing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="section-kicker mb-3">Administration</p>
        <h1 className="page-title">Staff applications</h1>
        <p className="mt-2 text-[15px] text-[var(--color-text-muted)] leading-relaxed max-w-[760px]">Review maintenance staff applications submitted by direct applicants and existing citizens.</p>
      </div>

      <Card padding="lg">
        <CardHeader title="Applications" subtitle="Only administrators can review and decide applications." />
        
<div className="grid grid-cols-1 md:grid-cols-3 items-end gap-4 mb-5">
  <div className="w-full">
    <label
      htmlFor="staff-application-search"
      className="block text-[13px] font-medium text-[var(--color-text)] mb-1.5"
    >
      Search applications
    </label>
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)] pointer-events-none" />
      <input
        id="staff-application-search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search name, email, skill, ID..."
        className="w-full h-10 pl-9 pr-3 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[14px] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-action)] focus:outline-none focus:ring-2 focus:ring-[var(--color-action-soft)]"
      />
    </div>
  </div>

  <Select
    label="Status"
    value={statusFilter}
    onChange={(e) => setStatusFilter(e.target.value as 'all' | StaffApplicationStatus)}
    options={[
      { value: 'all', label: 'All statuses' },
      { value: 'pending', label: 'Pending' },
      { value: 'approved_pending_account_creation', label: 'Approved (provisioning)' },
      { value: 'approved', label: 'Approved' },
      { value: 'rejected', label: 'Rejected' },
      { value: 'account_creation_failed', label: 'Account creation failed' },
    ]}
  />

  <Select
    label="Application type"
    value={sourceFilter}
    onChange={(e) => setSourceFilter(e.target.value as 'all' | 'direct_registration' | 'citizen_conversion')}
    options={[
      { value: 'all', label: 'All types' },
      { value: 'direct_registration', label: 'Direct registration' },
      { value: 'citizen_conversion', label: 'Citizen conversion' },
    ]}
  />
</div>


        <div className="overflow-x-auto">
          <table className="w-full text-[14px] min-w-[860px]">
            <thead><tr className="border-b border-[var(--color-border)] text-left text-[12px] uppercase tracking-[0.06em] text-[var(--color-text-muted)]">
              <th className="py-3 pr-4 font-semibold">Applicant</th>
              <th className="py-3 pr-4 font-semibold">Type</th>
              <th className="py-3 pr-4 font-semibold">Skills</th>
              <th className="py-3 pr-4 font-semibold">Submitted</th>
              <th className="py-3 pr-4 font-semibold">Status</th>
              <th className="py-3 font-semibold">Action</th>
            </tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="py-10 text-center text-[var(--color-text-muted)]">Loading applications…</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="py-10 text-center text-[var(--color-text-muted)]">No applications found.</td></tr>
              ) : filtered.map((a) => (
                <tr key={a.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-surface-alt)]/40">
                  <td className="py-4 pr-4">
                    <p className="font-medium text-[var(--color-text)]">{a.applicant_full_name}</p>
                    <p className="text-[12px] text-[var(--color-text-muted)] mt-0.5">{a.applicant_email || '—'}</p>
                  </td>
                  <td className="py-4 pr-4 text-[var(--color-text-muted)]">{a.application_source === 'direct_registration' ? 'Direct registration' : 'Citizen conversion'}</td>
                  <td className="py-4 pr-4 text-[var(--color-text-muted)]">{(a.skills || []).slice(0, 2).join(', ')}{(a.skills || []).length > 2 ? ` +${a.skills.length - 2}` : ''}</td>
                  <td className="py-4 pr-4 text-[var(--color-text-muted)]">{new Date(a.created_at).toLocaleDateString()}</td>
                  <td className="py-4 pr-4"><StatusBadge tone={tone(a.status)} label={a.status.replaceAll('_', ' ')} /></td>
                  <td className="py-4"><Button size="sm" variant="secondary" onClick={() => { setSelected(a); setReviewNote(a.review_note || ''); }}>Review</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={!!selected} onClose={() => { if (!acting) { setSelected(null); setConfirm(null); } }} title="Staff application review" description={selected ? `${selected.applicant_full_name} • ${selected.application_source === 'direct_registration' ? 'Direct registration' : 'Citizen conversion'}` : undefined} width="lg"
        footer={selected && (selected.status === 'pending' || selected.status === 'account_creation_failed') ? (
          <>
            <Button variant="secondary" onClick={() => setConfirm({ decision: 'reject' })} disabled={acting}>Reject</Button>
            <Button onClick={() => setConfirm({ decision: 'approve' })} loading={acting && confirm?.decision === 'approve'} disabled={acting}>Approve</Button>
          </>
        ) : <Button variant="secondary" onClick={() => setSelected(null)}>Close</Button>}>
        {selected && (
          <div className="space-y-5">
            <div className="grid sm:grid-cols-2 gap-4 text-[14px]">
              <div><p className="text-[12px] text-[var(--color-text-muted)]">Application ID</p><p className="mt-1 text-[var(--color-text)] break-all">{selected.id}</p></div>
              <div><p className="text-[12px] text-[var(--color-text-muted)]">Status</p><div className="mt-1"><StatusBadge tone={tone(selected.status)} label={selected.status.replaceAll('_', ' ')} /></div></div>
              <div><p className="text-[12px] text-[var(--color-text-muted)]">Email</p><p className="mt-1 text-[var(--color-text)]">{selected.applicant_email || '—'}</p></div>
              <div><p className="text-[12px] text-[var(--color-text-muted)]">Phone</p><p className="mt-1 text-[var(--color-text)]">{selected.applicant_phone || '—'}</p></div>
              <div><p className="text-[12px] text-[var(--color-text-muted)]">Address</p><p className="mt-1 text-[var(--color-text)]">{selected.applicant_address || '—'}</p></div>
              <div><p className="text-[12px] text-[var(--color-text-muted)]">Experience</p><p className="mt-1 text-[var(--color-text)]">{selected.experience_years} years</p></div>
            </div>
            <div><p className="text-[12px] text-[var(--color-text-muted)]">Skills</p><div className="mt-2 flex flex-wrap gap-2">{(selected.skills || []).map((s) => <span key={s} className="px-2.5 py-1 rounded-full bg-[var(--color-surface-alt)] border border-[var(--color-border)] text-[12px] text-[var(--color-text)]">{s}</span>)}</div></div>
            <div><p className="text-[12px] text-[var(--color-text-muted)]">Qualifications</p><p className="mt-1 text-[14px] text-[var(--color-text)] whitespace-pre-wrap">{selected.qualifications || '—'}</p></div>
            <div><p className="text-[12px] text-[var(--color-text-muted)]">Message</p><p className="mt-1 text-[14px] text-[var(--color-text)] whitespace-pre-wrap">{selected.message || '—'}</p></div>
            {selected.provisioning_error && <div className="rounded-[12px] border border-[rgba(196,69,69,0.2)] bg-[rgba(196,69,69,0.06)] p-3 text-[13px] text-[#C44545]"><span className="font-medium">Provisioning error:</span> {selected.provisioning_error}</div>}

            {(selected.status === 'pending' || selected.status === 'account_creation_failed') && (
              <Textarea label="Review note" value={reviewNote} onChange={(e) => setReviewNote(e.target.value)} placeholder={confirm?.decision === 'reject' ? 'Required for rejection' : 'Optional note for the applicant/review record'} rows={3} />
            )}

            <div>
              <p className="text-[12px] text-[var(--color-text-muted)] mb-2">Review history</p>
              {eventsLoading ? <p className="text-[13px] text-[var(--color-text-muted)]">Loading history…</p> : events.length === 0 ? <p className="text-[13px] text-[var(--color-text-muted)]">No review events yet.</p> : (
                <div className="space-y-2">
                  {events.map((ev) => (
                    <div key={ev.id} className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-[13px]">
                      <p className="text-[var(--color-text)]"><span className="font-medium">{ev.old_status || 'new'}</span> → <span className="font-medium">{ev.new_status}</span></p>
                      <p className="text-[var(--color-text-muted)] mt-1">{new Date(ev.created_at).toLocaleString()}{ev.note ? ` · ${ev.note}` : ''}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {confirm && (
              <div className="rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface-alt)] p-4">
                <p className="text-[14px] font-medium text-[var(--color-text)]">{confirm.decision === 'approve' ? 'Approve this application?' : 'Reject this application?'}</p>
                <p className="mt-1 text-[13px] text-[var(--color-text-muted)] leading-relaxed">
                  {confirm.decision === 'approve'
                    ? selected.application_source === 'direct_registration'
                      ? 'This will securely provision a staff account and send the applicant an invitation to set their password.'
                      : 'This will convert the existing citizen account into a staff account and preserve the same user ID.'
                    : 'This will reject the application and keep the applicant’s current account state unchanged.'}
                </p>
                <div className="mt-4 flex gap-3">
                  <Button variant="secondary" onClick={() => setConfirm(null)} disabled={acting}>Cancel</Button>
                  <Button variant={confirm.decision === 'reject' ? 'danger' : 'primary'} onClick={doReview} loading={acting}>{confirm.decision === 'approve' ? 'Confirm approval' : 'Confirm rejection'}</Button>
                </div>
              </div>
            )}
          </div>
        )}
      </Dialog>
    </div>
  );
}
