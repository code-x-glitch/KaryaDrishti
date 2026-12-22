
import { useMemo, useState } from 'react';
import {
  Activity,
  Search,
  Filter,
  ClipboardList,
  CheckCircle2,
  Clock,
  Package,
  Wrench,
  UserRound,
  Eye,
  X,
  Download,
  CalendarDays,
  FileText,
  MapPin,
} from 'lucide-react';

type ActivityCategory =
  | 'Report'
  | 'Maintenance'
  | 'Asset'
  | 'User'
  | 'System';

type ActivityStatus =
  | 'Completed'
  | 'In Progress'
  | 'Pending'
  | 'Reviewed';

interface HistoryItem {
  id: string;
  title: string;
  description: string;
  category: ActivityCategory;
  status: ActivityStatus;
  actor: string;
  role: string;
  date: string;
  time: string;
  reference: string;
  location: string;
}

const initialHistory: HistoryItem[] = [
  {
    id: 'HIS-2026-001',
    title: 'Streetlight repair work started',
    description:
      'Maintenance work was started to repair the damaged streetlight and inspect its electrical wiring.',
    category: 'Maintenance',
    status: 'In Progress',
    actor: 'Taylor Staff',
    role: 'Maintenance Staff',
    date: '2026-12-22',
    time: '10:30 AM',
    reference: 'WO-2026-001',
    location: 'Main Road',
  },
  {
    id: 'HIS-2026-002',
    title: 'Drainage cleaning assigned',
    description:
      'The drainage cleaning work order was assigned to the maintenance team for Ward 4.',
    category: 'Maintenance',
    status: 'Pending',
    actor: 'Administrator',
    role: 'Administrator',
    date: '2026-12-21',
    time: '02:15 PM',
    reference: 'WO-2026-002',
    location: 'Ward 4',
  },
  {
    id: 'HIS-2026-003',
    title: 'New road damage report submitted',
    description:
      'A citizen submitted a report regarding potholes and road surface damage near the school.',
    category: 'Report',
    status: 'Reviewed',
    actor: 'Rahul Sharma',
    role: 'Citizen',
    date: '2026-12-21',
    time: '11:45 AM',
    reference: 'KD-099',
    location: 'Central Avenue',
  },
  {
    id: 'HIS-2026-004',
    title: 'Water pipeline maintenance completed',
    description:
      'The pipeline inspection and repair task was marked as completed by the assigned staff member.',
    category: 'Maintenance',
    status: 'Completed',
    actor: 'Taylor Staff',
    role: 'Maintenance Staff',
    date: '2026-12-20',
    time: '04:20 PM',
    reference: 'WO-2026-004',
    location: 'Sector 2',
  },
  {
    id: 'HIS-2026-005',
    title: 'Streetlight asset updated',
    description:
      'The streetlight asset record was updated after an inspection of its current condition.',
    category: 'Asset',
    status: 'Completed',
    actor: 'Administrator',
    role: 'Administrator',
    date: '2026-12-19',
    time: '01:10 PM',
    reference: 'AST-001',
    location: 'Main Road',
  },
  {
    id: 'HIS-2026-006',
    title: 'Staff application reviewed',
    description:
      'A maintenance staff application was reviewed by the administrator.',
    category: 'User',
    status: 'Reviewed',
    actor: 'Administrator',
    role: 'Administrator',
    date: '2026-12-18',
    time: '12:05 PM',
    reference: 'APP-006',
    location: 'Administration',
  },
  {
    id: 'HIS-2026-007',
    title: 'Drainage blockage report received',
    description:
      'A citizen reported a blocked drainage channel requiring inspection and cleaning.',
    category: 'Report',
    status: 'Pending',
    actor: 'Priya Nair',
    role: 'Citizen',
    date: '2026-12-17',
    time: '09:35 AM',
    reference: 'KD-100',
    location: 'Ward 4',
  },
  {
    id: 'HIS-2026-008',
    title: 'Asset registry reviewed',
    description:
      'The administrator reviewed the available infrastructure asset records.',
    category: 'System',
    status: 'Completed',
    actor: 'Administrator',
    role: 'Administrator',
    date: '2026-12-16',
    time: '03:40 PM',
    reference: 'SYS-008',
    location: 'Administration',
  },
];

