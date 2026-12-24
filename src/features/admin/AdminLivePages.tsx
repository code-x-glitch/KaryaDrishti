import { useCallback, useEffect, useMemo, useState, type ReactNode, type FormEvent } from 'react';
import { requireSupabase } from '@/lib/supabase';
import { Card, Button } from '@/components/ui';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, BarChart, Bar, Legend,
} from 'recharts';

const db = () => requireSupabase();
type Row = Record<string, any>;
const page = 'space-y-6';
const input = 'w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-text)]';
const muted = 'text-sm text-[var(--color-text-muted)]';
const title = 'page-title';
const statusLabel = (s: string) => s.replaceAll('_', ' ').replace(/^./, c => c.toUpperCase());
const dateLabel = (v?: string | null) => v ? new Date(v).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—';

function ErrorLine({ value }: { value: string }) {
  return value ? <p role="alert" className="rounded-xl bg-red-500/10 p-3 text-sm text-red-600">{value}</p> : null;
}

function useLoad<T>(loader: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await loader());
    } catch (e) {
      setError(e instanceof Error ? e.message : String((e as Row)?.message ?? e));
    } finally {
      setLoading(false);
    }
  }, deps);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, loading, error, reload, setData };
}

function Table({ columns, rows, empty = 'No records found.' }: {
  columns: string[];
  rows: ReactNode[][];
  empty?: string;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="bg-[var(--color-bg)] text-[var(--color-text-muted)]">
          <tr>
            {columns.map(c => <th key={c} className="px-4 py-3 font-medium">{c}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-border)]">
          {rows.length ? rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j} className="px-4 py-3 text-[var(--color-text)]">{c}</td>
              ))}
            </tr>
          )) : (
            <tr>
              <td colSpan={columns.length} className="px-4 py-10 text-center text-[var(--color-text-muted)]">
                {empty}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function Heading({ kicker, heading, description, action }: {
  kicker: string;
  heading: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="section-kicker mb-2">{kicker}</p>
        <h1 className={title}>{heading}</h1>
        <p className={`mt-2 ${muted}`}>{description}</p>
      </div>
      {action}
    </div>
  );
}

// Maintenance tasks are stored in maintenance_tasks; assignments are separate rows keyed by UUID.
export interface WorkOrder {
  id: string;
  title: string;
  asset: string;
  category: string;
  description: string;
  staff: string;
  priority: string;
  status: string;
  scheduledDate: string;
  dueDate: string;
  createdAt: string;
  raw?: Row;
}

export const initialOrders: WorkOrder[] = [];

const mapTask = (r: Row): WorkOrder => ({
  id: r.id,
  title: r.title ?? '',
  asset: r.assets?.name ?? r.asset_id ?? '—',
  category: r.infrastructure_categories?.name ?? '—',
  description: r.description ?? '',
  staff: (r.task_assignments ?? [])
    .map((a: Row) => a.profiles?.full_name)
    .filter(Boolean)
    .join(', ') || 'Unassigned',
  priority: statusLabel(r.priority ?? 'medium'),
  status: ({
    draft: 'Pending',
    open: 'Pending',
    offered: 'Pending',
    assigned: 'Assigned',
    in_progress: 'In Progress',
    awaiting_verification: 'In Progress',
    rework_required: 'In Progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
  } as Row)[r.status] ?? statusLabel(r.status),
  scheduledDate: r.scheduled_at?.slice(0, 10) ?? '',
  dueDate: r.due_at?.slice(0, 10) ?? '',
  createdAt: r.created_at ?? '',
  raw: r,
});

async function fetchTasks(): Promise<WorkOrder[]> {
  const { data, error } = await db()
    .from('maintenance_tasks')
    .select('*,assets(name,asset_code),infrastructure_categories(name),task_assignments(staff_id,status,profiles:profiles!task_assignments_staff_id_fkey(full_name))')
    .is('archived_at', null)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []).map(mapTask);
}

