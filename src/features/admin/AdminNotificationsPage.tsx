
import { useMemo, useState } from 'react';
import {
  Bell,
  Check,
  CheckCheck,
  Clock,
  FileText,
  Filter,
  Info,
  Search,
  ShieldAlert,
  Trash2,
  UserRound,
  Wrench,
  X,
  AlertTriangle,
  Package,
} from 'lucide-react';

type NotificationCategory =
  | 'Reports'
  | 'Maintenance'
  | 'Staff'
  | 'Assets'
  | 'System';

type NotificationPriority = 'Low' | 'Medium' | 'High' | 'Critical';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  priority: NotificationPriority;
  date: string;
  time: string;
  read: boolean;
  reference: string;
  actor: string;
}

const initialNotifications: NotificationItem[] = [
  {
    id: 'NTF-001',
    title: 'New infrastructure report received',
    message:
      'A citizen submitted a new report about a damaged road surface near Central Avenue. Review the report and decide whether maintenance action is required.',
    category: 'Reports',
    priority: 'High',
    date: '2026-12-22',
    time: '10:45 AM',
    read: false,
    reference: 'KD-099',
    actor: 'Rahul Sharma',
  },
  {
    id: 'NTF-002',
    title: 'Critical maintenance work pending',
    message:
      'The drainage cleaning work order for Ward 4 has critical priority. Please ensure the assigned maintenance team reviews the task.',
    category: 'Maintenance',
    priority: 'Critical',
    date: '2026-12-22',
    time: '09:30 AM',
    read: false,
    reference: 'WO-2026-002',
    actor: 'System',
  },
  {
    id: 'NTF-003',
    title: 'Maintenance work started',
    message:
      'Taylor Staff has started the streetlight repair work scheduled for Main Road.',
    category: 'Maintenance',
    priority: 'Medium',
    date: '2026-12-22',
    time: '08:50 AM',
    read: false,
    reference: 'WO-2026-001',
    actor: 'Taylor Staff',
  },
  {
    id: 'NTF-004',
    title: 'Staff application awaiting review',
    message:
      'A new maintenance staff application is waiting for administrator review and approval.',
    category: 'Staff',
    priority: 'High',
    date: '2026-12-21',
    time: '04:15 PM',
    read: false,
    reference: 'APP-006',
    actor: 'System',
  },
  {
    id: 'NTF-005',
    title: 'Asset record updated',
    message:
      'The streetlight asset record was updated following a maintenance inspection.',
    category: 'Assets',
    priority: 'Low',
    date: '2026-12-21',
    time: '01:20 PM',
    read: true,
    reference: 'AST-001',
    actor: 'Administrator',
  },
  {
    id: 'NTF-006',
    title: 'Drainage blockage report received',
    message:
      'A citizen reported a blocked drainage channel in Ward 4. The report is available for administrative review.',
    category: 'Reports',
    priority: 'Medium',
    date: '2026-12-20',
    time: '11:10 AM',
    read: true,
    reference: 'KD-100',
    actor: 'Priya Nair',
  },
  {
    id: 'NTF-007',
    title: 'Water pipeline maintenance completed',
    message:
      'The assigned maintenance team marked the water pipeline inspection and repair task as completed.',
    category: 'Maintenance',
    priority: 'Medium',
    date: '2026-12-19',
    time: '03:40 PM',
    read: true,
    reference: 'WO-2026-004',
    actor: 'Taylor Staff',
  },
  {
    id: 'NTF-008',
    title: 'System demonstration mode active',
    message:
      'The administrator dashboard is currently displaying local demonstration data. Live notification delivery will be enabled during backend integration.',
    category: 'System',
    priority: 'Low',
    date: '2026-12-18',
    time: '09:00 AM',
    read: true,
    reference: 'SYS-008',
    actor: 'System',
  },
];

const categories = [
  'All categories',
  'Reports',
  'Maintenance',
  'Staff',
  'Assets',
  'System',
] as const;

const priorities = [
  'All priorities',
  'Critical',
  'High',
  'Medium',
  'Low',
] as const;

const statusOptions = ['All', 'Unread', 'Read'] as const;

function formatDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);

  return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function categoryStyle(category: NotificationCategory) {
  switch (category) {
    case 'Reports':
      return 'bg-sky-500/10 text-sky-700 dark:text-sky-300';
    case 'Maintenance':
      return 'bg-amber-500/10 text-amber-700 dark:text-amber-300';
    case 'Staff':
      return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
    case 'Assets':
      return 'bg-violet-500/10 text-violet-700 dark:text-violet-300';
    case 'System':
      return 'bg-slate-500/10 text-slate-700 dark:text-slate-300';
  }
}

function priorityStyle(priority: NotificationPriority) {
  switch (priority) {
    case 'Critical':
      return 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20';
    case 'High':
      return 'bg-orange-500/10 text-orange-700 dark:text-orange-300 border-orange-500/20';
    case 'Medium':
      return 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20';
    case 'Low':
      return 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/20';
  }
}

