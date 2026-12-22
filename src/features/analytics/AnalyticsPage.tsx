
import { useState } from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Clock3,
  FileText,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Star,
  Download,
  Printer,
} from 'lucide-react';
import {
  ResponsiveContainer,
  CartesianGrid,
  Tooltip,
  Legend,
  XAxis,
  YAxis,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Card, CardHeader, Select, Button } from '@/components/ui';

type Period = '7' | '30' | '90' | '365';

const reportTrends: Record<Period, { label: string; submitted: number; resolved: number }[]> = {
  '7': [
    { label: 'Mon', submitted: 18, resolved: 13 },
    { label: 'Tue', submitted: 24, resolved: 17 },
    { label: 'Wed', submitted: 20, resolved: 19 },
    { label: 'Thu', submitted: 31, resolved: 22 },
    { label: 'Fri', submitted: 27, resolved: 24 },
    { label: 'Sat', submitted: 22, resolved: 18 },
    { label: 'Sun', submitted: 16, resolved: 15 },
  ],
  '30': [
    { label: 'Week 1', submitted: 74, resolved: 52 },
    { label: 'Week 2', submitted: 91, resolved: 68 },
    { label: 'Week 3', submitted: 83, resolved: 75 },
    { label: 'Week 4', submitted: 108, resolved: 89 },
  ],
  '90': [
    { label: 'Oct', submitted: 245, resolved: 198 },
    { label: 'Nov', submitted: 281, resolved: 224 },
    { label: 'Dec', submitted: 316, resolved: 267 },
  ],
  '365': [
    { label: 'Jan', submitted: 180, resolved: 142 },
    { label: 'Feb', submitted: 195, resolved: 158 },
    { label: 'Mar', submitted: 220, resolved: 181 },
    { label: 'Apr', submitted: 205, resolved: 176 },
    { label: 'May', submitted: 248, resolved: 202 },
    { label: 'Jun', submitted: 265, resolved: 219 },
    { label: 'Jul', submitted: 240, resolved: 211 },
    { label: 'Aug', submitted: 278, resolved: 231 },
    { label: 'Sep', submitted: 290, resolved: 246 },
    { label: 'Oct', submitted: 245, resolved: 198 },
    { label: 'Nov', submitted: 281, resolved: 224 },
    { label: 'Dec', submitted: 316, resolved: 267 },
  ],
};

const baseStatusData = [
  { name: 'Resolved', value: 968, color: '#087E8B' },
  { name: 'In progress', value: 186, color: '#42B7A5' },
  { name: 'Pending', value: 216, color: '#E6A23C' },
  { name: 'Rejected', value: 42, color: '#C66A6A' },
];

const baseCategoryData = [
  { name: 'Electrical', reports: 286 },
  { name: 'Sanitation', reports: 248 },
  { name: 'Roads', reports: 218 },
  { name: 'Water supply', reports: 176 },
  { name: 'Drainage', reports: 154 },
  { name: 'Parks', reports: 112 },
];

const baseStaffData = [
  { name: 'Staff A', assigned: 42, completed: 36, overdue: 4 },
  { name: 'Staff B', assigned: 38, completed: 32, overdue: 3 },
  { name: 'Staff C', assigned: 45, completed: 40, overdue: 2 },
  { name: 'Staff D', assigned: 31, completed: 25, overdue: 5 },
  { name: 'Staff E', assigned: 36, completed: 30, overdue: 2 },
];

const baseUserGrowthData = [
  { month: 'Jul', citizens: 120, staff: 12 },
  { month: 'Aug', citizens: 165, staff: 16 },
  { month: 'Sep', citizens: 190, staff: 19 },
  { month: 'Oct', citizens: 225, staff: 23 },
  { month: 'Nov', citizens: 270, staff: 26 },
  { month: 'Dec', citizens: 320, staff: 31 },
];

const baseResolutionData = [
  { month: 'Jul', days: 5.8 },
  { month: 'Aug', days: 5.2 },
  { month: 'Sep', days: 4.9 },
  { month: 'Oct', days: 4.5 },
  { month: 'Nov', days: 4.1 },
  { month: 'Dec', days: 3.6 },
];

const baseAreaData = [
  { name: 'Central', reports: 285 },
  { name: 'North', reports: 240 },
  { name: 'South', reports: 215 },
  { name: 'East', reports: 185 },
  { name: 'West', reports: 159 },
];