export function AdminMaintenancePage() {
  const { data: orders, loading, error, reload } = useLoad(fetchTasks, []);
  const [assets, setAssets] = useState<Row[]>([]);
  const [categories, setCategories] = useState<Row[]>([]);
  const [staff, setStaff] = useState<Row[]>([]);
  const [editing, setEditing] = useState<Row | null>(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    asset_id: '',
    category_id: '',
    priority: 'medium',
    status: 'open',
    scheduled_at: '',
    due_at: '',
    staff_id: '',
  });
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    void Promise.all([
      db().from('assets').select('id,name').is('deleted_at', null).order('name'),
      db().from('infrastructure_categories').select('id,name').eq('is_active', true).order('display_order'),
      db().from('profiles').select('id,full_name').eq('role', 'staff').eq('account_status', 'active').order('full_name'),
    ]).then(([a, c, s]) => {
      if (a.error || c.error || s.error) throw a.error ?? c.error ?? s.error;
      setAssets(a.data ?? []);
      setCategories(c.data ?? []);
      setStaff(s.data ?? []);
    }).catch(e => setActionError(e.message));
  }, []);

  const reset = () => {
    setEditing(null);
    setForm({
      title: '',
      description: '',
      asset_id: '',
      category_id: '',
      priority: 'medium',
      status: 'open',
      scheduled_at: '',
      due_at: '',
      staff_id: '',
    });
    setActionError('');
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setActionError('');

    try {
      const { data: user } = await db().auth.getUser();

      const payload = {
        title: form.title.trim(),
        description: form.description || null,
        asset_id: form.asset_id || null,
        category_id: form.category_id || null,
        priority: form.priority,
        status: form.status,
        scheduled_at: form.scheduled_at ? new Date(form.scheduled_at).toISOString() : null,
        due_at: form.due_at ? new Date(form.due_at).toISOString() : null,
        ...(!editing ? { created_by: user.user?.id } : {}),
      };

      let taskId = editing?.id;

      if (taskId) {
        const { error } = await db().from('maintenance_tasks').update(payload).eq('id', taskId);
        if (error) throw error;
      } else {
        const { data, error } = await db().from('maintenance_tasks').insert(payload).select('id').single();
        if (error) throw error;
        taskId = data.id;
      }

      if (form.staff_id) {
        const { data: old, error: readError } = await db()
          .from('task_assignments')
          .select('id')
          .eq('task_id', taskId)
          .eq('status', 'active');

        if (readError) throw readError;

        if (!old?.length) {
          const { error } = await db().from('task_assignments').insert({
            task_id: taskId,
            staff_id: form.staff_id,
            assigned_by: user.user?.id,
            status: 'active',
          });
          if (error) throw error;
        }

        if (form.status === 'open' || form.status === 'draft') {
          const { error } = await db().from('maintenance_tasks').update({ status: 'assigned' }).eq('id', taskId);
          if (error) throw error;
        }
      }

      reset();
      await reload();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };

  const beginEdit = (o: WorkOrder) => {
    const raw = (orders ?? []).find(x => x.id === o.id)?.raw;
    setEditing(raw ?? { id: o.id });
    setForm({
      title: o.title,
      description: o.description,
      asset_id: raw?.asset_id ?? '',
      category_id: raw?.category_id ?? '',
      priority: o.priority.toLowerCase(),
      status: raw?.status ?? 'open',
      scheduled_at: raw?.scheduled_at?.slice(0, 16) ?? '',
      due_at: raw?.due_at?.slice(0, 16) ?? '',
      staff_id: raw?.task_assignments?.find((a: Row) => a.status === 'active')?.staff_id ?? '',
    });
  };

  const [search, setSearch] = useState('');
  const filtered = (orders ?? []).filter(o =>
    `${o.title} ${o.id} ${o.asset} ${o.staff}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={page}>
      <Heading
        kicker="Administration / Operations"
        heading="Maintenance & Assignments"
        description="Create and manage maintenance tasks, schedules and staff assignments."
        action={<Button onClick={reset}>+ New task</Button>}
      />
      <ErrorLine value={error || actionError} />
      <Card padding="lg">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold">Work orders <span className={muted}>({orders?.length ?? 0})</span></h2>
          <input
            className={`${input} max-w-sm`}
            placeholder="Search tasks…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        {loading ? <p className={muted}>Loading maintenance tasks…</p> : (
          <Table
            columns={['Task', 'Asset', 'Assigned staff', 'Priority', 'Status', 'Due', 'Actions']}
            rows={filtered.map(o => [
              <><strong>{o.title}</strong><p className={muted}>{o.id}</p></>,
              o.asset,
              o.staff,
              o.priority,
              o.status,
              o.dueDate || '—',
              <button className="text-[var(--color-action)]" onClick={() => beginEdit(o)}>Edit</button>,
            ])}
          />
        )}
      </Card>

      <Card padding="lg">
        <h2 className="mb-4 font-semibold">{editing ? 'Edit task' : 'Create maintenance task'}</h2>
        <form className="grid gap-3 md:grid-cols-2" onSubmit={save}>
          <label className={muted}>
            Task title
            <input required className={input} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
          </label>
          <label className={muted}>
            Asset
            <select className={input} value={form.asset_id} onChange={e => setForm({ ...form, asset_id: e.target.value })}>
              <option value="">No linked asset</option>
              {assets.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </label>
          <label className={muted}>
            Category
            <select className={input} value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })}>
              <option value="">Select category</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className={muted}>
            Assign staff
            <select className={input} value={form.staff_id} onChange={e => setForm({ ...form, staff_id: e.target.value })}>
              <option value="">Unassigned</option>
              {staff.map(s => <option key={s.id} value={s.id}>{s.full_name}</option>)}
            </select>
          </label>
          <label className={muted}>
            Priority
            <select className={input} value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
              {['low', 'medium', 'high', 'critical'].map(x => <option key={x}>{x}</option>)}
            </select>
          </label>
          <label className={muted}>
            Status
            <select className={input} value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
              {['draft', 'open', 'offered', 'assigned', 'in_progress', 'awaiting_verification', 'rework_required', 'completed', 'cancelled'].map(x => <option key={x}>{x}</option>)}
            </select>
          </label>
          <label className={muted}>
            Scheduled at
            <input type="datetime-local" className={input} value={form.scheduled_at} onChange={e => setForm({ ...form, scheduled_at: e.target.value })} />
          </label>
          <label className={muted}>
            Due at
            <input type="datetime-local" className={input} value={form.due_at} onChange={e => setForm({ ...form, due_at: e.target.value })} />
          </label>
          <label className={`${muted} md:col-span-2`}>
            Description
            <textarea className={input} rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </label>
          <div className="flex gap-2 md:col-span-2">
            <Button type="submit" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Create task'}</Button>
            <Button type="button" variant="secondary" onClick={reset}>Clear</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export function AdminMaintenanceCalendarPage() {
  const { data: orders, loading, error, reload } = useLoad(fetchTasks, []);
  const [month, setMonth] = useState(new Date());

  const days = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const start = new Date(first);
    start.setDate(1 - ((first.getDay() + 6) % 7));

    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [month]);

  const events = orders ?? [];

  return (
    <div className={page}>
      <Heading
        kicker="Administration / Planning"
        heading="Maintenance Calendar"
        description="Live scheduled and due dates from maintenance tasks."
        action={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>Previous</Button>
            <Button variant="secondary" onClick={() => setMonth(new Date())}>Today</Button>
            <Button variant="secondary" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>Next</Button>
          </div>
        }
      />
      <ErrorLine value={error} />
      <Card padding="lg">
        <h2 className="mb-4 text-lg font-semibold">{month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</h2>
        {loading ? <p className={muted}>Loading calendar…</p> : (
          <div className="grid grid-cols-7 gap-1">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
              <div key={d} className="p-2 text-center text-xs font-semibold text-[var(--color-text-muted)]">{d}</div>
            ))}
            {days.map(d => {
              const key = d.toISOString().slice(0, 10);
              const matches = events.filter(o => o.scheduledDate === key || o.dueDate === key);
              return (
                <div key={key} className={`min-h-24 rounded-lg border border-[var(--color-border)] p-2 ${d.getMonth() !== month.getMonth() ? 'opacity-40' : ''}`}>
                  <span className="text-sm">{d.getDate()}</span>
                  {matches.slice(0, 3).map(o => (
                    <p key={o.id} className="mt-1 truncate rounded bg-[var(--color-action-soft)] px-1 py-0.5 text-xs" title={o.title}>{o.title}</p>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </Card>
      <Card padding="lg">
        <h2 className="mb-3 font-semibold">Upcoming tasks</h2>
        <Table
          columns={['Task', 'Asset', 'Scheduled', 'Due', 'Status']}
          rows={events.filter(o => o.scheduledDate || o.dueDate).map(o => [
            o.title, o.asset, o.scheduledDate || '—', o.dueDate || '—', o.status,
          ])}
        />
      </Card>
      <Button variant="secondary" onClick={() => void reload()}>Refresh calendar</Button>
    </div>
  );
}

export function AdminHistoryPage() {
  const { data, loading, error, reload } = useLoad<Row[]>(async () => {
    const names = [
      ['Reports', 'report_history', 'archived_at'],
      ['Maintenance', 'task_history', 'archived_at'],
      ['Assignments', 'assignment_history', 'archived_at'],
      ['Activity', 'activity_logs', 'created_at'],
      ['Assets', 'asset_status_history', 'created_at'],
    ] as const;

    const results: Row[][] = await Promise.all(names.map(async ([kind, table, sort]): Promise<Row[]> => {
      const { data, error } = await db().from(table).select('*').order(sort, { ascending: false }).limit(500);
      if (error) throw error;
      return ((data ?? []) as Row[]).map((r: Row): Row => ({ ...r, kind }));
    }));

    return results.flat().sort((a: Row, b: Row) =>
      String(b.archived_at ?? b.created_at ?? '').localeCompare(String(a.archived_at ?? a.created_at ?? ''))
    );
  }, []);

  const [q, setQ] = useState('');
  const rows = (data ?? []).filter((r: Row) => JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));

  return (
    <div className={page}>
      <Heading
        kicker="Administration / Records"
        heading="History"
        description="Permanent archive of completed reports, tasks, assignments and recorded activity."
        action={<Button variant="secondary" onClick={() => void reload()}>Refresh</Button>}
      />
      <ErrorLine value={error} />
      <Card padding="lg">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-semibold">Archived records ({rows.length})</h2>
          <input className={`${input} max-w-sm`} placeholder="Search history…" value={q} onChange={e => setQ(e.target.value)} />
        </div>
        {loading ? <p className={muted}>Loading archive…</p> : (
          <Table
            columns={['Type', 'Record', 'Status / Action', 'Date', 'Reference']}
            rows={rows.map((r: Row) => [
              r.kind,
              r.title ?? r.task_number ?? r.report_number ?? r.action ?? r.id,
              statusLabel(r.final_status ?? r.new_status ?? r.action ?? 'recorded'),
              dateLabel(r.archived_at ?? r.created_at),
              r.task_id ?? r.report_id ?? r.entity_id ?? r.asset_id ?? '—',
            ])}
          />
        )}
      </Card>
      <p className={muted}>History is treated as a permanent archive. This page does not delete archived records.</p>
    </div>
  );
}

export function AdminNotificationsPage() {
  const { data, loading, error, reload, setData } = useLoad(async () => {
    const { data: userResult, error: userError } = await db().auth.getUser();
    if (userError) throw userError;

    const { data, error } = await db()
      .from('notifications')
      .select('*')
      .eq('user_id', userResult.user.id)
      .order('created_at', { ascending: false })
      .limit(500);

    if (error) throw error;
    return data ?? [];
  }, []);

  const [busy, setBusy] = useState(false);
  const unread = (data ?? []).filter((r: Row) => !r.is_read).length;

  const markOne = async (id: string) => {
    setBusy(true);
    try {
      const { error } = await db().rpc('mark_notification_read', { p_notification_id: id });
      if (error) throw error;

      setData((data ?? []).map((r: Row) =>
        r.id === id ? { ...r, is_read: true, read_at: new Date().toISOString() } : r
      ));
    } catch (e) {
      window.alert(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const markAll = async () => {
    setBusy(true);
    try {
      const { error } = await db().rpc('mark_all_notifications_read');
      if (error) throw error;

      setData((data ?? []).map((r: Row) => ({
        ...r,
        is_read: true,
        read_at: r.read_at ?? new Date().toISOString(),
      })));
    } catch (e) {
      window.alert(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={page}>
      <Heading
        kicker="Administration / Communication"
        heading="Notifications"
        description="Notifications visible to the signed-in administrator. Read notifications are retained for the configured 24-hour retention period."
        action={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => void reload()}>Refresh</Button>
            <Button onClick={() => void markAll()} disabled={busy || !unread}>Mark all read ({unread})</Button>
          </div>
        }
      />
      <ErrorLine value={error} />
      <Card padding="lg">
        {loading ? <p className={muted}>Loading notifications…</p> : (
          <Table
            columns={['Notification', 'Category', 'Created', 'Status', 'Action']}
            rows={(data ?? []).map((r: Row) => [
              <><strong>{r.title}</strong><p className={muted}>{r.body}</p></>,
              statusLabel(r.notification_type),
              dateLabel(r.created_at),
              r.is_read ? 'Read' : 'Unread',
              r.is_read ? '—' : (
                <button disabled={busy} className="text-[var(--color-action)]" onClick={() => void markOne(r.id)}>Mark read</button>
              ),
            ])}
          />
        )}
      </Card>
    </div>
  );
}

export function AdminFeedbackPage() {
  const { data, loading, error, reload, setData } = useLoad(async () => {
    const { data, error } = await db()
      .from('feedback')
      .select('*,profiles:user_id(full_name),feedback_responses(id,response,responder_id,created_at)')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data ?? [];
  }, []);

  const [selected, setSelected] = useState<Row | null>(null);
  const [response, setResponse] = useState('');
  const [saving, setSaving] = useState(false);

  const saveStatus = async (status: string) => {
    if (!selected) return;
    setSaving(true);

    try {
      const { data: updatedRow, error } = await db()
        .from('feedback')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', selected.id)
        .select('*,profiles:user_id(full_name),feedback_responses(id,response,responder_id,created_at)')
        .single();

      if (error) throw error;

      setData(current => (current ?? []).map((r: Row) => r.id === selected.id ? updatedRow : r));
      setSelected(updatedRow);
    } catch (e) {
      window.alert(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };

  const send = async () => {
    if (!selected || !response.trim()) return;
    setSaving(true);

    try {
      const { data: user, error: userError } = await db().auth.getUser();
      if (userError) throw userError;

      const { error } = await db().from('feedback_responses').insert({
        feedback_id: selected.id,
        responder_id: user.user.id,
        response: response.trim(),
      });

      if (error) throw error;

      const next = {
        ...selected,
        feedback_responses: [
          ...(selected.feedback_responses ?? []),
          { response: response.trim(), created_at: new Date().toISOString() },
        ],
      };

      setSelected(next);
      setData((data ?? []).map((r: Row) => r.id === selected.id ? next : r));
      setResponse('');
    } catch (e) {
      window.alert(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={page}>
      <Heading
        kicker="Community / Engagement"
        heading="Feedback & Suggestions"
        description="Review citizen feedback, update its status and record administrator responses."
        action={<Button variant="secondary" onClick={() => void reload()}>Refresh</Button>}
      />
      <ErrorLine value={error} />
      <Card padding="lg">
        <h2 className="mb-4 font-semibold">Submissions ({data?.length ?? 0})</h2>
        {loading ? <p className={muted}>Loading feedback…</p> : (
          <Table
            columns={['Subject', 'Citizen', 'Rating', 'Status', 'Submitted', 'Review']}
            rows={(data ?? []).map((r: Row) => [
              <><strong>{r.subject ?? 'Feedback'}</strong><p className={muted}>{r.message}</p></>,
              r.profiles?.full_name ?? 'Former / unavailable user',
              r.rating ?? '—',
              statusLabel(r.status ?? 'new'),
              dateLabel(r.created_at),
              <button className="text-[var(--color-action)]" onClick={() => { setSelected(r); setResponse(''); }}>Open</button>,
            ])}
          />
        )}
      </Card>

      {selected && (
        <Card padding="lg">
          <div className="flex justify-between gap-3">
            <h2 className="font-semibold">{selected.subject ?? 'Feedback details'}</h2>
            <button onClick={() => setSelected(null)}>Close</button>
          </div>
          <p className="my-3 whitespace-pre-wrap text-sm">{selected.message}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={muted}>
              Status
              <select className={input} value={selected.status ?? 'new'} onChange={e => setSelected({ ...selected, status: e.target.value })}>
                {['new', 'under_review', 'resolved', 'rejected'].map(s => <option key={s}>{s}</option>)}
              </select>
            </label>
            <div className="flex items-end">
              <Button disabled={saving} onClick={() => void saveStatus(selected.status ?? 'new')}>Save status</Button>
            </div>
          </div>
          <div className="mt-4">
            <h3 className="mb-2 font-medium">Responses</h3>
            {(selected.feedback_responses ?? []).map((r: Row, i: number) => (
              <p key={r.id ?? i} className="mb-2 rounded-lg bg-[var(--color-bg)] p-3 text-sm">{r.response}</p>
            ))}
            <textarea
              className={`${input} mt-2`}
              rows={3}
              placeholder="Write an administrator response…"
              value={response}
              onChange={e => setResponse(e.target.value)}
            />
            <Button className="mt-2" disabled={saving || !response.trim()} onClick={() => void send()}>Send response</Button>
          </div>
        </Card>
      )}
    </div>
  );
}

const chartGrid = 'var(--color-border)';
const chartText = 'var(--color-text-muted)';
const chartPalette = ['#0D9488', '#38BDF8', '#F59E0B', '#A78BFA', '#F87171', '#34D399', '#60A5FA', '#E879F9'];
const chartTooltipStyle = {
  background: 'var(--color-surface)',
  border: '1px solid var(--color-border)',
  borderRadius: 12,
  color: 'var(--color-text)',
};

function ChartCard({ title: heading, subtitle, children }: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <Card padding="lg">
      <div className="mb-4">
        <h2 className="font-semibold">{heading}</h2>
        <p className={muted}>{subtitle}</p>
      </div>
      {children}
    </Card>
  );
}

function ChartEmpty({ show }: { show: boolean }) {
  return show ? (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-center text-sm text-[var(--color-text-muted)]">
      No recorded data yet
    </div>
  ) : null;
}

function ChartFrame({ children, empty }: { children: ReactNode; empty: boolean }) {
  return (
    <div className="relative h-[250px] w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)]/30 p-2">
      {children}
      <ChartEmpty show={empty} />
    </div>
  );
}

function DistributionChart({ title: heading, subtitle, rows }: {
  title: string;
  subtitle: string;
  rows: { label: string; value: number }[];
}) {
  const hasData = rows.some(r => r.value > 0);

  return (
    <ChartCard title={heading} subtitle={subtitle}>
      <ChartFrame empty={!hasData}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={rows.filter(r => r.value > 0)}
              dataKey="value"
              nameKey="label"
              cx="50%"
              cy="48%"
              innerRadius={58}
              outerRadius={88}
              paddingAngle={2}
            >
              {rows.filter(r => r.value > 0).map((r, i) => (
                <Cell key={r.label} fill={chartPalette[i % chartPalette.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={chartTooltipStyle} />
            <Legend wrapperStyle={{ fontSize: 12, color: chartText }} />
          </PieChart>
        </ResponsiveContainer>
      </ChartFrame>
    </ChartCard>
  );
}

function BarGraph({ title: heading, subtitle, rows, grouped = false, firstKey = 'value', secondKey = 'second' }: {
  title: string;
  subtitle: string;
  rows: Row[];
  grouped?: boolean;
  firstKey?: string;
  secondKey?: string;
}) {
  const hasData = rows.some(r =>
    Number(r[firstKey] ?? 0) > 0 || (grouped && Number(r[secondKey] ?? 0) > 0)
  );

  return (
    <ChartCard title={heading} subtitle={subtitle}>
      <ChartFrame empty={!hasData}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
            <CartesianGrid stroke={chartGrid} strokeDasharray="3 3" />
            <XAxis dataKey="label" tick={{ fill: chartText, fontSize: 11 }} axisLine={{ stroke: chartGrid }} tickLine={{ stroke: chartGrid }} />
            <YAxis allowDecimals={false} tick={{ fill: chartText, fontSize: 11 }} axisLine={{ stroke: chartGrid }} tickLine={{ stroke: chartGrid }} />
            <Tooltip contentStyle={chartTooltipStyle} />
            {grouped && <Legend wrapperStyle={{ fontSize: 12, color: chartText }} />}
            <Bar dataKey={firstKey} name={grouped ? 'Assigned' : 'Reports'} fill="#0D9488" radius={[4, 4, 0, 0]} />
            {grouped && <Bar dataKey={secondKey} name="Completed" fill="#38BDF8" radius={[4, 4, 0, 0]} />}
          </BarChart>
        </ResponsiveContainer>
      </ChartFrame>
    </ChartCard>
  );
}

export function AdminAnalyticsPage() {
  const { data, loading, error, reload } = useLoad(async () => {
    const [reports, assets, tasks, profiles, feedback] = await Promise.all([
      db().from('reports').select('id,status,created_at,resolved_at,category_id,location_label,infrastructure_categories(name)'),
      db().from('assets').select('id,status,created_at,area').is('deleted_at', null),
      db().from('maintenance_tasks').select('id,status,created_at,due_at,completed_at,task_assignments(staff_id,status,profiles:profiles!task_assignments_staff_id_fkey(full_name))').is('archived_at', null),
      db().from('profiles').select('id,role,account_status,created_at'),
      db().from('feedback').select('id,created_at,rating,status'),
    ]);

    for (const result of [reports, assets, tasks, profiles, feedback]) {
      if (result.error) throw result.error;
    }

    return {
      reports: reports.data ?? [],
      assets: assets.data ?? [],
      tasks: tasks.data ?? [],
      profiles: profiles.data ?? [],
      feedback: feedback.data ?? [],
    };
  }, []);

  const d = data ?? { reports: [], assets: [], tasks: [], profiles: [], feedback: [] };

  const resolvedReports = d.reports.filter((r: Row) => ['resolved', 'closed'].includes(r.status));
  const pendingReports = d.reports.filter((r: Row) => !['resolved', 'closed', 'rejected'].includes(r.status));
  const resolutionRate = d.reports.length ? resolvedReports.length / d.reports.length * 100 : 0;

  const stats = [
    { label: 'Total reports', value: d.reports.length },
    { label: 'Resolved reports', value: resolvedReports.length },
    { label: 'Pending reports', value: pendingReports.length },
    { label: 'Resolution rate', value: `${resolutionRate.toFixed(1)}%` },
  ];

  const monthKeys = Array.from({ length: 6 }, (_, i) => {
    const now = new Date();
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    return {
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
      label: date.toLocaleDateString('en-IN', { month: 'short' }),
    };
  });

  const trend = monthKeys.map(m => ({
    label: m.label,
    submitted: d.reports.filter((r: Row) => String(r.created_at ?? '').slice(0, 7) === m.key).length,
    resolved: d.reports.filter((r: Row) => String(r.resolved_at ?? '').slice(0, 7) === m.key).length,
  }));

  const hasTrend = d.reports.some((r: Row) =>
    monthKeys.some(m => String(r.created_at ?? '').slice(0, 7) === m.key) ||
    monthKeys.some(m => String(r.resolved_at ?? '').slice(0, 7) === m.key)
  );

  const countBy = (rows: Row[], key: (r: Row) => string) => {
    const counts: Row = {};
    rows.forEach(r => {
      const label = key(r) || 'Unknown';
      counts[label] = (counts[label] ?? 0) + 1;
    });
    return Object.entries(counts)
      .map(([label, value]) => ({ label, value: Number(value) }))
      .sort((a, b) => b.value - a.value);
  };

  const reportStatuses = countBy(d.reports, (r: Row) => r.status ?? 'Unknown')
    .map(r => ({ ...r, label: statusLabel(r.label) }));

  const categories = countBy(d.reports, (r: Row) =>
    r.infrastructure_categories?.name ?? 'Uncategorised'
  ).slice(0, 8);

  const areaRows = countBy(d.reports, (r: Row) =>
    String(r.location_label ?? '').trim()
  ).slice(0, 8);

  const feedbackRatings = [1, 2, 3, 4, 5].map(rating => ({
    label: `${rating} star${rating === 1 ? '' : 's'}`,
    value: d.feedback.filter((f: Row) => Number(f.rating) === rating).length,
  }));

  const staffMap: Row = {};

  d.tasks.forEach((task: Row) => {
    (task.task_assignments ?? [])
      .filter((a: Row) => a.status === 'active' || a.status === 'completed')
      .forEach((assignment: Row) => {
        const name = assignment.profiles?.full_name;
        if (!name) return;

        staffMap[name] ??= { label: name, assigned: 0, completed: 0 };
        staffMap[name].assigned += 1;

        if (task.status === 'completed') {
          staffMap[name].completed += 1;
        }
      });
  });

  const staffRows = Object.values(staffMap)
    .sort((a: Row, b: Row) => b.assigned - a.assigned)
    .slice(0, 8);

  const resolutionMonths = monthKeys.map(m => {
    const items = resolvedReports.filter((r: Row) =>
      String(r.resolved_at ?? '').slice(0, 7) === m.key && r.created_at && r.resolved_at
    );

    const days = items.map((r: Row) =>
      (new Date(r.resolved_at).getTime() - new Date(r.created_at).getTime()) / 86400000
    ).filter((n: number) => Number.isFinite(n) && n >= 0);

    return {
      label: m.label,
      days: days.length ? Number((days.reduce((a: number, b: number) => a + b, 0) / days.length).toFixed(1)) : 0,
    };
  });

  const hasResolution = resolutionMonths.some(r => r.days > 0);

  const userMonths = monthKeys.map(m => ({
    label: m.label,
    citizens: d.profiles.filter((p: Row) =>
      p.role === 'citizen' && String(p.created_at ?? '').slice(0, 7) === m.key
    ).length,
    staff: d.profiles.filter((p: Row) =>
      p.role === 'staff' && String(p.created_at ?? '').slice(0, 7) === m.key
    ).length,
  }));

  const hasUserGrowth = d.profiles.some((p: Row) =>
    monthKeys.some(m => String(p.created_at ?? '').slice(0, 7) === m.key)
  );

  const overdueCount = d.tasks.filter((t: Row) =>
    t.due_at && new Date(t.due_at) < new Date() && !['completed', 'cancelled'].includes(t.status)
  ).length;

  const areaCount = new Set(
    d.reports.map((r: Row) => String(r.location_label ?? '').trim()).filter(Boolean)
  ).size;

  const rated = d.feedback.filter((f: Row) => f.rating != null);
  const averageRating = rated.length
    ? rated.reduce((sum: number, f: Row) => sum + Number(f.rating), 0) / rated.length
    : 0;

  return (
    <div className={page}>
      <Heading
        kicker="Administration / Insights"
        heading="Analytics & Reports"
        description="Live operational analytics calculated only from records stored in Supabase."
        action={<Button variant="secondary" onClick={() => void reload()}>Refresh analytics</Button>}
      />

      <ErrorLine value={error} />

      {loading ? (
        <p className={muted}>Loading live analytics…</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(s => (
            <Card key={s.label} padding="lg">
              <p className={muted}>{s.label}</p>
              <p className="mt-3 text-3xl font-semibold">{s.value}</p>
            </Card>
          ))}
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-2">
        <ChartCard title="Report activity" subtitle="Reports submitted and resolved by month, using recorded timestamps.">
          <ChartFrame empty={!hasTrend}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                <CartesianGrid stroke={chartGrid} strokeDasharray="3 3" />
                <XAxis dataKey="label" tick={{ fill: chartText, fontSize: 11 }} axisLine={{ stroke: chartGrid }} />
                <YAxis allowDecimals={false} tick={{ fill: chartText, fontSize: 11 }} axisLine={{ stroke: chartGrid }} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 12, color: chartText }} />
                <Line type="monotone" dataKey="submitted" name="Submitted" stroke="#0D9488" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                <Line type="monotone" dataKey="resolved" name="Resolved" stroke="#38BDF8" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartFrame>
        </ChartCard>

        <DistributionChart title="Report status" subtitle="Distribution of reports by their current workflow status." rows={reportStatuses} />

        <BarGraph title="Issue category analysis" subtitle="Recorded reports grouped by infrastructure category." rows={categories} />

        <BarGraph
          title="Maintenance staff performance"
          subtitle="Assigned and completed tasks for staff with recorded assignments."
          rows={staffRows.map((r: Row) => ({ label: r.label, assigned: r.assigned, second: r.completed }))}
          grouped
          firstKey="assigned"
          secondKey="second"
        />

        <ChartCard title="User growth" subtitle="Citizen and maintenance staff registrations by month, based on profile creation dates.">
          <ChartFrame empty={!hasUserGrowth}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={userMonths} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                <CartesianGrid stroke={chartGrid} strokeDasharray="3 3" />
                <XAxis dataKey="label" tick={{ fill: chartText, fontSize: 11 }} axisLine={{ stroke: chartGrid }} />
                <YAxis allowDecimals={false} tick={{ fill: chartText, fontSize: 11 }} axisLine={{ stroke: chartGrid }} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 12, color: chartText }} />
                <Line type="monotone" dataKey="citizens" name="Citizens" stroke="#0D9488" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="staff" name="Staff" stroke="#F59E0B" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartFrame>
        </ChartCard>

        <ChartCard title="Resolution time trend" subtitle="Average days from report submission to recorded resolution, grouped by resolution month.">
          <ChartFrame empty={!hasResolution}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={resolutionMonths} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                <CartesianGrid stroke={chartGrid} strokeDasharray="3 3" />
                <XAxis dataKey="label" tick={{ fill: chartText, fontSize: 11 }} axisLine={{ stroke: chartGrid }} />
                <YAxis allowDecimals tick={{ fill: chartText, fontSize: 11 }} axisLine={{ stroke: chartGrid }} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Line type="monotone" dataKey="days" name="Average days" stroke="#38BDF8" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartFrame>
        </ChartCard>

        <BarGraph title="Area-wise issue distribution" subtitle="Report counts grouped by the submitted location label." rows={areaRows} />

        <BarGraph title="Citizen satisfaction" subtitle="Actual feedback ratings submitted by citizens." rows={feedbackRatings} />
      </div>

      <Card padding="lg">
        <h2 className="font-semibold">Operational insights</h2>
        <p className={muted}>Calculated from current database records; unavailable values are shown as zero.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <p className={muted}>Overdue maintenance tasks</p>
            <p className="mt-1 text-2xl font-semibold">{overdueCount}</p>
          </div>
          <div>
            <p className={muted}>Areas with reports</p>
            <p className="mt-1 text-2xl font-semibold">{areaCount}</p>
          </div>
          <div>
            <p className={muted}>Average feedback rating</p>
            <p className="mt-1 text-2xl font-semibold">{rated.length ? `${averageRating.toFixed(1)} / 5` : '0 / 5'}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}