const categories: Array<'All categories' | ActivityCategory> = [
  'All categories',
  'Report',
  'Maintenance',
  'Asset',
  'User',
  'System',
];

const statuses: Array<'All statuses' | ActivityStatus> = [
  'All statuses',
  'Completed',
  'In Progress',
  'Pending',
  'Reviewed',
];

function formatDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);

  return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function categoryStyle(category: ActivityCategory) {
  switch (category) {
    case 'Report':
      return 'bg-sky-500/10 text-sky-700 dark:text-sky-300';
    case 'Maintenance':
      return 'bg-amber-500/10 text-amber-700 dark:text-amber-300';
    case 'Asset':
      return 'bg-violet-500/10 text-violet-700 dark:text-violet-300';
    case 'User':
      return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
    case 'System':
      return 'bg-slate-500/10 text-slate-700 dark:text-slate-300';
  }
}

function statusStyle(status: ActivityStatus) {
  switch (status) {
    case 'Completed':
      return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20';
    case 'In Progress':
      return 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20';
    case 'Pending':
      return 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20';
    case 'Reviewed':
      return 'bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/20';
  }
}

function categoryIcon(category: ActivityCategory) {
  switch (category) {
    case 'Report':
      return FileText;
    case 'Maintenance':
      return Wrench;
    case 'Asset':
      return Package;
    case 'User':
      return UserRound;
    case 'System':
      return Activity;
  }
}

