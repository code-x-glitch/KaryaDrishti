import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, Bell, CalendarDays, CheckCircle2, ClipboardList, Clock, RefreshCw, Wrench } from 'lucide-react';
import { Card, CardHeader } from '@/components/ui';
import { EmptyState } from '@/components/shared/EmptyState';
import { getStaffDashboardData } from '@/lib/api/staff';

type DashboardData = Awaited<ReturnType<typeof getStaffDashboardData>>;
export function StaffDashboard() {
  const reduce = useReducedMotion();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const refresh = useCallback(async () => {
    setLoading(true); setError('');
    try { setData(await getStaffDashboardData()); }
    catch (e) { setData(null); setError(e instanceof Error ? e.message : 'Unable to load your dashboard.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  const anim = (delay = 0) => reduce ? {} : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: .3, delay } };
  const stats = [
    { label: 'Active assignments', value: data?.active, icon: <ClipboardList className="h-5 w-5" />, tone: 'text-[var(--color-teal)] bg-[rgba(8,126,139,.1)]' },
    { label: 'Pending offers', value: data?.awaiting, icon: <Clock className="h-5 w-5" />, tone: 'text-[#C7851C] bg-[rgba(230,162,60,.12)]' },
    { label: 'Completed assignments', value: data?.completed, icon: <CheckCircle2 className="h-5 w-5" />, tone: 'text-[#16845B] bg-[rgba(22,132,91,.1)]' },
    { label: 'Overdue tasks', value: data?.overdue, icon: <AlertTriangle className="h-5 w-5" />, tone: 'text-[#C44545] bg-[rgba(196,69,69,.1)]' },
  ];
  return <div className="space-y-6">
    <motion.div {...anim()} className="flex flex-wrap items-end justify-between gap-3"><div><p className="section-kicker mb-3">Maintenance staff dashboard</p><h1 className="page-title">Work overview</h1><p className="mt-2 max-w-[700px] text-[15px] text-[var(--color-text-muted)]">Your live assignments, offers, deadlines and work progress.</p></div><button onClick={() => void refresh()} disabled={loading} className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-action)]"><RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />Refresh</button></motion.div>
    {error && <p role="alert" className="rounded-lg bg-red-500/10 p-3 text-sm text-red-600">{error}</p>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map((s,i)=><motion.div key={s.label} {...anim(.04*i)}><Card padding="md"><div className="flex items-start justify-between gap-3"><div><p className="text-[13px] text-[var(--color-text-muted)]">{s.label}</p><p className="mt-3 text-3xl font-bold text-[var(--color-text)]">{loading ? '—' : s.value ?? '—'}</p></div><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.tone}`}>{s.icon}</span></div></Card></motion.div>)}</div>
    <div className="grid gap-6 xl:grid-cols-3"><Card padding="lg" className="xl:col-span-2"><CardHeader title="Upcoming assigned work" subtitle="Tasks with scheduled or due dates, ordered by date." action={<Link to="/staff/tasks" className="text-sm text-[var(--color-action)]">View all</Link>} />{loading ? <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">Loading live tasks…</p> : !data?.upcoming.length ? <EmptyState compact title="No upcoming deadlines" description="Tasks with scheduled or due dates will appear here." /> : <div className="space-y-3">{data.upcoming.map((t:any)=><div key={t.id} className="rounded-xl border border-[var(--color-border)] p-4"><p className="font-semibold text-[var(--color-text)]">#{t.task_number} · {t.title}</p><p className="mt-1 text-sm text-[var(--color-text-muted)]">Due {new Date(t.due_at).toLocaleString('en-IN')} · {t.priority} priority</p></div>)}</div>}</Card>
      <div className="space-y-6"><Card padding="lg"><CardHeader icon={<CalendarDays className="h-5 w-5" />} title="My schedule" subtitle="Assigned task dates." /><Link to="/staff/calendar" className="text-sm font-medium text-[var(--color-action)]">Open calendar</Link></Card><Card padding="lg"><CardHeader icon={<Bell className="h-5 w-5" />} title="Notifications" subtitle="Updates about your work." /><p className="text-sm text-[var(--color-text-muted)]">{loading ? '—' : `${data?.unread ?? 0} unread notifications`}</p><Link to="/staff/notifications" className="mt-2 inline-block text-sm font-medium text-[var(--color-action)]">View notifications</Link></Card><Card padding="lg"><CardHeader icon={<Wrench className="h-5 w-5" />} title="Responsibilities" subtitle="Assigned assets and work instructions." /><Link to="/staff/responsibilities" className="text-sm font-medium text-[var(--color-action)]">View responsibilities</Link></Card></div></div>
  </div>;
}
