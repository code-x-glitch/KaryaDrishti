import { createPortal } from 'react-dom';
import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserRound,
  Wrench,
  X,
} from 'lucide-react';
import { Button, Card, CardHeader } from '@/components/ui';

type WorkStatus =
  | 'Pending'
  | 'Assigned'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled';

type Priority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface WorkOrder {
  id: string;
  title: string;
  asset: string;
  category: string;
  description: string;
  staff: string;
  priority: Priority;
  status: WorkStatus;
  scheduledDate: string;
  dueDate: string;
  createdAt: string;
}

export const initialOrders: WorkOrder[] = [
  {
    id: 'WO-2026-001',
    title: 'Streetlight repair',
    asset: 'Streetlight - Main Road',
    category: 'Electrical',
    description: 'Repair the damaged streetlight and check its wiring.',
    staff: 'Taylor Staff',
    priority: 'High',
    status: 'In Progress',
    scheduledDate: '2026-12-20',
    dueDate: '2026-12-25',
    createdAt: '2026-12-18',
  },
  {
    id: 'WO-2026-002',
    title: 'Drainage cleaning',
    asset: 'Drainage System - Ward 4',
    category: 'Drainage',
    description: 'Clean the blocked drainage channel.',
    staff: 'Jordan Maintenance',
    priority: 'Critical',
    status: 'Assigned',
    scheduledDate: '2026-12-23',
    dueDate: '2026-12-24',
    createdAt: '2026-12-19',
  },
  {
    id: 'WO-2026-003',
    title: 'Road surface inspection',
    asset: 'Road - Central Avenue',
    category: 'Roads',
    description: 'Inspect the damaged road surface and identify repair requirements.',
    staff: 'Unassigned',
    priority: 'Medium',
    status: 'Pending',
    scheduledDate: '2026-12-26',
    dueDate: '2026-12-29',
    createdAt: '2026-12-20',
  },
  {
    id: 'WO-2026-004',
    title: 'Water pipeline maintenance',
    asset: 'Water Supply - Sector 2',
    category: 'Water Supply',
    description: 'Inspect and repair a leaking water pipeline.',
    staff: 'Taylor Staff',
    priority: 'High',
    status: 'Completed',
    scheduledDate: '2026-12-15',
    dueDate: '2026-12-18',
    createdAt: '2026-12-14',
  },
];

const staffOptions = [
  'Taylor Staff',
  'Jordan Maintenance',
  'Alex Technician',
];

const assetOptions = [
  'Streetlight - Main Road',
  'Drainage System - Ward 4',
  'Road - Central Avenue',
  'Water Supply - Sector 2',
  'Public Park - Ward 2',
];

const statusOptions: WorkStatus[] = [
  'Pending',
  'Assigned',
  'In Progress',
  'Completed',
  'Cancelled',
];

const priorityOptions: Priority[] = [
  'Low',
  'Medium',
  'High',
  'Critical',
];

const emptyForm = {
  title: '',
  asset: '',
  category: 'Electrical',
  description: '',
  staff: 'Unassigned',
  priority: 'Medium' as Priority,
  status: 'Pending' as WorkStatus,
  scheduledDate: '',
  dueDate: '',
};

const inputClass =
  'mt-1 block w-full min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-text)] outline-none transition focus:border-[var(--color-primary)]';

const labelClass =
  'block text-sm font-medium text-[var(--color-text)]';

function statusStyle(status: WorkStatus) {
  const styles: Record<WorkStatus, string> = {
    Pending: 'bg-amber-500/10 text-amber-500',
    Assigned: 'bg-blue-500/10 text-blue-500',
    'In Progress': 'bg-cyan-500/10 text-cyan-500',
    Completed: 'bg-emerald-500/10 text-emerald-500',
    Cancelled: 'bg-red-500/10 text-red-500',
  };

  return styles[status];
}

function priorityStyle(priority: Priority) {
  const styles: Record<Priority, string> = {
    Low: 'bg-slate-500/10 text-slate-400',
    Medium: 'bg-blue-500/10 text-blue-500',
    High: 'bg-orange-500/10 text-orange-500',
    Critical: 'bg-red-500/10 text-red-500',
  };

  return styles[priority];
}

