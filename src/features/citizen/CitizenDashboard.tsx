import { useCallback, useEffect, useState } from 'react';
import { Card, CardHeader, Button } from '@/components/ui';
import { EmptyState } from '@/components/shared/EmptyState';
import { FileText, CheckCircle2, Clock, Bell, Plus, MapPin, ArrowRight, TrendingUp, MessageSquarePlus, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ReportIssueModal } from './ReportIssueModal';
import { loadCitizenDashboard } from '@/lib/api/citizen';
type DashboardReport = { id: string; status: string; report_number: number; title: string; created_at: string; location_label: string };

export function CitizenDashboard() {
  const reduce = useReducedMotion();
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [data, setData] = useState<{ total: number; inProgress: number; resolved: number; unread: number; recent: DashboardReport[] } | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const refresh = useCallback(async () => { setLoading(true); setError(''); try { setData(await loadCitizenDashboard()); } catch (e) { setError(e instanceof Error ? e.message : 'Could not load dashboard data.'); } finally { setLoading(false); } }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  const anim = (d = 0) => reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.38, delay: d, ease: [0.22, 1, 0, 1] as const } };
  const stats = [
    { label: 'My reports', value: data?.total ?? 0, icon: <FileText className="h-5 w-5"/> },
    { label: 'In progress', value: data?.inProgress ?? 0, icon: <Clock className="h-5 w-5"/> },
    { label: 'Resolved', value: data?.resolved ?? 0, icon: <CheckCircle2 className="h-5 w-5"/> },
    { label: 'Unread notifications', value: data?.unread ?? 0, icon: <Bell className="h-5 w-5"/> },
  ];
  return <div className="space-y-6">
    <motion.div {...anim(0)} className="flex items-start justify-between gap-4 flex-wrap"><div><p className="section-kicker mb-3">Citizen dashboard</p><h1 className="page-title">Welcome back</h1><p className="mt-2 max-w-[700px] text-[15px] leading-relaxed text-[var(--color-text-muted)]">Manage your infrastructure reports, follow their progress and stay informed about your community.</p></div><div className="flex gap-2"><Button variant="outline" onClick={() => void refresh()} leftIcon={<RefreshCw className="h-4 w-4"/>}>Refresh</Button><Button leftIcon={<Plus className="h-4 w-4"/>} onClick={() => setIsReportOpen(true)}>Report an Issue</Button></div></motion.div>
    {error && <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map((s, i) => <motion.div key={s.label} {...anim(0.04 * (i + 1))}><Card padding="lg"><div className="flex items-center justify-between"><span className="text-sm text-[var(--color-text-muted)]">{s.label}</span><span className="text-[var(--color-action)]">{s.icon}</span></div><p className="mt-3 text-3xl font-bold text-[var(--color-text)]">{loading ? '—' : s.value}</p></Card></motion.div>)}</div>
    <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]"><Card padding="lg"><CardHeader title="Recent reports" subtitle="Your latest submissions and their current status."/><div className="divide-y divide-[var(--color-border)]">{loading ? <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">Loading your reports…</p> : !data?.recent.length ? <EmptyState title="No reports yet" description="Submit an infrastructure issue to start tracking its progress."/> : data.recent.map((r) => <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><p className="font-semibold text-[var(--color-text)]">#{r.report_number} · {r.title}</p><p className="mt-1 text-xs text-[var(--color-text-muted)]">{new Date(r.created_at).toLocaleString()} · {r.location_label}</p></div><span className="rounded-full bg-[var(--color-surface-alt)] px-3 py-1 text-xs capitalize text-[var(--color-text)]">{r.status.replaceAll('_',' ')}</span></div>)}</div><Link to="/citizen/reports" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-action)]">View all reports <ArrowRight className="h-4 w-4"/></Link></Card>
    <Card padding="lg"><CardHeader title="Quick actions" subtitle="Common citizen services."/><div className="space-y-3"><button type="button" onClick={() => setIsReportOpen(true)} className="flex w-full items-center gap-3 rounded-xl border border-[var(--color-border)] p-4 text-left text-sm font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-alt)]"><Plus className="h-4 w-4"/>Report an Issue<ArrowRight className="ml-auto h-4 w-4"/></button><Link to="/citizen/reports" className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] p-4 text-sm font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-alt)]"><TrendingUp className="h-4 w-4"/>Track Reports<ArrowRight className="ml-auto h-4 w-4"/></Link><Link to="/citizen/map" className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] p-4 text-sm font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-alt)]"><MapPin className="h-4 w-4"/>Community Map<ArrowRight className="ml-auto h-4 w-4"/></Link><Link to="/citizen/feedback" className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] p-4 text-sm font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-alt)]"><MessageSquarePlus className="h-4 w-4"/>Give Feedback<ArrowRight className="ml-auto h-4 w-4"/></Link></div></Card></div>
    {isReportOpen && <ReportIssueModal onClose={() => setIsReportOpen(false)} onSubmitted={() => void refresh()}/>}
  </div>;
}