function CategoryIcon({ category }: { category: NotificationCategory }) {
  const className = 'h-5 w-5';

  switch (category) {
    case 'Reports':
      return <FileText className={className} />;
    case 'Maintenance':
      return <Wrench className={className} />;
    case 'Staff':
      return <UserRound className={className} />;
    case 'Assets':
      return <Package className={className} />;
    case 'System':
      return <Info className={className} />;
  }
}

export function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] =
    useState<(typeof categories)[number]>('All categories');
  const [priorityFilter, setPriorityFilter] =
    useState<(typeof priorities)[number]>('All priorities');
  const [statusFilter, setStatusFilter] =
    useState<(typeof statusOptions)[number]>('All');
  const [selected, setSelected] = useState<NotificationItem | null>(null);

  const unreadCount = notifications.filter((item) => !item.read).length;
  const criticalCount = notifications.filter(
    (item) => item.priority === 'Critical' && !item.read,
  ).length;
  const readCount = notifications.filter((item) => item.read).length;

  const filteredNotifications = useMemo(() => {
    const query = search.trim().toLowerCase();

    return notifications.filter((item) => {
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.message.toLowerCase().includes(query) ||
        item.id.toLowerCase().includes(query) ||
        item.reference.toLowerCase().includes(query) ||
        item.actor.toLowerCase().includes(query);

      const matchesCategory =
        categoryFilter === 'All categories' ||
        item.category === categoryFilter;

      const matchesPriority =
        priorityFilter === 'All priorities' ||
        item.priority === priorityFilter;

      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Unread' && !item.read) ||
        (statusFilter === 'Read' && item.read);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesPriority &&
        matchesStatus
      );
    });
  }, [notifications, search, categoryFilter, priorityFilter, statusFilter]);

  function updateNotification(id: string, read: boolean) {
    setNotifications((current) =>
      current.map((item) => (item.id === id ? { ...item, read } : item)),
    );
    setSelected((current) =>
      current?.id === id ? { ...current, read } : current,
    );
  }

  function markAllAsRead() {
    setNotifications((current) =>
      current.map((item) => ({ ...item, read: true })),
    );
    setSelected((current) => (current ? { ...current, read: true } : null));
  }

  function deleteNotification(id: string) {
    setNotifications((current) => current.filter((item) => item.id !== id));
    setSelected((current) => (current?.id === id ? null : current));
  }

  function clearFilters() {
    setSearch('');
    setCategoryFilter('All categories');
    setPriorityFilter('All priorities');
    setStatusFilter('All');
  }

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div>
        <p className="section-kicker mb-3">
          Administration / Communication centre
        </p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="page-title">Notifications</h1>
            <p className="mt-3 max-w-[760px] text-[15px] leading-[1.8] text-[var(--color-text-muted)]">
              Stay informed about citizen reports, maintenance activities,
              staff applications, and important system updates.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs font-medium text-[var(--color-text-muted)]">
            <Bell className="h-3.5 w-3.5 text-[var(--color-action)]" />
            Local demonstration
          </span>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: 'Total notifications',
            value: notifications.length,
            description: 'All available notifications',
            icon: Bell,
            iconStyle: 'bg-[var(--color-action-soft)] text-[var(--color-action)]',
          },
          {
            label: 'Unread',
            value: unreadCount,
            description: 'Require your attention',
            icon: Clock,
            iconStyle: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
          },
          {
            label: 'Critical unread',
            value: criticalCount,
            description: 'High-urgency unread alerts',
            icon: ShieldAlert,
            iconStyle: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
          },
          {
            label: 'Read',
            value: readCount,
            description: 'Already reviewed',
            icon: CheckCircleIcon,
            iconStyle: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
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
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.iconStyle}`}>
                  <Icon className="h-4 w-4" />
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

      {/* Filters and bulk action */}
      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
            <Filter className="h-4 w-4 text-[var(--color-action)]" />
            Filter notifications
          </div>
          <button
            type="button"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[var(--color-action)] hover:bg-[var(--color-action-soft)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CheckCheck className="h-4 w-4" />
            Mark all as read
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1.5fr)_repeat(3,minmax(145px,1fr))_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search title, ID, user..."
              className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] pl-9 pr-3 text-sm text-[var(--color-text)] outline-none placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-action)]"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value as (typeof categories)[number])}
            className="h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-action)]"
          >
            {categories.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(event) => setPriorityFilter(event.target.value as (typeof priorities)[number])}
            className="h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-action)]"
          >
            {priorities.map((priority) => (
              <option key={priority}>{priority}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as (typeof statusOptions)[number])}
            className="h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-action)]"
          >
            {statusOptions.map((status) => (
              <option key={status}>{status}</option>
            ))}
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

      {/* Notification list */}
      <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-[var(--color-text)]">
              Recent notifications
            </h2>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Showing {filteredNotifications.length} of {notifications.length} notifications
            </p>
          </div>
          {unreadCount > 0 && (
            <span className="rounded-full bg-[var(--color-action-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--color-action)]">
              {unreadCount} unread
            </span>
          )}
        </div>

        {filteredNotifications.length === 0 ? (
          <div className="px-4 py-14 text-center">
            <Bell className="mx-auto h-9 w-9 text-[var(--color-text-muted)]" />
            <h3 className="mt-3 text-sm font-semibold text-[var(--color-text)]">
              No notifications found
            </h3>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Try changing your search or filters.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 text-sm font-semibold text-[var(--color-action)] hover:underline"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[var(--color-border)]">
            {filteredNotifications.map((item) => (
              <article
                key={item.id}
                className={`flex flex-col gap-4 p-4 transition-colors hover:bg-[var(--color-action-soft)]/30 sm:flex-row sm:items-start sm:p-5 ${
                  !item.read ? 'bg-[var(--color-action-soft)]/15' : ''
                }`}
              >
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${categoryStyle(item.category)}`}>
                  <CategoryIcon category={item.category} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className={`text-sm text-[var(--color-text)] ${!item.read ? 'font-bold' : 'font-semibold'}`}>
                      {item.title}
                    </h3>
                    {!item.read && (
                      <span className="h-2 w-2 rounded-full bg-[var(--color-action)]" aria-label="Unread" />
                    )}
                  </div>

                  <p className="mt-1 line-clamp-2 text-sm leading-6 text-[var(--color-text-muted)]">
                    {item.message}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${categoryStyle(item.category)}`}>
                      {item.category}
                    </span>
                    <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${priorityStyle(item.priority)}`}>
                      {item.priority}
                    </span>
                    <span className="text-xs text-[var(--color-text-muted)]">
                      {item.actor} · {formatDate(item.date)} · {item.time}
                    </span>
                  </div>

                  <p className="mt-2 text-[11px] text-[var(--color-text-muted)]">
                    {item.id} · Reference: {item.reference}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1 sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setSelected(item)}
                    className="rounded-lg px-3 py-2 text-xs font-semibold text-[var(--color-action)] hover:bg-[var(--color-action-soft)]"
                  >
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() => updateNotification(item.id, !item.read)}
                    title={item.read ? 'Mark as unread' : 'Mark as read'}
                    aria-label={item.read ? 'Mark as unread' : 'Mark as read'}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-action-soft)] hover:text-[var(--color-action)]"
                  >
                    {item.read ? <Bell className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteNotification(item.id)}
                    title="Delete notification"
                    aria-label="Delete notification"
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-rose-500/10 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Information note */}
      <div className="flex items-start gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-xs leading-5 text-[var(--color-text-muted)]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-action)]" />
        <p>
          This page currently uses local demonstration notifications.
          Changes made here are temporary and will reset when the page is reloaded.
          Live alerts, delivery preferences, and permissions will be connected
          during backend integration.
        </p>
      </div>

      {/* Details modal */}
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
            aria-labelledby="notification-modal-title"
            className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] p-5">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--color-action)]">
                  NOTIFICATION DETAILS · {selected.id}
                </p>
                <h2
                  id="notification-modal-title"
                  className="mt-2 text-lg font-semibold text-[var(--color-text)]"
                >
                  {selected.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close notification details"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-action-soft)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5">
              <p className="text-sm leading-7 text-[var(--color-text-muted)]">
                {selected.message}
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  ['Category', selected.category],
                  ['Priority', selected.priority],
                  ['Date', formatDate(selected.date)],
                  ['Time', selected.time],
                  ['Related reference', selected.reference],
                  ['Triggered by', selected.actor],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl bg-[var(--color-bg)] p-3">
                    <p className="text-xs text-[var(--color-text-muted)]">{label}</p>
                    <p className="mt-1 text-sm font-semibold text-[var(--color-text)]">{value}</p>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <span className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${priorityStyle(selected.priority)}`}>
                  {selected.priority} priority
                </span>
                <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${categoryStyle(selected.category)}`}>
                  {selected.category}
                </span>
                <span className="text-xs text-[var(--color-text-muted)]">
                  {selected.read ? 'Read' : 'Unread'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap justify-between gap-2 border-t border-[var(--color-border)] p-4">
              <button
                type="button"
                onClick={() => {
                  deleteNotification(selected.id);
                }}
                className="inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-500/10"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => updateNotification(selected.id, !selected.read)}
                  className="rounded-xl border border-[var(--color-border)] px-3 py-2.5 text-sm font-semibold text-[var(--color-text)] hover:bg-[var(--color-action-soft)]"
                >
                  Mark as {selected.read ? 'unread' : 'read'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-xl bg-[var(--color-action)] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
                >
                  Close
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function CheckCircleIcon({ className }: { className?: string }) {
  return <CheckCheck className={className} />;
}
