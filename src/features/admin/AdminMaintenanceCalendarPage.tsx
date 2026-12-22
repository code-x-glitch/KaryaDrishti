
import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ClipboardList,
  Filter,
  Wrench,
} from 'lucide-react';
import { initialOrders, type WorkOrder } from './AdminMaintenancePage';

type CalendarEvent = {
  order: WorkOrder;
  type: 'Scheduled' | 'Due';
};

const statusOptions = [
  'All statuses',
  'Pending',
  'Assigned',
  'In Progress',
  'Completed',
  'Cancelled',
];

const priorityOptions = [
  'All priorities',
  'Low',
  'Medium',
  'High',
  'Critical',
];

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDate(dateString: string) {
  if (!dateString) return 'Not set';

  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getStatusStyle(status: string) {
  switch (status) {
    case 'Completed':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'In Progress':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'Assigned':
      return 'bg-violet-50 text-violet-700 border-violet-200';
    case 'Pending':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'Cancelled':
      return 'bg-gray-100 text-gray-600 border-gray-200';
    default:
      return 'bg-gray-100 text-gray-600 border-gray-200';
  }
}

function getPriorityStyle(priority: string) {
  switch (priority) {
    case 'Critical':
      return 'bg-red-50 text-red-700';
    case 'High':
      return 'bg-orange-50 text-orange-700';
    case 'Medium':
      return 'bg-amber-50 text-amber-700';
    default:
      return 'bg-gray-100 text-gray-600';
  }
}

function getEventDot(priority: string) {
  switch (priority) {
    case 'Critical':
      return 'bg-red-500';
    case 'High':
      return 'bg-orange-500';
    case 'Medium':
      return 'bg-amber-500';
    default:
      return 'bg-teal-500';
  }
}

export function AdminMaintenanceCalendarPage() {
  const today = new Date();

  const [visibleMonth, setVisibleMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [selectedDate, setSelectedDate] = useState(toDateKey(today));
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [priorityFilter, setPriorityFilter] = useState('All priorities');

  const filteredOrders = useMemo(() => {
    return initialOrders.filter((order) => {
      const matchesStatus =
        statusFilter === 'All statuses' || order.status === statusFilter;

      const matchesPriority =
        priorityFilter === 'All priorities' ||
        order.priority === priorityFilter;

      return matchesStatus && matchesPriority;
    });
  }, [statusFilter, priorityFilter]);

  const calendarDays = useMemo(() => {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const mondayOffset = (firstDay.getDay() + 6) % 7;
    const gridStart = new Date(year, month, 1 - mondayOffset);

    return Array.from({ length: 42 }, (_, index) => {
      return new Date(
        gridStart.getFullYear(),
        gridStart.getMonth(),
        gridStart.getDate() + index,
      );
    });
  }, [visibleMonth]);

  const eventsByDate = useMemo(() => {
    const events: Record<string, CalendarEvent[]> = {};

    filteredOrders.forEach((order) => {
      const scheduledKey = order.scheduledDate;
      const dueKey = order.dueDate;

      if (!events[scheduledKey]) events[scheduledKey] = [];
      events[scheduledKey].push({ order, type: 'Scheduled' });

      if (dueKey && dueKey !== scheduledKey) {
        if (!events[dueKey]) events[dueKey] = [];
        events[dueKey].push({ order, type: 'Due' });
      }
    });

    return events;
  }, [filteredOrders]);

  const selectedEvents = useMemo(() => {
    return eventsByDate[selectedDate] || [];
  }, [eventsByDate, selectedDate]);
  const upcomingOrders = useMemo(() => {
  return filteredOrders
    .filter(
      (order) =>
        order.scheduledDate >= selectedDate &&
        order.status !== 'Completed' &&
        order.status !== 'Cancelled',
    )
    .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate))
    .slice(0, 3);
}, [filteredOrders, selectedDate]);

const monthlySummary = useMemo(() => {
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();

  const monthOrders = filteredOrders.filter((order) => {
    const scheduled = new Date(`${order.scheduledDate}T00:00:00`);
    const due = new Date(`${order.dueDate}T00:00:00`);

    return (
      (scheduled.getFullYear() === year && scheduled.getMonth() === month) ||
      (due.getFullYear() === year && due.getMonth() === month)
    );
  });

  return {
    scheduled: monthOrders.filter((order) => {
      const date = new Date(`${order.scheduledDate}T00:00:00`);
      return date.getFullYear() === year && date.getMonth() === month;
    }).length,
    due: monthOrders.filter((order) => {
      const date = new Date(`${order.dueDate}T00:00:00`);
      return date.getFullYear() === year && date.getMonth() === month;
    }).length,
    completed: monthOrders.filter((order) => order.status === 'Completed').length,
    active: monthOrders.filter(
      (order) => order.status !== 'Completed' && order.status !== 'Cancelled',
    ).length,
  };
}, [filteredOrders, visibleMonth]);

  const selectedDateObject = new Date(
    Number(selectedDate.slice(0, 4)),
    Number(selectedDate.slice(5, 7)) - 1,
    Number(selectedDate.slice(8, 10)),
  );

  const overdueCount = initialOrders.filter(
    (order) =>
      order.dueDate < toDateKey(today) &&
      order.status !== 'Completed' &&
      order.status !== 'Cancelled',
  ).length;

  const scheduledCount = initialOrders.filter(
    (order) => order.status !== 'Completed' && order.status !== 'Cancelled',
  ).length;

  const inProgressCount = initialOrders.filter(
    (order) => order.status === 'In Progress',
  ).length;

  const criticalCount = initialOrders.filter(
    (order) =>
      order.priority === 'Critical' &&
      order.status !== 'Completed' &&
      order.status !== 'Cancelled',
  ).length;

  function changeMonth(direction: number) {
    setVisibleMonth(
      new Date(
        visibleMonth.getFullYear(),
        visibleMonth.getMonth() + direction,
        1,
      ),
    );
  }

  function goToToday() {
    const now = new Date();
    setVisibleMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDate(toDateKey(now));
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="section-kicker mb-3">Operations / Scheduling</p>
        <h1 className="page-title">Maintenance Calendar</h1>
        <p className="mt-3 max-w-[760px] text-[15px] leading-[1.8] text-[var(--color-text-muted)]">
          View scheduled maintenance, upcoming deadlines, and work-order
          activities across your infrastructure.
        </p>
        <p className="mt-2 text-xs text-[var(--color-text-muted)]">
          Demonstration data · Changes made on the Maintenance & Assignments
          page are not yet synchronised with this calendar.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[var(--color-text-muted)]">
              Active work orders
            </span>
            <ClipboardList className="h-5 w-5 text-[var(--color-action)]" />
          </div>
          <p className="mt-3 text-3xl font-semibold text-[var(--color-text)]">
            {scheduledCount}
          </p>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Excluding completed and cancelled
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[var(--color-text-muted)]">
              In progress
            </span>
            <Wrench className="h-5 w-5 text-blue-600" />
          </div>
          <p className="mt-3 text-3xl font-semibold text-[var(--color-text)]">
            {inProgressCount}
          </p>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Currently being worked on
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[var(--color-text-muted)]">
              Critical priority
            </span>
            <AlertTriangle className="h-5 w-5 text-red-600" />
          </div>
          <p className="mt-3 text-3xl font-semibold text-[var(--color-text)]">
            {criticalCount}
          </p>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Active critical work orders
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[var(--color-text-muted)]">
              Overdue
            </span>
            <Clock className="h-5 w-5 text-orange-600" />
          </div>
          <p className="mt-3 text-3xl font-semibold text-[var(--color-text)]">
            {overdueCount}
          </p>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Past due and not completed
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
          <Filter className="h-4 w-4 text-[var(--color-action)]" />
          Filter calendar
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="min-h-10 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-action)]"
        >
          {statusOptions.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <select
          value={priorityFilter}
          onChange={(event) => setPriorityFilter(event.target.value)}
          className="min-h-10 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-action)]"
        >
          {priorityOptions.map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => {
            setStatusFilter('All statuses');
            setPriorityFilter('All priorities');
          }}
          className="text-sm font-medium text-[var(--color-action)] hover:underline sm:ml-auto"
        >
          Clear filters
        </button>
      </div>

      {/* Calendar and selected-day panel */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.85fr)]">
        <section className="min-w-0 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-[var(--color-text)]">
                {visibleMonth.toLocaleDateString('en-IN', {
                  month: 'long',
                  year: 'numeric',
                })}
              </h2>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                Select a date to view its maintenance activities
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goToToday}
                className="rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm font-medium text-[var(--color-text)] hover:bg-[var(--color-action-soft)]"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                aria-label="Previous month"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text)] hover:bg-[var(--color-action-soft)]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => changeMonth(1)}
                aria-label="Next month"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text)] hover:bg-[var(--color-action-soft)]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-[var(--color-border)] pb-2">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
              <div
                key={day}
                className="text-center text-[11px] font-semibold uppercase tracking-wide text-[var(--color-text-muted)] sm:text-xs"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {calendarDays.map((date) => {
              const dateKey = toDateKey(date);
              const isCurrentMonth =
                date.getMonth() === visibleMonth.getMonth();
              const isSelected = dateKey === selectedDate;
              const isToday = dateKey === toDateKey(today);
              const events = eventsByDate[dateKey] || [];

              return (
                <button
                  type="button"
                  key={dateKey}
                  onClick={() => setSelectedDate(dateKey)}
                  className={`min-h-[100px] min-w-0 border-b border-r border-[var(--color-border)] p-1.5 text-left transition-colors sm:min-h-[118px] sm:p-2 ${
                    isSelected
                      ? 'bg-[var(--color-action-soft)] ring-2 ring-inset ring-[var(--color-action)]'
                      : 'hover:bg-[var(--color-action-soft)]'
                  } ${!isCurrentMonth ? 'opacity-40' : ''}`}
                >
                  <div className="mb-1 flex items-center justify-between">
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                        isToday
                          ? 'bg-[var(--color-action)] text-white'
                          : 'text-[var(--color-text)]'
                      }`}
                    >
                      {date.getDate()}
                    </span>
                    {events.length > 0 && (
                      <span className="text-[10px] text-[var(--color-text-muted)]">
                        {events.length}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    
{events.slice(0, 2).map((item, index) => (
  <div
    key={`${item.order.id}-${item.type}-${index}`}
    className={`flex min-w-0 items-center gap-1 rounded-md border px-1 py-1 ${
      item.type === 'Due'
        ? 'border-orange-500/30 bg-orange-500/10'
        : 'border-[var(--color-action)]/25 bg-[var(--color-action-soft)]'
    }`}
  >
    <span
      className={`h-1.5 w-1.5 shrink-0 rounded-full ${getEventDot(item.order.priority)}`}
    />
    <span
      className={`shrink-0 text-[8px] font-bold sm:text-[9px] ${
        item.type === 'Due'
          ? 'text-orange-600'
          : 'text-[var(--color-action)]'
      }`}
    >
      {item.type === 'Due' ? 'DUE' : 'PLAN'}
    </span>
    <span className="min-w-0 truncate text-[9px] font-medium text-[var(--color-text)] sm:text-[10px]">
      {item.order.title}
    </span>
  </div>
))}


                    {events.length > 2 && (
                      <p className="pl-1 text-[9px] font-medium text-[var(--color-action)]">
                        +{events.length - 2} more
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[var(--color-text-muted)]">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-red-500" />
              Critical
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-orange-500" />
              High
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Medium
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-teal-500" />
              Low
            </span>
          </div>
        </section>

        {/* Selected date details */}
        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
          <div className="mb-5">
            <div className="flex items-center gap-2 text-sm font-medium text-[var(--color-action)]">
              <CalendarDays className="h-4 w-4" />
              Selected date
            </div>
            <h2 className="mt-2 text-xl font-semibold text-[var(--color-text)]">
              {selectedDateObject.toLocaleDateString('en-IN', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </h2>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              {selectedEvents.length} calendar event
              {selectedEvents.length === 1 ? '' : 's'} on this date
            </p>
          </div>

          <div className="space-y-3">
            {selectedEvents.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--color-border)] px-4 py-10 text-center">
                <CalendarDays className="mx-auto h-8 w-8 text-[var(--color-text-muted)]" />
                <p className="mt-3 text-sm font-medium text-[var(--color-text)]">
                  No maintenance events
                </p>
                <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
                  There are no scheduled or due work orders for this date
                  with the current filters.
                </p>
              </div>
            ) : (
              selectedEvents.map((item, index) => (
                <article
                  key={`${item.order.id}-${item.type}-${index}`}
                  className="rounded-xl border border-[var(--color-border)] p-3"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[var(--color-text-muted)]">
                      {item.order.id}
                    </span>
                    <span
                      className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
                        item.type === 'Due'
                          ? 'bg-orange-50 text-orange-700'
                          : 'bg-teal-50 text-teal-700'
                      }`}
                    >
                      {item.type === 'Due' ? 'Due date' : 'Scheduled'}
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold text-[var(--color-text)]">
                    {item.order.title}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                    {item.order.asset}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <span
                      className={`rounded-full border px-2 py-1 text-[10px] font-semibold ${getStatusStyle(item.order.status)}`}
                    >
                      {item.order.status}
                    </span>
                    <span
                      className={`rounded-full px-2 py-1 text-[10px] font-semibold ${getPriorityStyle(item.order.priority)}`}
                    >
                      {item.order.priority} priority
                    </span>
                  </div>

                  <div className="mt-3 space-y-1.5 border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-text-muted)]">
                    <p>
                      <span className="font-medium text-[var(--color-text)]">
                        Assigned to:
                      </span>{' '}
                      {item.order.staff}
                    </p>
                    <p>
                      <span className="font-medium text-[var(--color-text)]">
                        Scheduled:
                      </span>{' '}
                      {formatDate(item.order.scheduledDate)}
                    </p>
                    <p>
                      <span className="font-medium text-[var(--color-text)]">
                        Due:
                      </span>{' '}
                      {formatDate(item.order.dueDate)}
                    </p>
                  </div>
                </article>
              ))
            )}
          </div>

