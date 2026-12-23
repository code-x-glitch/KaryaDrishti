import { Card, CardHeader } from '@/components/ui';
import { EmptyState } from '@/components/shared/EmptyState';
import { ClipboardList, Clock, CheckCircle2, AlertTriangle, CalendarDays, Wrench, MapPin, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';

export function StaffDashboard() {
  const reduce = useReducedMotion();
  const anim = (d = 0) => reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.38, delay: d, ease: [0.22, 1, 0.36, 1] as const } };
  const stats = [
    { label: 'Assigned tasks', value: 0, icon: <ClipboardList className="h-5 w-5" />, tone: 'bg-[rgba(8,126,139,0.1)] text-[var(--color-teal)]' },
    { label: 'Awaiting acceptance', value: 0, icon: <Clock className="h-5 w-5" />, tone: 'bg-[rgba(230,162,60,0.12)] text-[#C7851C]' },
    { label: 'Completed', value: 0, icon: <CheckCircle2 className="h-5 w-5" />, tone: 'bg-[rgba(22,132,91,0.1)] text-[#16845B]' },
    { label: 'Overdue', value: 0, icon: <AlertTriangle className="h-5 w-5" />, tone: 'bg-[rgba(196,69,69,0.1)] text-[#C44545]' },
  ];
  return (
    <div className="space-y-6">
      <motion.div {...anim(0)}>
        <p className="section-kicker mb-3">Maintenance staff dashboard</p>
        <h1 className="page-title">Work overview</h1>
        <p className="mt-2 max-w-[700px] text-[15px] leading-relaxed text-[var(--color-text-muted)]">Review assigned maintenance work, upcoming deadlines and your responsibilities.</p>
      </motion.div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => <motion.div key={stat.label} {...anim(0.05 + index * 0.04)}><Card padding="md" className="h-full"><div className="flex items-start justify-between gap-4"><div><p className="text-[13px] font-medium text-[var(--color-text-muted)]">{stat.label}</p><p className="mt-3 text-[30px] font-bold leading-none text-[var(--color-text)]">{stat.value}</p></div><div className={`flex h-10 w-10 items-center justify-center rounded-[12px] ${stat.tone}`}>{stat.icon}</div></div></Card></motion.div>)}
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <motion.div {...anim(0.16)} className="xl:col-span-2"><Card padding="lg" className="h-full"><CardHeader title="My Assigned Tasks" subtitle="Work orders assigned to your account." action={<Link to="/staff/tasks" className="text-[13px] font-medium text-[var(--color-action)] hover:underline">View tasks</Link>} /><EmptyState title="No tasks assigned" description="When an administrator assigns a maintenance task to you, it will appear here." compact /></Card></motion.div>
        <motion.div {...anim(0.2)}><Card padding="lg" className="h-full"><CardHeader icon={<CalendarDays className="h-5 w-5" />} title="Upcoming Schedule" subtitle="Your scheduled work and deadlines." /><EmptyState title="No upcoming work" description="Your assigned schedule will appear here when work is planned." compact /></Card></motion.div>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <motion.div {...anim(0.24)}><Card padding="lg" className="h-full"><CardHeader icon={<Wrench className="h-5 w-5" />} title="Responsibilities" subtitle="Your assigned assets and service areas." /><EmptyState title="No responsibilities assigned" description="Assigned areas and assets will be listed here." compact /></Card></motion.div>
        <motion.div {...anim(0.28)}><Card padding="lg" className="h-full"><CardHeader icon={<MapPin className="h-5 w-5" />} title="Work Area" subtitle="Explore maintenance locations." /><div className="rounded-xl border border-[var(--color-border)] p-4"><p className="text-sm text-[var(--color-text-muted)]">No assigned work locations are available yet.</p><Link to="/staff/map" className="mt-3 inline-block text-sm font-medium text-[var(--color-action)] hover:underline">Open community map</Link></div></Card></motion.div>
        <motion.div {...anim(0.32)}><Card padding="lg" className="h-full"><CardHeader icon={<Bell className="h-5 w-5" />} title="Notifications" subtitle="Task and schedule updates." /><EmptyState title="No notifications" description="New task assignments and schedule changes will appear here." compact /></Card></motion.div>
      </div>
    </div>
  );
}