const baseFeedbackData = [
  { rating: '1 star', count: 18 },
  { rating: '2 stars', count: 32 },
  { rating: '3 stars', count: 86 },
  { rating: '4 stars', count: 174 },
  { rating: '5 stars', count: 290 },
];

const tooltipStyle = {
  backgroundColor: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: '10px',
  fontSize: '12px',
};

function scaleCount(value: number, factor: number) {
  return Math.round(value * factor);
}

function MetricCard({
  title,
  value,
  change,
  description,
  icon,
  positive = true,
}: {
  title: string;
  value: string;
  change: string;
  description: string;
  icon: React.ReactNode;
  positive?: boolean;
}) {
  return (
    <Card padding="md" className="min-w-0">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] text-[var(--color-text-muted)] font-medium">{title}</p>
          <p className="mt-2 text-[27px] sm:text-[30px] font-bold tracking-tight text-[var(--color-text)]">
            {value}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[12px]">
            <span className={`inline-flex items-center gap-1 font-semibold ${positive ? 'text-[#087E8B]' : 'text-[#C66A6A]'}`}>
              {positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
              {change}
            </span>
            <span className="text-[var(--color-text-muted)]">{description}</span>
          </div>
        </div>
        <div className="h-10 w-10 rounded-xl bg-[var(--color-action-soft)] text-[var(--color-action)] flex items-center justify-center shrink-0">
          {icon}
        </div>
      </div>
    </Card>
  );
}

function ChartCard({
  title,
  subtitle,
  children,
  className = '',
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card padding="lg" className={`min-w-0 ${className}`}>
      <CardHeader title={title} subtitle={subtitle} />
      <div className="h-[280px] w-full min-w-0">
        {children}
      </div>
    </Card>
  );
}

function EmptyChartState() {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center">
      <Activity size={28} className="text-[var(--color-text-muted)] mb-2" />
      <p className="text-sm font-semibold text-[var(--color-text)]">No data available</p>
      <p className="text-xs text-[var(--color-text-muted)] mt-1">
        There is no sample data to display.
      </p>
    </div>
  );
}