export function AdminHistoryPage() {
  const [history] = useState(initialHistory);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] =
    useState('All categories');
  const [statusFilter, setStatusFilter] =
    useState('All statuses');
  const [dateFilter, setDateFilter] = useState('All dates');
  const [selected, setSelected] = useState<HistoryItem | null>(null);

  const filteredHistory = useMemo(() => {
    const query = search.trim().toLowerCase();

    return history.filter((item) => {
      const matchesSearch =
        !query ||
        item.id.toLowerCase().includes(query) ||
        item.title.toLowerCase().includes(query) ||
        item.actor.toLowerCase().includes(query) ||
        item.reference.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query);

      const matchesCategory =
        categoryFilter === 'All categories' ||
        item.category === categoryFilter;

      const matchesStatus =
        statusFilter === 'All statuses' ||
        item.status === statusFilter;

      const matchesDate =
        dateFilter === 'All dates' ||
        (dateFilter === 'Today' && item.date === '2026-12-22') ||
        (dateFilter === 'Last 7 days' &&
          item.date >= '2026-12-16' &&
          item.date <= '2026-12-22');

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus &&
        matchesDate
      );
    });
  }, [history, search, categoryFilter, statusFilter, dateFilter]);

  const maintenanceCount = history.filter(
    (item) => item.category === 'Maintenance',
  ).length;

  const completedCount = history.filter(
    (item) => item.status === 'Completed',
  ).length;

  const todayCount = history.filter(
    (item) => item.date === '2026-12-22',
  ).length;

  function clearFilters() {
    setSearch('');
    setCategoryFilter('All categories');
    setStatusFilter('All statuses');
    setDateFilter('All dates');
  }

  function exportHistory() {
    const headers = [
      'Activity ID',
      'Title',
      'Category',
      'Status',
      'Actor',
      'Role',
      'Date',
      'Time',
      'Reference',
      'Location',
      'Description',
    ];

    const rows = filteredHistory.map((item) => [
      item.id,
      item.title,
      item.category,
      item.status,
      item.actor,
      item.role,
      item.date,
      item.time,
      item.reference,
      item.location,
      item.description,
    ]);

    const escapeCsv = (value: string) =>
      `"${value.replace(/"/g, '""')}"`;

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCsv).join(','))
      .join('\n');

    const blob = new Blob([csv], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'karyadrishti-history-demo.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div>
        <p className="section-kicker mb-3">
          Administration / Activity records
        </p>
        <h1 className="page-title">History</h1>
        <p className="mt-3 max-w-[760px] text-[15px] leading-[1.8] text-[var(--color-text-muted)]">
          Review system activities, maintenance updates, asset changes,
          and administrative actions in one place.
        </p>
        <p className="mt-2 text-xs text-[var(--color-text-muted)]">
          Demonstration data · These records are not connected to the live database.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: 'Total activities',
            value: history.length,
            description: 'Recorded demonstration activities',
            icon: ClipboardList,
            color: 'text-[var(--color-action)]',
            background: 'bg-[var(--color-action-soft)]',
          },
          {
            label: "Today's activities",
            value: todayCount,
            description: 'Activities dated 22 December',
            icon: Clock,
            color: 'text-sky-600 dark:text-sky-400',
            background: 'bg-sky-500/10',
          },
          {
            label: 'Maintenance updates',
            value: maintenanceCount,
            description: 'Maintenance-related activities',
            icon: Wrench,
            color: 'text-amber-600 dark:text-amber-400',
            background: 'bg-amber-500/10',
          },
          {
            label: 'Completed actions',
            value: completedCount,
            description: 'Activities marked completed',
            icon: CheckCircle2,
            color: 'text-emerald-600 dark:text-emerald-400',
            background: 'bg-emerald-500/10',
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-[var(--color-text-muted)]">
                  {item.label}
                </span>
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.background}`}
                >
                  <Icon className={`h-4 w-4 ${item.color}`} />
                </div>
              </div>
              <p className="mt-3 text-3xl font-semibold text-[var(--color-text)]">
                {item.value}
              </p>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
          <Filter className="h-4 w-4 text-[var(--color-action)]" />
          Search and filter history
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1.5fr)_repeat(3,minmax(145px,1fr))_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search activity, user, ID..."
              className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] pl-9 pr-3 text-sm text-[var(--color-text)] outline-none placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-action)]"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-action)]"
          >
            {categories.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-action)]"
          >
            {statuses.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>

          <select
            value={dateFilter}
            onChange={(event) => setDateFilter(event.target.value)}
            className="h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-action)]"
          >
            <option>All dates</option>
            <option>Today</option>
            <option>Last 7 days</option>
          </select>

          <button
            type="button"
            onClick={clearFilters}
            className="h-11 rounded-xl px-3 text-sm font-semibold text-[var(--color-action)] hover:bg-[var(--color-action-soft)]"
          >
            Clear filters
          </button>
        </div>
      </section>

      {/* Activity history */}
      <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] p-4 sm:p-5">
          <div>
            <h2 className="text-lg font-semibold text-[var(--color-text)]">
              Activity history
            </h2>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Chronological records of system and infrastructure activities.
            </p>
          </div>

          <button
            type="button"
            onClick={exportHistory}
            disabled={filteredHistory.length === 0}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--color-action)] px-4 text-sm font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="px-4 py-14 text-center">
            <Activity className="mx-auto h-9 w-9 text-[var(--color-text-muted)]" />
            <h3 className="mt-3 text-sm font-semibold text-[var(--color-text)]">
              No activities found
            </h3>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Try changing your search or filters.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 text-sm font-semibold text-[var(--color-action)] hover:underline"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-border)] text-[11px] uppercase tracking-wide text-[var(--color-text-muted)]">
                    <th className="px-5 py-3 font-semibold">Activity</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold">Performed by</th>
                    <th className="px-4 py-3 font-semibold">Date & time</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHistory.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-action-soft)]/40"
                    >
                      <td className="max-w-[330px] px-5 py-4">
                        <p className="truncate font-semibold text-[var(--color-text)]">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                          {item.id} · {item.reference}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${categoryStyle(item.category)}`}>
                          {item.category}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-sm text-[var(--color-text)]">
                          {item.actor}
                        </p>
                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                          {item.role}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-xs text-[var(--color-text-muted)]">
                        <p>{formatDate(item.date)}</p>
                        <p className="mt-1">{item.time}</p>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${statusStyle(item.status)}`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelected(item)}
                          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-[var(--color-action)] hover:bg-[var(--color-action-soft)]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile and tablet timeline cards */}
            <div className="space-y-3 p-4 lg:hidden">
              {filteredHistory.map((item) => {
                const Icon = categoryIcon(item.category);

                return (
                  <article
                    key={item.id}
                    className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${categoryStyle(item.category)}`}>
                        <Icon className="h-4 w-4" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-[var(--color-text-muted)]">
                            {item.id}
                          </span>
                          <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${statusStyle(item.status)}`}>
                            {item.status}
                          </span>
                        </div>

                        <h3 className="mt-2 text-sm font-semibold text-[var(--color-text)]">
                          {item.title}
                        </h3>

                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                          {item.actor} · {item.role}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs text-[var(--color-text-muted)]">
                            {formatDate(item.date)} · {item.time}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelected(item)}
                            className="text-xs font-semibold text-[var(--color-action)] hover:underline"
                          >
                            View details
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* Information note */}
      <div className="flex items-start gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-xs leading-5 text-[var(--color-text-muted)]">
        <Activity className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-action)]" />
        <p>
          This history page currently displays local demonstration records.
          Real audit logs, timestamps, and access permissions will be connected
          during the backend integration phase.
        </p>
      </div>

      {/* Activity details modal */}
      {selected && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="history-modal-title"
            className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] p-5">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--color-action)]">
                  ACTIVITY DETAILS · {selected.id}
                </p>
                <h2
                  id="history-modal-title"
                  className="mt-2 text-lg font-semibold text-[var(--color-text)]"
                >
                  {selected.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close activity details"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-action-soft)] hover:text-[var(--color-text)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-[var(--color-bg)] p-3">
                  <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
                    <UserRound className="h-3.5 w-3.5" />
                    Performed by
                  </div>
                  <p className="mt-2 text-sm font-semibold text-[var(--color-text)]">
                    {selected.actor}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                    {selected.role}
                  </p>
                </div>

                <div className="rounded-xl bg-[var(--color-bg)] p-3">
                  <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
                    <CalendarDays className="h-3.5 w-3.5" />
                    Date and time
                  </div>
                  <p className="mt-2 text-sm font-semibold text-[var(--color-text)]">
                    {formatDate(selected.date)}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                    {selected.time}
                  </p>
                </div>

                <div className="rounded-xl bg-[var(--color-bg)] p-3">
                  <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
                    <ClipboardList className="h-3.5 w-3.5" />
                    Related reference
                  </div>
                  <p className="mt-2 text-sm font-semibold text-[var(--color-text)]">
                    {selected.reference}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                    Activity ID: {selected.id}
                  </p>
                </div>

                <div className="rounded-xl bg-[var(--color-bg)] p-3">
                  <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
                    <MapPin className="h-3.5 w-3.5" />
                    Location
                  </div>
                  <p className="mt-2 text-sm font-semibold text-[var(--color-text)]">
                    {selected.location}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                    {selected.category}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[var(--color-text)]">
                  Activity description
                </h3>
                <p className="mt-2 whitespace-pre-wrap rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 text-sm leading-7 text-[var(--color-text-muted)]">
                  {selected.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${categoryStyle(selected.category)}`}>
                  {selected.category}
                </span>
                <span className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${statusStyle(selected.status)}`}>
                  {selected.status}
                </span>
              </div>
            </div>

            <div className="flex justify-end border-t border-[var(--color-border)] p-4">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-xl border border-[var(--color-border)] px-4 py-2.5 text-sm font-semibold text-[var(--color-text)] hover:bg-[var(--color-action-soft)]"
              >
                Close
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
