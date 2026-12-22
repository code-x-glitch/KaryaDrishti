
import { useMemo, useState } from 'react';
import {
  Search,
  MessageSquare,
  Lightbulb,
  Clock,
  CheckCircle2,
  Eye,
  X,
  Filter,
  Send,
  UserRound,
  CalendarDays,
  AlertTriangle,
} from 'lucide-react';

type FeedbackStatus = 'New' | 'Under Review' | 'Resolved' | 'Rejected';
type FeedbackPriority = 'Low' | 'Medium' | 'High';

interface FeedbackItem {
  id: string;
  title: string;
  message: string;
  citizen: string;
  email: string;
  category: string;
  priority: FeedbackPriority;
  status: FeedbackStatus;
  date: string;
  response: string;
}

const initialFeedback: FeedbackItem[] = [
  {
    id: 'FB-2026-001',
    title: 'Streetlights not working near the main road',
    message:
      'Several streetlights near the main road have stopped working. The area becomes very dark at night and creates safety concerns for pedestrians.',
    citizen: 'Rahul Sharma',
    email: 'rahul@example.com',
    category: 'Electricity',
    priority: 'High',
    status: 'New',
    date: '2026-12-20',
    response: '',
  },
  {
    id: 'FB-2026-002',
    title: 'Suggestion for better waste collection',
    message:
      'Waste collection in our locality is irregular. A fixed collection schedule would help residents manage household waste more effectively.',
    citizen: 'Priya Nair',
    email: 'priya@example.com',
    category: 'Sanitation',
    priority: 'Medium',
    status: 'Under Review',
    date: '2026-12-19',
    response: '',
  },
  {
    id: 'FB-2026-003',
    title: 'Request for road repair',
    message:
      'There are potholes near the school entrance. Please inspect the road and arrange repairs to improve safety.',
    citizen: 'Arjun Kumar',
    email: 'arjun@example.com',
    category: 'Roads',
    priority: 'High',
    status: 'Resolved',
    date: '2026-12-17',
    response: 'The road repair request has been reviewed and marked as resolved in this demonstration.',
  },
  {
    id: 'FB-2026-004',
    title: 'Suggestion to add more public benches',
    message:
      'It would be helpful to install additional benches in the public park for senior citizens and families.',
    citizen: 'Meera Rao',
    email: 'meera@example.com',
    category: 'Public Facilities',
    priority: 'Low',
    status: 'New',
    date: '2026-12-16',
    response: '',
  },
  {
    id: 'FB-2026-005',
    title: 'Drainage water overflowing',
    message:
      'The drainage channel near Ward 4 is overflowing during regular rainfall. Please inspect the drainage system.',
    citizen: 'Kiran Patel',
    email: 'kiran@example.com',
    category: 'Drainage',
    priority: 'High',
    status: 'Under Review',
    date: '2026-12-15',
    response: '',
  },
  {
    id: 'FB-2026-006',
    title: 'Request for additional dustbins',
    message:
      'There are not enough dustbins around the market area. Additional bins could help maintain cleanliness.',
    citizen: 'Ananya Das',
    email: 'ananya@example.com',
    category: 'Sanitation',
    priority: 'Medium',
    status: 'Rejected',
    date: '2026-12-12',
    response: 'This suggestion is being deferred in this demonstration due to existing infrastructure constraints.',
  },
];

const statusOptions: FeedbackStatus[] = [
  'New',
  'Under Review',
  'Resolved',
  'Rejected',
];

const categoryOptions = [
  'All categories',
  'Electricity',
  'Sanitation',
  'Roads',
  'Public Facilities',
  'Drainage',
];

function formatDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function statusStyle(status: FeedbackStatus) {
  switch (status) {
    case 'New':
      return 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20';
    case 'Under Review':
      return 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20';
    case 'Resolved':
      return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20';
    case 'Rejected':
      return 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20';
  }
}

function priorityStyle(priority: FeedbackPriority) {
  switch (priority) {
    case 'High':
      return 'bg-rose-500/10 text-rose-700 dark:text-rose-300';
    case 'Medium':
      return 'bg-amber-500/10 text-amber-700 dark:text-amber-300';
    case 'Low':
      return 'bg-slate-500/10 text-slate-600 dark:text-slate-300';
  }
}

