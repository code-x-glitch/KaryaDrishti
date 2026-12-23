import { Card, CardHeader, Button } from '@/components/ui';
import { EmptyState } from '@/components/shared/EmptyState';
import { FileText, CheckCircle2, Clock, Bell, Plus, MapPin, ArrowRight, TrendingUp, MessageSquarePlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import { ReportIssueModal } from './ReportIssueModal';
import InteractiveMap from '@/components/shared/InteractiveMap';

export function CitizenDashboard() {
  const reduce = useReducedMotion();
  const [isReportOpen, setIsReportOpen] = useState(false);
  const anim = (d = 0) => reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.38, delay: d, ease: [0.22, 1, 0.36, 1] as const } };
  const stats = [
    { label: 'My reports', value: 0, icon: <FileText className="h-5 w-5" />, tone: 'bg-[rgba(8,126,139,0.1)] text-[var(--color-teal)]' },
    { label: 'In progress', value: 0, icon: <Clock className="h-5 w-5" />, tone: 'bg-[rgba(230,162,60,0.12)] text-[#C7851C] dark:text-[var(--color-amber)]' },
    { label: 'Resolved', value: 0, icon: <CheckCircle2 className="h-5 w-5" />, tone: 'bg-[rgba(22,132,91,0.1)] text-[#16845B]' },
    { label: 'Notifications', value: 0, icon: <Bell className="h-5 w-5" />, tone: 'bg-[rgba(18,59,93,0.08)] text-[var(--color-navy)] dark:bg-[rgba(66,183,165,0.12)] dark:text-[var(--color-aqua)]' },
  ];
  const quickActions = [
    { label: 'Track Reports', to: '/citizen/reports', icon: <TrendingUp className="h-4 w-4" /> },
    { label: 'View Map', to: '/citizen/map', icon: <MapPin className="h-4 w-4" /> },
    { label: 'Give Feedback', to: '/citizen/feedback', icon: <MessageSquarePlus className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-6">
      <motion.div {...anim(0)} className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="section-kicker mb-3">Citizen dashboard</p>
          <h1 className="page-title">Welcome back</h1>
          <p className="mt-2 max-w-[700px] text-[15px] leading-relaxed text-[var(--color-text-muted)]">Manage your infrastructure reports, follow their progress and stay informed about your community.</p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setIsReportOpen(true)}>Report an Issue</Button>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => (
          <motion.div key={stat.label} {...anim(0.05 + index * 0.04)}>
            <Card padding="md" className="h-full">
              <div className="flex items-start justify-between gap-4">
                <div><p className="text-[13px] font-medium text-[var(--color-text-muted)]">{stat.label}</p><p className="mt-3 text-[30px] font-bold leading-none tracking-[-0.02em] text-[var(--color-text)]">{stat.value}</p></div>
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] ${stat.tone}`}>{stat.icon}</div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <motion.div {...anim(0.16)} className="xl:col-span-2">
          <Card padding="lg" className="h-full">
            <CardHeader title="My Reports" subtitle="Reports submitted from your account." action={<Link to="/citizen/reports" className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--color-action)] hover:underline">View all <ArrowRight className="h-3.5 w-3.5" /></Link>} />
            <EmptyState title="No reports yet" description="When you submit an infrastructure issue, its current status and latest update will appear here." action={<Button size="sm" onClick={() => setIsReportOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>Submit your first report</Button>} compact />
          </Card>
        </motion.div>
        <motion.div {...anim(0.2)}>
          <Card padding="lg" className="h-full">
            <CardHeader title="Notifications" subtitle="Updates related to your account and reports." action={<Link to="/citizen/notifications" className="text-[13px] font-medium text-[var(--color-action)] hover:underline">View all</Link>} />
            <EmptyState title="You're all caught up" description="New report updates and account notifications will appear here." compact />
          </Card>
        </motion.div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div {...anim(0.24)}>
          <Card padding="lg" className="h-full">
            <CardHeader icon={<MapPin className="h-5 w-5" />} title="Community Map" subtitle="Explore the map and choose a location for a report." action={<Link to="/citizen/map" className="text-[13px] font-medium text-[var(--color-action)] hover:underline">Open map</Link>} />
            <div className="overflow-hidden rounded-[14px] border border-[var(--color-border)]"><InteractiveMap className="h-[240px] w-full" autoLocate={false} showLocateMe /></div>
          </Card>
        </motion.div>
        <motion.div {...anim(0.28)}>
          <Card padding="lg" className="h-full">
            <CardHeader title="Quick Actions" subtitle="Common citizen services." />
            <div className="grid gap-3 sm:grid-cols-2">
              <button type="button" onClick={() => setIsReportOpen(true)} className="group flex items-center gap-3 rounded-[14px] border border-[var(--color-border)] p-4 text-left text-sm font-medium text-[var(--color-text)] transition-colors hover:border-[var(--color-action)] hover:bg-[var(--color-surface-alt)]"><span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--color-action-soft)] text-[var(--color-action)]"><Plus className="h-4 w-4" /></span><span className="flex-1">Report an Issue</span><ArrowRight className="h-4 w-4 text-[var(--color-text-muted)]" /></button>
              {quickActions.map((action) => <Link key={action.to} to={action.to} className="group flex items-center gap-3 rounded-[14px] border border-[var(--color-border)] p-4 text-sm font-medium text-[var(--color-text)] transition-colors hover:border-[var(--color-action)] hover:bg-[var(--color-surface-alt)]"><span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--color-action-soft)] text-[var(--color-action)]">{action.icon}</span><span className="flex-1">{action.label}</span><ArrowRight className="h-4 w-4 text-[var(--color-text-muted)]" /></Link>)}
            </div>
          </Card>
        </motion.div>
      </div>
      {isReportOpen && <ReportIssueModal onClose={() => setIsReportOpen(false)} />}
    </div>
  );
}
