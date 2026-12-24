import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, MapPin, CalendarDays, FileText, ClipboardList, ChevronDown, ChevronUp, Image as ImageIcon } from 'lucide-react';
import { Button, Card, CardHeader, Input, StatusBadge } from '@/components/ui';
import { requireSupabase } from '@/lib/supabase';
import { PlaceholderPage } from '@/app/layouts/PlaceholderPage';

type ReportRow = {
  id: string; report_number: number; citizen_id: string; title: string; description: string;
  location_label: string; latitude: number | null; longitude: number | null; status: string;
  visibility: string; created_at: string; updated_at: string; resolved_at: string | null;
  category_id: string | null; category_name: string; citizen_name: string;
};
type StaffRow = { id: string; full_name: string };
type ReportDetails = {
  comments: Array<{ id: string; body: string; is_internal: boolean; created_at: string; author_id: string }>;
  history: Array<{ id: string; old_status: string | null; new_status: string; note: string | null; created_at: string }>;
  media: Array<{ id: string; caption: string | null; url: string | null }>;
  tasks: Array<{ id: string; task_number: number; title: string; status: string; priority: string }>;
};
const db = () => requireSupabase();
const statusTone = (status: string): 'success' | 'info' | 'awaiting' | 'rejected' | 'neutral' => {
  if (['resolved', 'closed'].includes(status)) return 'success';
  if (['in_progress', 'awaiting_verification', 'assigned'].includes(status)) return 'info';
  if (['rejected', 'cancelled'].includes(status)) return 'rejected';
  if (['submitted', 'under_review', 'approved'].includes(status)) return 'awaiting';
  return 'neutral';
};
const readableStatus = (status: string) => status.replaceAll('_', ' ').replace(/\b\w/g, letter => letter.toUpperCase());
const formatDate = (value: string) => { const date = new Date(value); return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }); };
const fieldClass = 'mt-1 h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)]';