export function AdminFeedbackPage() {
  const [feedback, setFeedback] = useState(initialFeedback);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [categoryFilter, setCategoryFilter] = useState('All categories');
  const [priorityFilter, setPriorityFilter] = useState('All priorities');
  const [selected, setSelected] = useState<FeedbackItem | null>(null);
  const [response, setResponse] = useState('');

  const filteredFeedback = useMemo(() => {
    const query = search.trim().toLowerCase();

    return feedback.filter((item) => {
      const matchesSearch =
        !query ||
        item.id.toLowerCase().includes(query) ||
        item.title.toLowerCase().includes(query) ||
        item.citizen.toLowerCase().includes(query) ||
        item.message.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === 'All statuses' || item.status === statusFilter;

      const matchesCategory =
        categoryFilter === 'All categories' ||
        item.category === categoryFilter;

      const matchesPriority =
        priorityFilter === 'All priorities' ||
        item.priority === priorityFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory &&
        matchesPriority
      );
    });
  }, [feedback, search, statusFilter, categoryFilter, priorityFilter]);

  const newCount = feedback.filter((item) => item.status === 'New').length;
  const reviewCount = feedback.filter(
    (item) => item.status === 'Under Review',
  ).length;
  const resolvedCount = feedback.filter(
    (item) => item.status === 'Resolved',
  ).length;

  function updateSelectedStatus(status: FeedbackStatus) {
    if (!selected) return;

    const updated = { ...selected, status };
    setFeedback((current) =>
      current.map((item) => (item.id === updated.id ? updated : item)),
    );
    setSelected(updated);
  }

  function saveResponse() {
    if (!selected || !response.trim()) return;

    const updated = { ...selected, response: response.trim() };

    setFeedback((current) =>
      current.map((item) => (item.id === updated.id ? updated : item)),
    );
    setSelected(updated);
    setResponse('');
  }

  function openDetails(item: FeedbackItem) {
    setSelected(item);
    setResponse(item.response);
  }

  function clearFilters() {
    setSearch('');
    setStatusFilter('All statuses');
    setCategoryFilter('All categories');
    setPriorityFilter('All priorities');
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="section-kicker mb-3">Community / Engagement</p>
        <h1 className="page-title">Feedback & Suggestions</h1>
        <p className="mt-3 max-w-[760px] text-[15px] leading-[1.8] text-[var(--color-text-muted)]">
          Review community feedback, evaluate suggestions, and manage
          responses to improve local infrastructure and public services.
        </p>
        <p className="mt-2 text-xs text-[var(--color-text-muted)]">
          Demonstration data · Feedback changes are stored locally in this page only.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: 'Total feedback',
            value: feedback.length,
            description: 'All community submissions',
            icon: MessageSquare,
            color: 'text-[var(--color-action)]',
            background: 'bg-[var(--color-action-soft)]',
          },
          {
            label: 'New submissions',
            value: newCount,
            description: 'Awaiting initial review',
            icon: Lightbulb,
            color: 'text-sky-600 dark:text-sky-400',
            background: 'bg-sky-500/10',
          },
          {
            label: 'Under review',
            value: reviewCount,
            description: 'Currently being evaluated',
            icon: Clock,
            color: 'text-amber-600 dark:text-amber-400',
            background: 'bg-amber-500/10',
          },
          {
            label: 'Resolved',
            value: resolvedCount,
            description: 'Successfully addressed',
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

      {/* Search and filters */}
      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
          <Filter className="h-4 w-4 text-[var(--color-action)]" />
          Search and filter feedback
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1.5fr)_repeat(3,minmax(150px,1fr))_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search title, ID, citizen..."
              className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] pl-9 pr-3 text-sm text-[var(--color-text)] outline-none placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-action)]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-action)]"
          >
            <option>All statuses</option>
            {statusOptions.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-action)]"
          >
            {categoryOptions.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(event) => setPriorityFilter(event.target.value)}
            className="h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-action)]"
          >
            <option>All priorities</option>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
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

      {/* Feedback list */}
      <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] p-4 sm:p-5">
          <div>
            <h2 className="text-lg font-semibold text-[var(--color-text)]">
              Community submissions
            </h2>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Review individual feedback and manage its status.
            </p>
          </div>
          <span className="rounded-full bg-[var(--color-action-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--color-action)]">
            {filteredFeedback.length} submissions
          </span>
        </div>

        {filteredFeedback.length === 0 ? (
          <div className="px-4 py-14 text-center">
            <MessageSquare className="mx-auto h-9 w-9 text-[var(--color-text-muted)]" />
            <h3 className="mt-3 text-sm font-semibold text-[var(--color-text)]">
              No feedback found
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
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-border)] text-[11px] uppercase tracking-wide text-[var(--color-text-muted)]">
                    <th className="px-5 py-3 font-semibold">Submission</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold">Priority</th>
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFeedback.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-action-soft)]/40"
                    >
                      <td className="max-w-[360px] px-5 py-4">
                        <p className="truncate font-semibold text-[var(--color-text)]">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                          {item.id} · {item.citizen}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-[var(--color-text-muted)]">
                        {item.category}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${priorityStyle(item.priority)}`}
                        >
                          {item.priority}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-xs text-[var(--color-text-muted)]">
                        {formatDate(item.date)}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${statusStyle(item.status)}`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => openDetails(item)}
                          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-[var(--color-action)] hover:bg-[var(--color-action-soft)]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile and tablet cards */}
            <div className="grid grid-cols-1 gap-3 p-4 lg:hidden">
              {filteredFeedback.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[var(--color-text-muted)]">
                      {item.id}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${statusStyle(item.status)}`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-semibold text-[var(--color-text)]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                    {item.citizen} · {item.category}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${priorityStyle(item.priority)}`}>
                      {item.priority} priority
                    </span>
                    <button
                      type="button"
                      onClick={() => openDetails(item)}
                      className="text-xs font-semibold text-[var(--color-action)] hover:underline"
                    >
                      View details
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      <div className="flex items-start gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-xs leading-5 text-[var(--color-text-muted)]">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-action)]" />
        <p>
          This page uses demonstration feedback. Status updates and responses
          remain local and are not sent to citizens or saved to a database.
        </p>
      </div>

      {/* Feedback details modal */}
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
            aria-labelledby="feedback-modal-title"
            className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] p-5">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--color-action)]">
                  FEEDBACK DETAILS · {selected.id}
                </p>
                <h2
                  id="feedback-modal-title"
                  className="mt-2 text-lg font-semibold text-[var(--color-text)]"
                >
                  {selected.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close feedback details"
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
                    Citizen
                  </div>
                  <p className="mt-2 text-sm font-semibold text-[var(--color-text)]">
                    {selected.citizen}
                  </p>
                  <p className="mt-1 break-all text-xs text-[var(--color-text-muted)]">
                    {selected.email}
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--color-bg)] p-3">
                  <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
                    <CalendarDays className="h-3.5 w-3.5" />
                    Submitted
                  </div>
                  <p className="mt-2 text-sm font-semibold text-[var(--color-text)]">
                    {formatDate(selected.date)}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                    {selected.category}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[var(--color-text)]">
                  Citizen's message
                </h3>
                <p className="mt-2 whitespace-pre-wrap rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 text-sm leading-7 text-[var(--color-text-muted)]">
                  {selected.message}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${priorityStyle(selected.priority)}`}>
                  {selected.priority} priority
                </span>
                <span className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${statusStyle(selected.status)}`}>
                  {selected.status}
                </span>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[var(--color-text)]">
                  Update feedback status
                </label>
                <select
                  value={selected.status}
                  onChange={(event) =>
                    updateSelectedStatus(event.target.value as FeedbackStatus)
                  }
                  className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-action)]"
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[var(--color-text)]">
                  Administrative response
                </label>
                <textarea
                  value={response}
                  onChange={(event) => setResponse(event.target.value)}
                  rows={4}
                  placeholder="Write an internal demonstration response..."
                  className="w-full resize-y rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-sm leading-6 text-[var(--color-text)] outline-none placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-action)]"
                />
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[11px] text-[var(--color-text-muted)]">
                    Demo only. This response will not be emailed.
                  </p>
                  <button
                    type="button"
                    onClick={saveResponse}
                    disabled={!response.trim()}
                    className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-action)] px-4 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Save response
                  </button>
                </div>
              </div>

              {selected.response && (
                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-action-soft)] p-4">
                  <p className="text-xs font-semibold text-[var(--color-action)]">
                    Saved demonstration response
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[var(--color-text)]">
                    {selected.response}
                  </p>
                </div>
              )}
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