export function AnalyticsPage() {
  const [period, setPeriod] = useState<Period>('30');

  const factor = Number(period) / 30;
  const periodLabel =
    period === '365' ? 'This year' : `Last ${period} days`;

  const trends = reportTrends[period];

  const statusData = baseStatusData.map((item) => ({
    ...item,
    value: scaleCount(item.value, factor),
  }));

  const categoryData = baseCategoryData.map((item) => ({
    ...item,
    reports: scaleCount(item.reports, factor),
  }));

  const staffData = baseStaffData.map((item) => ({
    ...item,
    assigned: scaleCount(item.assigned, factor),
    completed: scaleCount(item.completed, factor),
    overdue: scaleCount(item.overdue, factor),
  }));

  const userGrowthData = baseUserGrowthData.map((item) => ({
    ...item,
    citizens: scaleCount(item.citizens, factor),
    staff: scaleCount(item.staff, factor),
  }));

  const resolutionData =
    period === '7' || period === '30'
      ? baseResolutionData.slice(-1)
      : period === '90'
        ? baseResolutionData.slice(-3)
        : baseResolutionData;

  const areaData = baseAreaData.map((item) => ({
    ...item,
    reports: scaleCount(item.reports, factor),
  }));

  const feedbackData = baseFeedbackData.map((item) => ({
    ...item,
    count: scaleCount(item.count, factor),
  }));

  const totalReports = statusData.reduce((sum, item) => sum + item.value, 0);
  const resolvedReports = statusData.find((item) => item.name === 'Resolved')?.value ?? 0;
  const pendingReports = statusData.find((item) => item.name === 'Pending')?.value ?? 0;
  const resolutionRate = totalReports
    ? ((resolvedReports / totalReports) * 100).toFixed(1)
    : '0.0';

  const totalFeedback = feedbackData.reduce((sum, item) => sum + item.count, 0);
  const satisfactionTotal = feedbackData.reduce(
    (sum, item, index) => sum + item.count * (index + 1),
    0,
  );
  const averageSatisfaction = totalFeedback
    ? (satisfactionTotal / totalFeedback).toFixed(1)
    : '0.0';

  const overdueReports = staffData.reduce((sum, item) => sum + item.overdue, 0);

  const csvEscape = (value: string | number) =>
    `"${String(value).replace(/"/g, '""')}"`;

  const downloadCSV = () => {
    const rows: (string | number)[][] = [
      ['KaryaDrishti Analytics'],
      ['Reporting period', periodLabel],
      ['Data type', 'Illustrative demonstration data'],
      [],
      ['Performance overview'],
      ['Metric', 'Value'],
      ['Total reports', totalReports],
      ['Resolved reports', resolvedReports],
      ['Pending reports', pendingReports],
      ['Resolution rate', `${resolutionRate}%`],
      [],
      ['Report activity'],
      ['Period', 'Submitted', 'Resolved'],
      ...trends.map((item) => [item.label, item.submitted, item.resolved]),
      [],
      ['Report status'],
      ['Status', 'Count'],
      ...statusData.map((item) => [item.name, item.value]),
      [],
      ['Issue categories'],
      ['Category', 'Reports'],
      ...categoryData.map((item) => [item.name, item.reports]),
      [],
      ['Staff performance'],
      ['Staff', 'Assigned', 'Completed', 'Overdue'],
      ...staffData.map((item) => [
        item.name,
        item.assigned,
        item.completed,
        item.overdue,
      ]),
      [],
      ['User growth'],
      ['Month', 'Citizens', 'Staff'],
      ...userGrowthData.map((item) => [
        item.month,
        item.citizens,
        item.staff,
      ]),
      [],
      ['Resolution time'],
      ['Month', 'Average days'],
      ...resolutionData.map((item) => [item.month, item.days]),
      [],
      ['Area distribution'],
      ['Area', 'Reports'],
      ...areaData.map((item) => [item.name, item.reports]),
      [],
      ['Citizen satisfaction'],
      ['Rating', 'Responses'],
      ...feedbackData.map((item) => [item.rating, item.count]),
    ];

    const csv = rows.map((row) => row.map(csvEscape).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `karyadrishti-analytics-${period}-days.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 min-w-0">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <p className="section-kicker mb-3">Administration / Insights</p>
          <h1 className="page-title">Analytics & Reports</h1>
          <p className="mt-2 max-w-[760px] text-[15px] leading-relaxed text-[var(--color-text-muted)]">
            Monitor community reports, maintenance performance, user growth, and operational trends.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto lg:items-end">
          <div className="w-full sm:w-[190px]">
            <Select
              label="Reporting period"
              value={period}
              onChange={(event) => setPeriod(event.target.value as Period)}
              options={[
                { value: '7', label: 'Last 7 days' },
                { value: '30', label: 'Last 30 days' },
                { value: '90', label: 'Last 90 days' },
                { value: '365', label: 'This year' },
              ]}
            />
          </div>

          <Button
            variant="outline"
            size="md"
            leftIcon={<Download size={16} />}
            onClick={downloadCSV}
          >
            Export CSV
          </Button>

          <Button
            variant="secondary"
            size="md"
            leftIcon={<Printer size={16} />}
            onClick={() => window.print()}
          >
            Save as PDF
          </Button>
        </div>
      </div>

      <div className="rounded-xl border border-[#E6A23C]/30 bg-[#E6A23C]/10 px-4 py-3 flex gap-3 items-start">
        <AlertCircle className="h-5 w-5 text-[#B7791F] shrink-0 mt-0.5" />
        <div>
          <p className="text-[13px] font-semibold text-[var(--color-text)]">
            Demonstration analytics
          </p>
          <p className="text-[12px] mt-1 text-[var(--color-text-muted)] leading-relaxed">
            All figures and charts use illustrative sample data. Changing the reporting period adjusts the sample figures; these are not historical database calculations. Live analytics will be connected after Supabase integration.
          </p>
        </div>
      </div>

      <section>
        <div className="mb-3 flex items-center gap-2">
          <Activity size={17} className="text-[var(--color-action)]" />
          <h2 className="text-[16px] font-semibold text-[var(--color-text)]">
            Performance overview
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <MetricCard
            title="Total reports"
            value={totalReports.toLocaleString()}
            change="+12.8%"
            description="sample comparison"
            icon={<FileText size={19} />}
          />
          <MetricCard
            title="Resolved reports"
            value={resolvedReports.toLocaleString()}
            change="+8.4%"
            description="sample comparison"
            icon={<CheckCircle2 size={19} />}
          />
          <MetricCard
            title="Pending reports"
            value={pendingReports.toLocaleString()}
            change="+3.2%"
            description="sample comparison"
            icon={<Clock3 size={19} />}
            positive={false}
          />
          <MetricCard
            title="Resolution rate"
            value={`${resolutionRate}%`}
            change="+5.6%"
            description="sample comparison"
            icon={<Activity size={19} />}
          />
        </div>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <ChartCard
          title="Report activity"
          subtitle="Submitted and resolved reports over the selected period"
          className="xl:col-span-2"
        >
          {trends.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends} margin={{ top: 8, right: 12, left: -18, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EDF2" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="submitted" name="Submitted" stroke="#123B5D" strokeWidth={3} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="resolved" name="Resolved" stroke="#087E8B" strokeWidth={3} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : <EmptyChartState />}
        </ChartCard>

        <ChartCard title="Report status" subtitle="Distribution of reports by current status">
          {statusData.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={65} outerRadius={95} paddingAngle={3}>
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend verticalAlign="bottom" height={45} wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : <EmptyChartState />}
        </ChartCard>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <ChartCard title="Issue category analysis" subtitle="Reports received across different civic issue categories">
          {categoryData.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} layout="vertical" margin={{ top: 4, right: 12, left: 12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EDF2" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="reports" name="Reports" fill="#087E8B" radius={[0, 5, 5, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyChartState />}
        </ChartCard>

        <ChartCard title="Maintenance staff performance" subtitle="Assigned, completed, and overdue tasks">
          {staffData.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={staffData} margin={{ top: 8, right: 8, left: -18, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EDF2" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="assigned" name="Assigned" fill="#123B5D" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completed" name="Completed" fill="#087E8B" radius={[4, 4, 0, 0]} />
                <Bar dataKey="overdue" name="Overdue" fill="#E6A23C" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyChartState />}
        </ChartCard>

        <ChartCard title="User growth" subtitle="Citizen and maintenance staff registrations">
          {userGrowthData.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={userGrowthData} margin={{ top: 8, right: 10, left: -18, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EDF2" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="citizens" name="Citizens" stroke="#087E8B" strokeWidth={3} />
                <Line type="monotone" dataKey="staff" name="Staff" stroke="#E6A23C" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          ) : <EmptyChartState />}
        </ChartCard>

        <ChartCard title="Resolution time trend" subtitle="Average time taken to resolve reports, in days">
          {resolutionData.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={resolutionData} margin={{ top: 8, right: 10, left: -18, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EDF2" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} unit=" d" />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="days" name="Average days" stroke="#123B5D" strokeWidth={3} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : <EmptyChartState />}
        </ChartCard>

        <ChartCard title="Area-wise issue distribution" subtitle="Reports received from different geographical areas">
          {areaData.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={areaData} margin={{ top: 8, right: 8, left: -18, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EDF2" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="reports" name="Reports" fill="#42B7A5" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyChartState />}
        </ChartCard>

        <ChartCard title="Citizen satisfaction" subtitle="Feedback ratings submitted by citizens">
          {feedbackData.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={feedbackData} margin={{ top: 8, right: 8, left: -18, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EDF2" />
                <XAxis dataKey="rating" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" name="Responses" fill="#087E8B" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyChartState />}
        </ChartCard>
      </section>

      <Card padding="lg">
        <CardHeader
          title="Operational insights"
          subtitle="Illustrative indicators to help administrators monitor service delivery"
          icon={<Activity size={19} />}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#E6A23C]/10 text-[#B7791F] flex items-center justify-center">
              <AlertCircle size={19} />
            </div>
            <div>
              <p className="text-[12px] text-[var(--color-text-muted)]">Overdue reports</p>
              <p className="text-xl font-bold text-[var(--color-text)]">{overdueReports.toLocaleString()}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[var(--color-action-soft)] text-[var(--color-action)] flex items-center justify-center">
              <MapPin size={19} />
            </div>
            <div>
              <p className="text-[12px] text-[var(--color-text-muted)]">Areas monitored</p>
              <p className="text-xl font-bold text-[var(--color-text)]">{areaData.length}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#E6A23C]/10 text-[#B7791F] flex items-center justify-center">
              <Star size={19} />
            </div>
            <div>
              <p className="text-[12px] text-[var(--color-text-muted)]">Average satisfaction</p>
              <p className="text-xl font-bold text-[var(--color-text)]">{averageSatisfaction} / 5</p>
            </div>
          </div>
        </div>
      </Card>

      <p className="text-center text-[11px] text-[var(--color-text-muted)]">
        KaryaDrishti Analytics · Demonstration data · Reporting period: {periodLabel} · Live metrics will be connected in the integration phase.
      </p>
    </div>
  );
}