export function AdminMaintenancePage() {
  const [orders, setOrders] = useState<WorkOrder[]>(initialOrders);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  const [modalMode, setModalMode] = useState<
    'create' | 'edit' | 'view' | null
  >(null);

  const [selectedOrder, setSelectedOrder] =
    useState<WorkOrder | null>(null);

  const [form, setForm] = useState(emptyForm);
  const [validationError, setValidationError] = useState('');

  const stats = useMemo(() => ({
    total: orders.length,
    pending: orders.filter((o) => o.status === 'Pending').length,
    inProgress: orders.filter((o) => o.status === 'In Progress').length,
    completed: orders.filter((o) => o.status === 'Completed').length,
  }), [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const term = search.toLowerCase();

      const matchesSearch =
        order.id.toLowerCase().includes(term) ||
        order.title.toLowerCase().includes(term) ||
        order.asset.toLowerCase().includes(term) ||
        order.staff.toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === 'All' || order.status === statusFilter;

      const matchesPriority =
        priorityFilter === 'All' || order.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [orders, search, statusFilter, priorityFilter]);

  const openCreate = () => {
    setForm(emptyForm);
    setSelectedOrder(null);
    setValidationError('');
    setModalMode('create');
  };

  const openEdit = (order: WorkOrder) => {
    setSelectedOrder(order);
    setForm({
      title: order.title,
      asset: order.asset,
      category: order.category,
      description: order.description,
      staff: order.staff,
      priority: order.priority,
      status: order.status,
      scheduledDate: order.scheduledDate,
      dueDate: order.dueDate,
    });
    setValidationError('');
    setModalMode('edit');
  };

  const openView = (order: WorkOrder) => {
    setSelectedOrder(order);
    setModalMode('view');
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedOrder(null);
    setValidationError('');
  };

  const updateForm = (field: keyof typeof emptyForm, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const saveOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.title.trim() || !form.asset || !form.scheduledDate || !form.dueDate) {
      setValidationError(
        'Please complete the required fields: title, asset, scheduled date and due date.',
      );
      return;
    }

    if (form.dueDate < form.scheduledDate) {
      setValidationError('Due date cannot be earlier than the scheduled date.');
      return;
    }

    if (modalMode === 'edit' && selectedOrder) {
      setOrders((previous) =>
        previous.map((order) =>
          order.id === selectedOrder.id
            ? { ...order, ...form, title: form.title.trim() }
            : order,
        ),
      );
    } else {
      const nextNumber =
        Math.max(
          0,
          ...orders.map((order) => Number(order.id.split('-').pop()) || 0),
        ) + 1;

      const newOrder: WorkOrder = {
        ...form,
        title: form.title.trim(),
        id: `WO-2026-${String(nextNumber).padStart(3, '0')}`,
        createdAt: new Date().toISOString().slice(0, 10),
      };

      setOrders((previous) => [newOrder, ...previous]);
    }

    closeModal();
  };

  const deleteOrder = (order: WorkOrder) => {
    if (!window.confirm(`Delete work order ${order.id}?`)) return;

    setOrders((previous) =>
      previous.filter((item) => item.id !== order.id),
    );
  };

  const updateStatus = (order: WorkOrder, status: WorkStatus) => {
    setOrders((previous) =>
      previous.map((item) =>
        item.id === order.id ? { ...item, status } : item,
      ),
    );
  };

  const summaryCards = [
    {
      label: 'Total Work Orders',
      value: stats.total,
      icon: ClipboardList,
      color: 'text-[var(--color-primary)]',
      background: 'bg-[var(--color-primary)]/10',
    },
    {
      label: 'Pending',
      value: stats.pending,
      icon: Clock,
      color: 'text-amber-500',
      background: 'bg-amber-500/10',
    },
    {
      label: 'In Progress',
      value: stats.inProgress,
      icon: Wrench,
      color: 'text-cyan-500',
      background: 'bg-cyan-500/10',
    },
    {
      label: 'Completed',
      value: stats.completed,
      icon: CheckCircle2,
      color: 'text-emerald-500',
      background: 'bg-emerald-500/10',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
            <span className="h-0.5 w-4 bg-amber-500" />
            Maintenance Management
          </div>

          <h1 className="text-2xl font-bold text-[var(--color-text)] sm:text-3xl">
            Maintenance & Assignments
          </h1>

          <p className="mt-2 max-w-2xl text-sm text-[var(--color-text-muted)]">
            Create maintenance work orders, assign staff, and monitor infrastructure maintenance progress.
          </p>
        </div>

        <Button onClick={openCreate} leftIcon={<Plus size={17} />}>
          Create Work Order
        </Button>
      </div>

      {/* Demo data notice */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-sm text-[var(--color-text-muted)]">
        <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-500" />
        <p>
          Frontend preview: work orders and changes are currently stored in local page state. They are not saved to Supabase.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((item) => {
          const Icon = item.icon;

          return (
            <Card key={item.label} padding="lg">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    {item.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold tabular-nums text-[var(--color-text)]">
                    {item.value}
                  </p>
                </div>

                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.background} ${item.color}`}>
                  <Icon size={23} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Work orders table */}
      <Card padding="lg">
        <CardHeader
          title="Maintenance Work Orders"
          subtitle={`${filteredOrders.length} work orders found`}
          icon={<ClipboardList size={19} />}
        />

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[minmax(260px,1.5fr)_minmax(180px,1fr)_minmax(180px,1fr)]">
          <div className="relative min-w-0 w-full">
  <Search
    size={17}
    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
  />
  <input
    value={search}
    onChange={(event) => setSearch(event.target.value)}
    placeholder="Search by ID, title, asset or staff..."
    className={`${inputClass} !mt-0`}
    style={{ paddingLeft: '44px' }}
  />
</div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className={`${inputClass} !mt-0 w-full`}
          >
            <option value="All">All statuses</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(event) => setPriorityFilter(event.target.value)}
            className={`${inputClass} !mt-0 w-full`}
          >
            <option value="All">All priorities</option>
            {priorityOptions.map((priority) => (
              <option key={priority} value={priority}>{priority}</option>
            ))}
          </select>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-xs uppercase tracking-wide text-[var(--color-text-muted)]">
                <th className="py-3 pr-4">Work Order</th>
                <th className="py-3 pr-4">Asset</th>
                <th className="py-3 pr-4">Assigned Staff</th>
                <th className="py-3 pr-4">Priority</th>
                <th className="py-3 pr-4">Due Date</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => (
                <tr
                  key={order.id}
                  className="border-b border-[var(--color-border)] last:border-0"
                >
                  <td className="py-4 pr-4">
                    <p className="font-semibold text-[var(--color-text)]">
                      {order.title}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                      {order.id}
                    </p>
                  </td>

                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-2">
                      <Package size={16} className="shrink-0 text-[var(--color-text-muted)]" />
                      <span className="text-[var(--color-text-muted)]">
                        {order.asset}
                      </span>
                    </div>
                  </td>

                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-2 text-[var(--color-text-muted)]">
                      <UserRound size={16} />
                      {order.staff}
                    </div>
                  </td>

                  <td className="py-4 pr-4">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${priorityStyle(order.priority)}`}>
                      {order.priority}
                    </span>
                  </td>

                  <td className="py-4 pr-4 text-[var(--color-text-muted)]">
                    {new Date(`${order.dueDate}T00:00:00`).toLocaleDateString('en-IN')}
                  </td>

                  <td className="py-4 pr-4">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle(order.status)}`}>
                      {order.status}
                    </span>
                  </td>

                  <td className="py-4">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        title="View"
                        onClick={() => openView(order)}
                        className="rounded-lg p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-alt)] hover:text-[var(--color-primary)]"
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        type="button"
                        title="Edit"
                        onClick={() => openEdit(order)}
                        className="rounded-lg p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-alt)] hover:text-[var(--color-primary)]"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        title="Delete"
                        onClick={() => deleteOrder(order)}
                        className="rounded-lg p-2 text-red-500 hover:bg-red-500/10"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center">
                    <ClipboardList
                      size={32}
                      className="mx-auto mb-3 text-[var(--color-text-muted)]"
                    />
                    <p className="font-medium text-[var(--color-text)]">
                      No work orders found
                    </p>
                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Create / Edit modal */}
      {(modalMode === 'create' || modalMode === 'edit') && createPortal(
        <div
  className="flex items-center justify-center bg-black/60 p-3 sm:p-5"
  style={{
    position: 'fixed',
    inset: 0,
    zIndex: 99999,
    width: '100vw',
    height: '100dvh',
  }}
>
          <div
  className="flex w-full flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl"
  style={{
    maxWidth: '48rem',
    maxHeight: '92dvh',
  }}
>
            <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-lg font-semibold text-[var(--color-text)]">
                  {modalMode === 'create' ? 'Create Work Order' : 'Edit Work Order'}
                </h2>
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                  Fields marked with * are required.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-alt)]"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveOrder} className="overflow-y-auto">
              <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-6">
                <div className="sm:col-span-2">
                  <label className={labelClass}>
                    Work Order Title *
                    <input
                      value={form.title}
                      onChange={(event) => updateForm('title', event.target.value)}
                      placeholder="e.g. Streetlight repair"
                      className={inputClass}
                      required
                    />
                  </label>
                </div>

                <label className={labelClass}>
                  Infrastructure Asset *
                  <select
                    value={form.asset}
                    onChange={(event) => updateForm('asset', event.target.value)}
                    className={inputClass}
                    required
                  >
                    <option value="">Select an asset</option>
                    {assetOptions.map((asset) => (
                      <option key={asset} value={asset}>{asset}</option>
                    ))}
                  </select>
                </label>

                <label className={labelClass}>
                  Category
                  <select
                    value={form.category}
                    onChange={(event) => updateForm('category', event.target.value)}
                    className={inputClass}
                  >
                    {['Electrical', 'Roads', 'Drainage', 'Water Supply', 'Sanitation', 'Buildings', 'Other'].map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </label>

                <label className={labelClass}>
                  Assign Maintenance Staff
                  <select
                    value={form.staff}
                    onChange={(event) => updateForm('staff', event.target.value)}
                    className={inputClass}
                  >
                    <option value="Unassigned">Unassigned</option>
                    {staffOptions.map((staff) => (
                      <option key={staff} value={staff}>{staff}</option>
                    ))}
                  </select>
                </label>

                <label className={labelClass}>
                  Priority
                  <select
                    value={form.priority}
                    onChange={(event) => updateForm('priority', event.target.value)}
                    className={inputClass}
                  >
                    {priorityOptions.map((priority) => (
                      <option key={priority} value={priority}>{priority}</option>
                    ))}
                  </select>
                </label>

                <label className={labelClass}>
                  Work Order Status
                  <select
                    value={form.status}
                    onChange={(event) => updateForm('status', event.target.value)}
                    className={inputClass}
                  >
                    {statusOptions.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </label>

                <label className={labelClass}>
                  Scheduled Date *
                  <input
                    type="date"
                    value={form.scheduledDate}
                    onChange={(event) => updateForm('scheduledDate', event.target.value)}
                    className={inputClass}
                    required
                  />
                </label>

                <label className={labelClass}>
                  Due Date *
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(event) => updateForm('dueDate', event.target.value)}
                    className={inputClass}
                    required
                  />
                </label>

                <div className="sm:col-span-2">
                  <label className={labelClass}>
                    Work Description
                    <textarea
                      value={form.description}
                      onChange={(event) => updateForm('description', event.target.value)}
                      placeholder="Describe the maintenance work required..."
                      rows={4}
                      className={inputClass}
                    />
                  </label>
                </div>

                {validationError && (
                  <p className="sm:col-span-2 text-sm text-red-500">
                    {validationError}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap justify-end gap-3 border-t border-[var(--color-border)] px-5 py-4 sm:px-6">
                <Button type="button" variant="secondary" onClick={closeModal}>
                  Cancel
                </Button>
                <Button type="submit">
                  {modalMode === 'create' ? 'Create Work Order' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </div>
                </div>,
        document.body,
      )}

      {/* View details modal */}
      {modalMode === 'view' && selectedOrder && createPortal(
        <div
  className="flex items-center justify-center bg-black/60 p-3 sm:p-5"
  style={{
    position: 'fixed',
    inset: 0,
    zIndex: 99999,
    width: '100vw',
    height: '100dvh',
  }}
>
          <div
  className="w-full overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl"
  style={{
    maxWidth: '42rem',
    maxHeight: '92dvh',
  }}
>
            <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
              <div>
                <p className="text-xs text-[var(--color-text-muted)]">
                  {selectedOrder.id}
                </p>
                <h2 className="mt-1 text-lg font-semibold text-[var(--color-text)]">
                  {selectedOrder.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-alt)]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="flex flex-wrap gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(selectedOrder.status)}`}>
                  {selectedOrder.status}
                </span>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${priorityStyle(selectedOrder.priority)}`}>
                  {selectedOrder.priority} Priority
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-[var(--color-text-muted)]">Asset</p>
                  <p className="mt-1 font-medium text-[var(--color-text)]">
                    {selectedOrder.asset}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[var(--color-text-muted)]">Category</p>
                  <p className="mt-1 font-medium text-[var(--color-text)]">
                    {selectedOrder.category}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[var(--color-text-muted)]">Assigned Staff</p>
                  <p className="mt-1 font-medium text-[var(--color-text)]">
                    {selectedOrder.staff}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[var(--color-text-muted)]">Scheduled Date</p>
                  <p className="mt-1 font-medium text-[var(--color-text)]">
                    {selectedOrder.scheduledDate}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[var(--color-text-muted)]">Due Date</p>
                  <p className="mt-1 font-medium text-[var(--color-text)]">
                    {selectedOrder.dueDate}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs text-[var(--color-text-muted)]">Description</p>
                <p className="mt-1 text-sm leading-6 text-[var(--color-text)]">
                  {selectedOrder.description || 'No description provided.'}
                </p>
              </div>

              <div>
                <label className={labelClass}>
                  Update Work Order Status
                  <select
                    value={orders.find((o) => o.id === selectedOrder.id)?.status ?? selectedOrder.status}
                    onChange={(event) => {
                      const nextStatus = event.target.value as WorkStatus;
                      updateStatus(selectedOrder, nextStatus);
                      setSelectedOrder({ ...selectedOrder, status: nextStatus });
                    }}
                    className={inputClass}
                  >
                    {statusOptions.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-[var(--color-border)] pt-4">
                <Button variant="secondary" onClick={closeModal}>
                  Close
                </Button>
                <Button onClick={() => openEdit(selectedOrder)} leftIcon={<Pencil size={16} />}>
                  Edit Work Order
                </Button>
              </div>
            </div>
          </div>
                </div>,
        document.body,
      )}
    </div>
  );
}
