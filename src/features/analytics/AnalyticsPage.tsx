import { Card, CardHeader } from '@/components/ui';
import { EmptyState } from '@/components/shared/EmptyState';
import { Activity, BarChart3, CheckCircle2, Clock3, FileText, MapPin } from 'lucide-react';

const sections = [
  { title: 'Report trends', subtitle: 'Submission and resolution activity over time.', icon: <Activity className="h-5 w-5" /> },
  { title: 'Report status distribution', subtitle: 'Current distribution across report statuses.', icon: <CheckCircle2 className="h-5 w-5" /> },
  { title: 'Category performance', subtitle: 'Report volume by infrastructure category.', icon: <FileText className="h-5 w-5" /> },
  { title: 'Resolution performance', subtitle: 'Time taken to review and resolve reports.', icon: <Clock3 className="h-5 w-5" /> },
  { title: 'Area performance', subtitle: 'Report and maintenance activity by area.', icon: <MapPin className="h-5 w-5" /> },
  { title: 'Operational overview', subtitle: 'A consolidated view of infrastructure operations.', icon: <BarChart3 className="h-5 w-5" /> },
];

export function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="section-kicker mb-3">Administration</p>
        <h1 className="page-title">Analytics & Insights</h1>
        <p className="mt-2 max-w-[760px] text-[15px] leading-relaxed text-[var(--color-text-muted)]">Understand reporting patterns, maintenance performance and service outcomes using recorded system activity.</p>
      </div>
      <Card padding="lg">
        <CardHeader title="Analytics overview" subtitle="Summary metrics are calculated from recorded reports and maintenance activity." />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: 'Total reports', icon: <FileText className="h-5 w-5" /> },
            { label: 'Resolved reports', icon: <CheckCircle2 className="h-5 w-5" /> },
            { label: 'Average resolution time', icon: <Clock3 className="h-5 w-5" /> },
            { label: 'Areas with activity', icon: <MapPin className="h-5 w-5" /> },
          ].map((metric) => <div key={metric.label} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4"><div className="flex items-center gap-3 text-[var(--color-action)]">{metric.icon}<span className="text-sm font-medium text-[var(--color-text-muted)]">{metric.label}</span></div><p className="mt-4 text-2xl font-semibold text-[var(--color-text)]">0</p></div>)}
        </div>
      </Card>
      <div className="grid gap-6 xl:grid-cols-2">
        {sections.map((section) => <Card key={section.title} padding="lg"><CardHeader icon={section.icon} title={section.title} subtitle={section.subtitle} /><EmptyState title="No analytics available" description="There is not enough recorded activity to calculate this view." compact /></Card>)}
      </div>
    </div>
  );
}