<div className="mt-6 border-t border-[var(--color-border)] pt-5">
  <div className="mb-4 flex items-center justify-between gap-2">
    <div>
      <h3 className="text-sm font-semibold text-[var(--color-text)]">
        Upcoming maintenance
      </h3>
      <p className="mt-1 text-xs text-[var(--color-text-muted)]">
        Next scheduled active tasks
      </p>
    </div>
    <Clock className="h-4 w-4 text-[var(--color-action)]" />
  </div>

  {upcomingOrders.length === 0 ? (
    <p className="rounded-xl border border-dashed border-[var(--color-border)] p-4 text-center text-xs text-[var(--color-text-muted)]">
      No upcoming active maintenance tasks.
    </p>
  ) : (
    <div className="space-y-3">
      {upcomingOrders.map((order) => (
        <div
          key={order.id}
          className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[var(--color-text)]">
                {order.title}
              </p>
              <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
                {order.id}
              </p>
            </div>
            <span
              className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${getPriorityStyle(order.priority)}`}
            >
              {order.priority}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="flex items-center gap-1.5 text-[var(--color-text-muted)]">
              <CalendarDays className="h-3.5 w-3.5" />
              {formatDate(order.scheduledDate)}
            </span>
            <span
              className={`rounded-full border px-2 py-1 text-[10px] font-semibold ${getStatusStyle(order.status)}`}
            >
              {order.status}
            </span>
          </div>
        </div>
      ))}
    </div>
  )}
</div>

        </section>
      </div>

{/* Monthly activity summary */}
<section className="space-y-4">
  <div>
    <h2 className="text-lg font-semibold text-[var(--color-text)]">
      Monthly activity summary
    </h2>
    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
      {visibleMonth.toLocaleDateString('en-IN', {
        month: 'long',
        year: 'numeric',
      })} · Based on the current calendar filters
    </p>
  </div>

  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
    {[
      {
        label: 'Scheduled events',
        value: monthlySummary.scheduled,
        description: 'Work orders scheduled this month',
        icon: CalendarDays,
        color: 'text-[var(--color-action)]',
        background: 'bg-[var(--color-action-soft)]',
      },
      {
        label: 'Due-date events',
        value: monthlySummary.due,
        description: 'Deadlines falling this month',
        icon: Clock,
        color: 'text-orange-600',
        background: 'bg-orange-500/10',
      },
      {
        label: 'Completed',
        value: monthlySummary.completed,
        description: 'Completed work orders',
        icon: CheckCircle2,
        color: 'text-emerald-600',
        background: 'bg-emerald-500/10',
      },
      {
        label: 'Active work orders',
        value: monthlySummary.active,
        description: 'Not completed or cancelled',
        icon: ClipboardList,
        color: 'text-blue-600',
        background: 'bg-blue-500/10',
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
            <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.background}`}>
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
</section>

      {/* Upcoming work orders */}
      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-[var(--color-text)]">
              Maintenance schedule
            </h2>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Work orders included in the current calendar filters
            </p>
          </div>
          <span className="rounded-full bg-[var(--color-action-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-action)]">
            {filteredOrders.length} work orders
          </span>
        </div>

        {filteredOrders.length === 0 ? (
          <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">
            No work orders match the selected filters.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-[11px] uppercase tracking-wide text-[var(--color-text-muted)]">
                  <th className="py-3 pr-4 font-semibold">Work order</th>
                  <th className="py-3 pr-4 font-semibold">Assigned staff</th>
                  <th className="py-3 pr-4 font-semibold">Scheduled</th>
                  <th className="py-3 pr-4 font-semibold">Due date</th>
                  <th className="py-3 pr-4 font-semibold">Priority</th>
                  <th className="py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders
                  .slice()
                  .sort((a, b) =>
                    a.scheduledDate.localeCompare(b.scheduledDate),
                  )
                  .map((order) => (
                    <tr
                      key={order.id}
                      className="border-b border-[var(--color-border)] last:border-0"
                    >
                      <td className="py-3 pr-4">
                        <p className="font-medium text-[var(--color-text)]">
                          {order.title}
                        </p>
                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                          {order.id}
                        </p>
                      </td>
                      <td className="py-3 pr-4 text-[var(--color-text-muted)]">
                        {order.staff}
                      </td>
                      <td className="py-3 pr-4 text-[var(--color-text-muted)]">
                        {formatDate(order.scheduledDate)}
                      </td>
                      <td className="py-3 pr-4 text-[var(--color-text-muted)]">
                        {formatDate(order.dueDate)}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`rounded-full px-2 py-1 text-xs font-semibold ${getPriorityStyle(order.priority)}`}
                        >
                          {order.priority}
                        </span>
                      </td>
                      <td className="py-3">
                        <span
                          className={`rounded-full border px-2 py-1 text-xs font-semibold ${getStatusStyle(order.status)}`}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="flex items-start gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-xs leading-5 text-[var(--color-text-muted)]">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-action)]" />
        <p>
          This calendar currently uses local demonstration work orders. Live
          scheduling, permissions, and database synchronisation will be
          implemented in a later phase.
        </p>
      </div>
    </div>
  );
}