export function AdminReportsPage() {
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const [search, setSearch] = useState(''); const [statusFilter, setStatusFilter] = useState('all');
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [details, setDetails] = useState<ReportDetails | null>(null); const [detailsLoading, setDetailsLoading] = useState(false); const [detailsError, setDetailsError] = useState('');
  const [staff, setStaff] = useState<StaffRow[]>([]); const [staffError, setStaffError] = useState('');
  const [assignOpen, setAssignOpen] = useState(false); const [staffId, setStaffId] = useState(''); const [priority, setPriority] = useState('medium'); const [dueAt, setDueAt] = useState(''); const [adminNotes, setAdminNotes] = useState(''); const [assigning, setAssigning] = useState(false); const [actionMessage, setActionMessage] = useState('');

  const refreshReports = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const client = db();
      const [{ data: reportRows, error: reportError }, { data: profiles, error: profileError }, { data: categories, error: categoryError }] = await Promise.all([
        client.from('reports').select('id,report_number,citizen_id,title,description,location_label,latitude,longitude,status,visibility,created_at,updated_at,resolved_at,category_id').order('created_at', { ascending: false }),
        client.from('profiles').select('id,full_name'), client.from('infrastructure_categories').select('id,name'),
      ]);
      if (reportError) throw reportError; if (profileError) throw profileError; if (categoryError) throw categoryError;
      const names = new Map((profiles ?? []).map(p => [p.id, p.full_name])); const categoriesById = new Map((categories ?? []).map(c => [c.id, c.name]));
      const rows = (reportRows ?? []).map(r => ({ ...r, category_name: r.category_id ? categoriesById.get(r.category_id) ?? 'Uncategorized' : 'Uncategorized', citizen_name: names.get(r.citizen_id) ?? 'Citizen account' })) as ReportRow[];
      setReports(rows); setSelectedReportId(current => current && rows.some(r => r.id === current) ? current : null);
    } catch (cause) { setReports([]); setError(cause instanceof Error ? cause.message : 'Unable to load reports.'); }
    finally { setLoading(false); }
  }, []);

  const loadStaff = useCallback(async () => {
    setStaffError('');
    const { data, error } = await db().from('profiles').select('id,full_name').eq('role', 'staff').eq('account_status', 'active').order('full_name');
    if (error) { setStaffError(error.message); setStaff([]); } else setStaff((data ?? []) as StaffRow[]);
  }, []);
  useEffect(() => { void refreshReports(); void loadStaff(); }, [refreshReports, loadStaff]);

  const loadDetails = async (reportId: string) => {
    setSelectedReportId(reportId); setDetails(null); setDetailsError(''); setDetailsLoading(true); setAssignOpen(false); setActionMessage('');
    try {
      const client = db();
      const [comments, history, media, tasks] = await Promise.all([
        client.from('report_comments').select('id,body,is_internal,created_at,author_id').eq('report_id', reportId).order('created_at', { ascending: true }),
        client.from('report_status_history').select('id,old_status,new_status,note,created_at').eq('report_id', reportId).order('created_at', { ascending: true }),
        client.from('report_media').select('id,storage_path,caption').eq('report_id', reportId).order('created_at', { ascending: true }),
        client.from('maintenance_tasks').select('id,task_number,title,status,priority').eq('report_id', reportId).is('archived_at', null).order('created_at', { ascending: false }),
      ]);
      for (const result of [comments, history, media, tasks]) if (result.error) throw result.error;
      const signedMedia = await Promise.all((media.data ?? []).map(async file => {
        const { data, error } = await client.storage.from('report-media').createSignedUrl(file.storage_path, 1800);
        return { id: file.id, caption: file.caption, url: error ? null : data.signedUrl };
      }));
      setDetails({ comments: comments.data ?? [], history: history.data ?? [], media: signedMedia, tasks: tasks.data ?? [] });
    } catch (cause) { setDetailsError(cause instanceof Error ? cause.message : 'Unable to load full report details.'); }
    finally { setDetailsLoading(false); }
  };
  const toggleReport = (id: string) => { if (selectedReportId === id) { setSelectedReportId(null); setDetails(null); setAssignOpen(false); } else void loadDetails(id); };

  const filteredReports = useMemo(() => {
    const query = search.trim().toLowerCase();
    return reports.filter(report => (!query || [String(report.report_number), report.title, report.description, report.location_label, report.citizen_name, report.category_name].some(v => v.toLowerCase().includes(query))) && (statusFilter === 'all' || report.status === statusFilter));
  }, [reports, search, statusFilter]);
  const statuses = [...new Set(reports.map(r => r.status))].sort();
  const selectedReport = reports.find(r => r.id === selectedReportId) ?? null;

  const createAndAssignTask = async (event: React.FormEvent) => {
    event.preventDefault(); if (!selectedReport || !staffId) return;
    setAssigning(true); setDetailsError(''); setActionMessage('');
    try {
      const { data, error } = await db().rpc('admin_create_task_from_report', {
        p_report_id: selectedReport.id, p_staff_id: staffId, p_priority: priority,
        p_due_at: dueAt ? new Date(dueAt).toISOString() : null, p_admin_notes: adminNotes.trim() || null,
      });
      if (error) throw error;
      const result = Array.isArray(data) ? data[0] : data;
      setActionMessage(`Maintenance task #${result.task_number} created and assigned successfully.`);
      setAssignOpen(false); setStaffId(''); setDueAt(''); setAdminNotes('');
      await Promise.all([refreshReports(), loadDetails(selectedReport.id)]);
    } catch (cause) { setDetailsError(cause instanceof Error ? cause.message : 'Unable to create and assign the maintenance task.'); }
    finally { setAssigning(false); }
  };

  return <PlaceholderPage title="Reports" description="Review citizen reports, inspect evidence and assign maintenance work to staff.">
    <Card padding="lg">
      <div className="flex flex-wrap items-start justify-between gap-3"><CardHeader title="Infrastructure reports" subtitle={`${reports.length} report${reports.length === 1 ? '' : 's'} retrieved from the database.`}/><Button variant="outline" onClick={() => void refreshReports()} disabled={loading} leftIcon={<RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}/>}>Refresh reports</Button></div>
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_220px]"><Input label="Search reports" value={search} onChange={e => setSearch(e.target.value)} placeholder="Report number, title, citizen, category or location"/><label className="block text-sm font-medium text-[var(--color-text)]">Status<select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className={fieldClass}><option value="all">All statuses</option>{statuses.map(s => <option key={s} value={s}>{readableStatus(s)}</option>)}</select></label></div>
      {error && <div role="alert" className="mb-4 rounded-xl border border-red-500/30 bg-red-500/5 p-4 text-sm text-red-500">{error}</div>}
      {loading ? <p className="py-10 text-center text-sm text-[var(--color-text-muted)]">Loading reports…</p> : filteredReports.length === 0 ? <div className="rounded-xl border border-[var(--color-border)] px-4 py-12 text-center text-sm text-[var(--color-text-muted)]"><FileText className="mx-auto mb-3 h-6 w-6"/>{reports.length ? 'No reports match your search or filter.' : 'No reports are currently available.'}</div> : <div className="space-y-3">{filteredReports.map(report => <div key={report.id} className={`overflow-hidden rounded-xl border ${selectedReportId === report.id ? 'border-[var(--color-action)]' : 'border-[var(--color-border)]'}`}>
        <button type="button" onClick={() => toggleReport(report.id)} aria-expanded={selectedReportId === report.id} className="w-full p-4 text-left hover:bg-[var(--color-surface-alt)]"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><p className="font-semibold text-[var(--color-text)]">#{report.report_number} · {report.title}</p><p className="mt-1 text-xs text-[var(--color-text-muted)]">{report.category_name} · {report.citizen_name}</p></div><div className="flex items-center gap-2"><StatusBadge tone={statusTone(report.status)} label={readableStatus(report.status)}/>{selectedReportId === report.id ? <ChevronUp className="h-4 w-4"/> : <ChevronDown className="h-4 w-4"/>}</div></div><p className="mt-2 line-clamp-2 text-sm text-[var(--color-text-muted)]">{report.description}</p><div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[var(--color-text-muted)]"><span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5"/>{report.location_label}</span><span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5"/>{formatDate(report.created_at)}</span></div><p className="mt-2 text-xs text-[var(--color-action)]">{selectedReportId === report.id ? 'Hide full details' : 'Click to inspect report and assignment options'}</p></button>
        {selectedReportId === report.id && <div className="border-t border-[var(--color-border)] bg-[var(--color-surface-alt)] p-4 space-y-5">
          {detailsLoading ? <p className="text-sm">Loading report details…</p> : detailsError ? <p role="alert" className="text-sm text-red-600">{detailsError}</p> : details && <>
            <section><h3 className="mb-2 font-semibold">Full report details</h3><div className="grid gap-3 sm:grid-cols-2 text-sm"><p><span className="text-[var(--color-text-muted)]">Report UUID</span><br/><span className="font-mono text-xs break-all">{report.id}</span></p><p><span className="text-[var(--color-text-muted)]">Visibility</span><br/>{report.visibility}</p><p><span className="text-[var(--color-text-muted)]">Last updated</span><br/>{formatDate(report.updated_at)}</p><p><span className="text-[var(--color-text-muted)]">Coordinates</span><br/>{report.latitude != null && report.longitude != null ? `${report.latitude}, ${report.longitude}` : 'Not provided'}</p></div></section>
            {details.media.length > 0 && <section><h3 className="mb-2 font-semibold flex items-center gap-2"><ImageIcon className="h-4 w-4"/>Citizen attachments</h3><div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{details.media.map(file => file.url ? <a key={file.id} href={file.url} target="_blank" rel="noreferrer"><img src={file.url} alt={file.caption || 'Citizen report attachment'} className="h-36 w-full rounded-lg object-cover"/><span className="text-xs text-[var(--color-text-muted)]">{file.caption || 'Open image'}</span></a> : <p key={file.id} className="text-xs text-[var(--color-text-muted)]">Attachment could not be opened.</p>)}</div></section>}
            <section><h3 className="mb-2 font-semibold">Status history</h3>{details.history.length ? <div className="space-y-3">{details.history.map(h => <div key={h.id} className="border-l-2 border-[var(--color-action)] pl-3"><p className="text-sm font-medium">{h.old_status ? readableStatus(h.old_status) + ' → ' : ''}{readableStatus(h.new_status)}</p>{h.note && <p className="text-sm text-[var(--color-text-muted)]">{h.note}</p>}<p className="text-xs text-[var(--color-text-muted)]">{formatDate(h.created_at)}</p></div>)}</div> : <p className="text-sm text-[var(--color-text-muted)]">No status history recorded yet.</p>}</section>
            <section><h3 className="mb-2 font-semibold">Citizen comments</h3>{details.comments.length ? <div className="space-y-2">{details.comments.map(c => <div key={c.id} className="rounded-lg border border-[var(--color-border)] p-3"><p className="text-sm">{c.body}</p>{c.is_internal && <span className="text-xs text-amber-600">Internal note</span>}<p className="mt-1 text-xs text-[var(--color-text-muted)]">{formatDate(c.created_at)}</p></div>)}</div> : <p className="text-sm text-[var(--color-text-muted)]">No comments yet.</p>}</section>
            <section><div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold flex items-center gap-2"><ClipboardList className="h-4 w-4"/>Linked maintenance tasks</h3>{!details.tasks.length && <Button size="sm" onClick={() => { setAssignOpen(v => !v); setDetailsError(''); }}>{assignOpen ? 'Cancel assignment' : 'Create task & assign staff'}</Button>}</div>
              {details.tasks.length ? <div className="space-y-2">{details.tasks.map(task => <div key={task.id} className="rounded-lg border border-[var(--color-border)] p-3 text-sm"><p className="font-semibold">Task #{task.task_number} · {task.title}</p><p className="mt-1 text-[var(--color-text-muted)]">{readableStatus(task.status)} · {readableStatus(task.priority)}</p><p className="font-mono text-xs text-[var(--color-text-muted)]">{task.id}</p></div>)}</div> : <p className="text-sm text-[var(--color-text-muted)]">No maintenance task has been created for this report.</p>}
              {assignOpen && !details.tasks.length && <form onSubmit={createAndAssignTask} className="mt-3 grid gap-3 rounded-xl border border-[var(--color-border)] p-4 sm:grid-cols-2"><label className="text-sm">Assign to active maintenance staff<select required value={staffId} onChange={e => setStaffId(e.target.value)} className={fieldClass}><option value="">Choose staff member</option>{staff.map(person => <option key={person.id} value={person.id}>{person.full_name}</option>)}</select></label><label className="text-sm">Priority<select value={priority} onChange={e => setPriority(e.target.value)} className={fieldClass}>{['low','medium','high','critical'].map(v => <option key={v} value={v}>{readableStatus(v)}</option>)}</select></label><label className="text-sm">Due date (optional)<input type="datetime-local" value={dueAt} onChange={e => setDueAt(e.target.value)} className={fieldClass}/></label><label className="text-sm sm:col-span-2">Instructions for maintenance staff<textarea value={adminNotes} onChange={e => setAdminNotes(e.target.value)} rows={3} className={`${fieldClass} h-auto py-2`} placeholder="Describe the work required…"/></label>{staffError && <p className="sm:col-span-2 text-sm text-red-600">{staffError}</p>}{!staff.length && !staffError && <p className="sm:col-span-2 text-sm text-amber-600">No active maintenance staff accounts are available to assign.</p>}<div className="sm:col-span-2"><Button type="submit" disabled={assigning || !staffId || !staff.length}>{assigning ? 'Creating and assigning…' : 'Create maintenance task and assign'}</Button></div></form>}
            </section>
          </>}
          {actionMessage && <p role="status" className="rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-700">{actionMessage}</p>}
        </div>}
      </div>)}</div>}
    </Card>
  </PlaceholderPage>;
}
