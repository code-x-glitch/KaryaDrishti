import { Card, CardHeader } from '@/components/ui';
import { EmptyState } from '@/components/shared/EmptyState';
import { FileText, Building2, Users, AlertTriangle, ClipboardList, CalendarDays, MessageSquare, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';

export function AdminDashboard() {
  const reduce = useReducedMotion();
  const anim = (d = 0) => reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.38, delay: d, ease: [0.22, 1, 0.36, 1] as const } };
  const stats = [
    { label: 'Open reports', value: 0, icon: <FileText className="h-5 w-5" />, tone: 'bg-[rgba(8,126,139,0.1)] text-[var(--color-teal)]' },
    { label: 'Registered assets', value: 0, icon: <Building2 className="h-5 w-5" />, tone: 'bg-[rgba(18,59,93,0.08)] text-[var(--color-navy)] dark:bg-[rgba(66,183,165,0.12)] dark:text-[var(--color-aqua)]' },
    { label: 'Active staff', value: 0, icon: <Users className="h-5 w-5" />, tone: 'bg-[rgba(22,132,91,0.1)] text-[#16845B]' },
    { label: 'Overdue work orders', value: 0, icon: <AlertTriangle className="h-5 w-5" />, tone: 'bg-[rgba(230,162,60,0.12)] text-[#C7851C]' },
  ];
  const modules = [
    { title: 'Reports', description: 'Review, prioritize and manage citizen submissions.', to: '/admin/reports', icon: <FileText className="h-5 w-5" /> },
    { title: 'Asset Registry', description: 'Maintain the inventory of public infrastructure assets.', to: '/admin/assets', icon: <Building2 className="h-5 w-5" /> },
    { title: 'Maintenance', description: 'Plan work orders and assign maintenance staff.', to: '/admin/maintenance', icon: <ClipboardList className="h-5 w-5" /> },
    { title: 'Maintenance Calendar', description: 'Review scheduled maintenance activities.', to: '/admin/calendar', icon: <CalendarDays className="h-5 w-5" /> },
    { title: 'Feedback', description: 'Review citizen feedback and suggestions.', to: '/admin/feedback', icon: <MessageSquare className="h-5 w-5" /> },
    { title: 'Analytics', description: 'Review system metrics derived from recorded activity.', to: '/admin/analytics', icon: <BarChart3 className="h-5 w-5" /> },
  ];
  return (
    <div className="space-y-6">
      <motion.div {...anim(0)}>
        <p className="section-kicker mb-3">Administrator dashboard</p>
        <h1 className="page-title">System overview</h1>
        <p className="mt-2 max-w-[760px] text-[15px] leading-relaxed text-[var(--color-text-muted)]">Manage reports, public assets, maintenance operations, users and service quality across KaryaDrishti.</p>
      </motion.div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => <motion.div key={stat.label} {...anim(0.05 + index * 0.04)}><Card padding="md" className="h-full"><div className="flex items-start justify-between gap-4"><div><p className="text-[13px] font-medium text-[var(--color-text-muted)]">{stat.label}</p><p className="mt-3 text-[30px] font-bold leading-none text-[var(--color-text)]">{stat.value}</p></div><div className={`flex h-10 w-10 items-center justify-center rounded-[12px] ${stat.tone}`}>{stat.icon}</div></div></Card></motion.div>)}
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <motion.div {...anim(0.16)} className="xl:col-span-2"><Card padding="lg" className="h-full"><CardHeader title="Recent Reports" subtitle="Latest reports submitted by citizens." action={<Link to="/admin/reports" className="text-[13px] font-medium text-[var(--color-action)] hover:underline">View reports</Link>} /><EmptyState title="No reports recorded" description="Citizen submissions will appear here when reports are available in the system." compact /></Card></motion.div>
        <motion.div {...anim(0.2)}><Card padding="lg" className="h-full"><CardHeader title="Staff Applications" subtitle="Applications awaiting administrative review." action={<Link to="/admin/staff-applications" className="text-[13px] font-medium text-[var(--color-action)] hover:underline">Review</Link>} /><EmptyState title="No pending applications" description="New maintenance staff applications will appear here." compact /></Card></motion.div>
      </div>
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {modules.map((module, index) => <motion.div key={module.to} {...anim(0.22 + index * 0.03)}><Link to={module.to} className="block h-full"><Card padding="lg" hover className="h-full"><div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-action-soft)] text-[var(--color-action)]">{module.icon}</div><h2 className="font-semibold text-[var(--color-text)]">{module.title}</h2><p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">{module.description}</p><span className="mt-4 inline-block text-sm font-medium text-[var(--color-action)]">Open module →</span></Card></Link></motion.div>)}
      </div>
    </div>
  );
}
