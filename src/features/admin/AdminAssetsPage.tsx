
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { loadAdminAssets, saveAdminAsset, softDeleteAdminAsset, type DbRow } from '@/lib/api/adminDashboard';
import { requireSupabase } from '@/lib/supabase';
import {
  Plus,
  Search,
  Package,
  CheckCircle2,
  Wrench,
  Archive,
  Eye,
  Pencil,
  Trash2,
  X,
  RotateCcw,
} from 'lucide-react';

import {
  Button,
  Card,
  CardHeader,
  Input,
  Select,
  Textarea,
} from '@/components/ui';

import InteractiveMap from '@/components/shared/InteractiveMap';

type Coordinates = [number, number];

type AssetStatus = 'Active' | 'Under Maintenance' | 'Inactive' | 'Decommissioned';

type AssetCondition = 'Excellent' | 'Good' | 'Fair' | 'Poor' | 'Critical';

interface Asset {
  /** UUID primary key used for Supabase updates/deletes. */
  id: string;
  /** Human-readable asset_code shown in the Admin UI. */
  assetCode?: string;
  name: string;
  category: string;
  assetType: string;
  description: string;
  department: string;
  latitude: string;
  longitude: string;
  address: string;
  area: string;
  landmark: string;
  condition: AssetCondition;
  status: AssetStatus;
  installationDate: string;
  manufacturer: string;
  modelNumber: string;
  serialNumber: string;
  estimatedCost: string;
  warrantyExpiry: string;
  maintenanceFrequency: string;
  notes: string;
}

const categories = [
  'Roads', 'Streetlights', 'Water Supply', 'Drainage', 'Sanitation',
  'Public Buildings', 'Parks and Public Spaces', 'Waste Management', 'Other',
];

const categoryOptions = categories.map((item) => ({
  value: item,
  label: item,
}));

const statusOptions = [
  { value: 'Active', label: 'Active' },
  { value: 'Under Maintenance', label: 'Under Maintenance' },
  { value: 'Inactive', label: 'Inactive' },
  { value: 'Decommissioned', label: 'Decommissioned' },
];

const conditionOptions = [
  'Excellent',
  'Good',
  'Fair',
  'Poor',
  'Critical',
].map((item) => ({ value: item, label: item }));

const emptyAsset: Omit<Asset, 'id'> = {
  name: '',
  category: '',
  assetType: '',
  description: '',
  department: '',
  latitude: '',
  longitude: '',
  address: '',
  area: '',
  landmark: '',
  condition: 'Good',
  status: 'Active',
  installationDate: '',
  manufacturer: '',
  modelNumber: '',
  serialNumber: '',
  estimatedCost: '',
  warrantyExpiry: '',
  maintenanceFrequency: '',
  notes: '',
};

const initialAssets: Asset[] = [];


function statusStyle(status: AssetStatus) {
  switch (status) {
    case 'Active':
      return 'bg-emerald-50 text-emerald-700';
    case 'Under Maintenance':
      return 'bg-amber-50 text-amber-700';
    case 'Inactive':
      return 'bg-slate-100 text-slate-600';
    case 'Decommissioned':
      return 'bg-red-50 text-red-700';
  }
}

function conditionStyle(condition: AssetCondition) {
  switch (condition) {
    case 'Excellent':
      return 'bg-emerald-50 text-emerald-700';
    case 'Good':
      return 'bg-teal-50 text-teal-700';
    case 'Fair':
      return 'bg-amber-50 text-amber-700';
    case 'Poor':
      return 'bg-orange-50 text-orange-700';
    case 'Critical':
      return 'bg-red-50 text-red-700';
  }
}

function validCoordinates(latitude: string, longitude: string): Coordinates | null {
  if (!latitude.trim() || !longitude.trim()) return null;

  const lat = Number(latitude);
  const lng = Number(longitude);

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return null;
  }

  return [lat, lng];
}

export function AdminAssetsPage() {
  const [assets, setAssets] = useState<Asset[]>(initialAssets);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'view' | null>(null);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [form, setForm] = useState<Omit<Asset, 'id'>>(emptyAsset);
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');

  const refreshAssets = async () => {
    setLoading(true); setLoadError('');
    try {
      const rows = await loadAdminAssets();
      setAssets(rows.map((row: DbRow) => ({
        id: String(row.id ?? ''), assetCode: String(row.asset_code ?? row.id ?? ''), name: String(row.name ?? ''),
        category: String((row.infrastructure_categories as DbRow | null)?.name ?? ''),
        assetType: String(row.asset_type ?? ''), description: String(row.description ?? ''),
        department: String(row.department ?? ''), latitude: row.latitude == null ? '' : String(row.latitude),
        longitude: row.longitude == null ? '' : String(row.longitude), address: String(row.address ?? ''),
        area: String(row.area ?? row.ward ?? ''), landmark: String(row.landmark ?? ''),
        condition: (String(row.condition ?? 'good').replace(/^./, c => c.toUpperCase()) as AssetCondition),
        status: (({ active: 'Active', under_maintenance: 'Under Maintenance', inactive: 'Inactive', retired: 'Decommissioned' } as Record<string, AssetStatus>)[String(row.status)] ?? 'Active'),
        installationDate: String(row.installation_date ?? ''), manufacturer: String(row.manufacturer ?? ''),
        modelNumber: String(row.model ?? ''), serialNumber: String(row.serial_number ?? ''),
        estimatedCost: row.estimated_cost == null ? '' : String(row.estimated_cost),
        warrantyExpiry: String(row.warranty_expiry ?? ''),
        maintenanceFrequency: row.maintenance_frequency_days == null ? '' : String(row.maintenance_frequency_days), notes: String(row.notes ?? ''),
      })));
    } catch (error) { setLoadError(error instanceof Error ? error.message : 'Unable to load assets.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { void refreshAssets(); }, []);

  const filteredAssets = useMemo(() => {
    const query = search.trim().toLowerCase();

    return assets.filter((asset) => {
      const matchesSearch =
        !query ||
        (asset.assetCode ?? asset.id).toLowerCase().includes(query) ||
        asset.name.toLowerCase().includes(query) ||
        asset.category.toLowerCase().includes(query) ||
        asset.area.toLowerCase().includes(query);

      const matchesCategory =
        !categoryFilter || asset.category === categoryFilter;

      const matchesStatus =
        !statusFilter || asset.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [assets, search, categoryFilter, statusFilter]);

  const totalAssets = assets.length;
  const activeAssets = assets.filter((a) => a.status === 'Active').length;
  const maintenanceAssets = assets.filter(
    (a) => a.status === 'Under Maintenance',
  ).length;
  const inactiveAssets = assets.filter(
    (a) => a.status === 'Inactive' || a.status === 'Decommissioned',
  ).length;

  const coordinates = validCoordinates(form.latitude, form.longitude);

  const updateField = (field: keyof Omit<Asset, 'id'>, value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  const openAdd = () => {
    setSelectedAsset(null);
    setForm({ ...emptyAsset });
    setFormError('');
    setModalMode('add');
  };

  const openEdit = (asset: Asset) => {
    const { id, ...details } = asset;
    setSelectedAsset(asset);
    setForm({ ...details });
    setFormError('');
    setModalMode('edit');
  };

  const openView = (asset: Asset) => {
    setSelectedAsset(asset);
    setModalMode('view');
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedAsset(null);
    setFormError('');
  };

  const handleMapSelect = (position: Coordinates) => {
    setForm((previous) => ({
      ...previous,
      latitude: position[0].toFixed(6),
      longitude: position[1].toFixed(6),
    }));
  };

  const clearCoordinates = () => {
    setForm((previous) => ({
      ...previous,
      latitude: '',
      longitude: '',
    }));
  };

  const saveAsset = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');

    if (!form.name.trim()) {
      setFormError('Please enter an asset name.');
      return;
    }

    if (!form.category) {
      setFormError('Please select an asset category.');
      return;
    }

    const hasLatitude = form.latitude.trim() !== '';
    const hasLongitude = form.longitude.trim() !== '';

    if (hasLatitude !== hasLongitude) {
      setFormError('Enter both latitude and longitude, or leave both empty.');
      return;
    }

    if (hasLatitude && !validCoordinates(form.latitude, form.longitude)) {
      setFormError('Please enter valid latitude and longitude values.');
      return;
    }

    setSaving(true);
    try {
      const { data: auth } = await requireSupabase().auth.getUser();
      const supabase = requireSupabase();
      const { data: categoryRow, error: categoryError } = await supabase.from('infrastructure_categories').select('id').eq('name', form.category).maybeSingle();
      if (categoryError) throw categoryError;
      if (!categoryRow) throw new Error('Selected category is not available in the database.');
      const statusMap: Record<AssetStatus, string> = { Active: 'active', 'Under Maintenance': 'under_maintenance', Inactive: 'inactive', Decommissioned: 'retired' };
      const payload: DbRow = {
        name: form.name.trim(), category_id: categoryRow.id, asset_type: form.assetType || null,
        description: form.description || null, department: form.department || null,
        latitude: form.latitude ? Number(form.latitude) : null, longitude: form.longitude ? Number(form.longitude) : null,
        address: form.address || null, area: form.area || null, landmark: form.landmark || null,
        condition: form.condition.toLowerCase(), status: statusMap[form.status],
        installation_date: form.installationDate || null, manufacturer: form.manufacturer || null,
        model: form.modelNumber || null, serial_number: form.serialNumber || null,
        estimated_cost: form.estimatedCost ? Number(form.estimatedCost) : null,
        warranty_expiry: form.warrantyExpiry || null,
        maintenance_frequency_days: form.maintenanceFrequency ? Number(form.maintenanceFrequency) : null,
        notes: form.notes || null,
      };
      if (!selectedAsset) {
        payload.asset_code = `AST-${Date.now()}`;
        payload.created_by = auth.user?.id ?? null;
      }
      const existing = selectedAsset ? assets.find(a => a.id === selectedAsset.id) : undefined;
      await saveAdminAsset(existing?.id ?? null, payload);
      await refreshAssets();
      closeModal();
    } catch (error) {
      // Supabase/PostgREST errors are plain objects, not always Error instances.
      // Preserve the database message so permission, constraint and schema errors
      // are visible instead of replacing them with the unhelpful generic message.
      const dbError = error as { message?: string; details?: string; hint?: string; code?: string } | null;
      const message = [
        dbError?.message,
        dbError?.details,
        dbError?.hint ? `Hint: ${dbError.hint}` : '',
        dbError?.code ? `Code: ${dbError.code}` : '',
      ].filter(Boolean).join(' | ');
      setFormError(message || (error instanceof Error ? error.message : 'Unable to save asset. Check the browser console for the original error.'));
      console.error('Admin asset save failed:', error);
    } finally { setSaving(false); }
  };

  const deleteAsset = (asset: Asset) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${asset.name}"?`,
    );

    if (!confirmed) return;

    void (async () => {
      try {
        const row = assets.find(item => item.id === asset.id);
        if (!row) return;
        await softDeleteAdminAsset(asset.id);
        await refreshAssets();
        if (selectedAsset?.id === asset.id) closeModal();
      } catch (error) { window.alert(error instanceof Error ? error.message : 'Unable to delete asset.'); }
    })();
  };

  const statCards = [
    {
      label: 'Total Assets',
      value: totalAssets,
      icon: Package,
      color: 'text-blue-700 bg-blue-50',
    },
    {
      label: 'Active Assets',
      value: activeAssets,
      icon: CheckCircle2,
      color: 'text-emerald-700 bg-emerald-50',
    },
    {
      label: 'Under Maintenance',
      value: maintenanceAssets,
      icon: Wrench,
      color: 'text-amber-700 bg-amber-50',
    },
    {
      label: 'Inactive Assets',
      value: inactiveAssets,
      icon: Archive,
      color: 'text-slate-600 bg-slate-100',
    },
  ];

  return (
    <div className="space-y-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="section-kicker mb-2">Infrastructure management</p>
          <h1 className="page-title">Asset Registry</h1>
          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
            Register, monitor and manage public infrastructure assets.
          </p>
        </div>

        <Button
          onClick={openAdd}
          leftIcon={<Plus className="h-4 w-4" />}
        >
          Add Asset
        </Button>
      </div>

      {loadError && <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/5 p-3 text-sm text-red-600">{loadError} <button className="ml-2 underline" onClick={() => void refreshAssets()}>Retry</button></div>}
      {loading && <p className="text-sm text-[var(--color-text-muted)]">Loading assets from database…</p>}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <Card key={stat.label} padding="md">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-[var(--color-text)]">
                    {stat.value}
                  </p>
                </div>
                <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${stat.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Card padding="lg">
        <CardHeader
          title="Registered Assets"
          subtitle="Search and manage the infrastructure assets registered in the system."
          action={
            <span className="text-xs text-[var(--color-text-muted)]">
              {filteredAssets.length} records
            </span>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
          <Input
            placeholder="Search by name, ID or area..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />

          <Select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            options={categoryOptions}
            placeholder="All categories"
          />

          <Select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            options={statusOptions}
            placeholder="All statuses"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-left text-xs uppercase tracking-wide text-[var(--color-text-muted)]">
                <th className="py-3 pr-4">Asset</th>
                <th className="py-3 pr-4">Category</th>
                <th className="py-3 pr-4">Location</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Condition</th>
                <th className="py-3 pr-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredAssets.map((asset) => (
                <tr
                  key={asset.id}
                  className="border-b border-[var(--color-border)] last:border-0"
                >
                  <td className="py-4 pr-4">
                    <p className="font-semibold text-[var(--color-text)]">
                      {asset.name}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                      {asset.assetCode ?? asset.id}
                    </p>
                  </td>

                  <td className="py-4 pr-4 text-[var(--color-text-muted)]">
                    {asset.category}
                  </td>

                  <td className="py-4 pr-4 text-[var(--color-text-muted)]">
                    {asset.area || asset.address || 'Not provided'}
                  </td>

                  <td className="py-4 pr-4">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle(asset.status)}`}>
                      {asset.status}
                    </span>
                  </td>

                  <td className="py-4 pr-4">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${conditionStyle(asset.condition)}`}>
                      {asset.condition}
                    </span>
                  </td>

                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`View ${asset.name}`}
                        onClick={() => openView(asset)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>

                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Edit ${asset.name}`}
                        onClick={() => openEdit(asset)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>

                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Delete ${asset.name}`}
                        onClick={() => deleteAsset(asset)}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredAssets.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-sm text-[var(--color-text-muted)]"
                  >
                    No assets found. Try changing your search or filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {modalMode && (
        <div className="fixed inset-0 z-[1200] flex items-start justify-center overflow-y-auto bg-black/50 p-3 sm:p-6">
          <div className="my-auto w-full max-w-4xl rounded-2xl bg-[var(--color-surface)] shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-4 sm:px-7 rounded-t-2xl">
              <div>
                <h2 className="text-lg font-semibold text-[var(--color-text)]">
                  {modalMode === 'add'
                    ? 'Register New Asset'
                    : modalMode === 'edit'
                      ? 'Edit Asset'
                      : 'Asset Details'}
                </h2>
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                  {modalMode === 'view'
                    ? selectedAsset?.id
                    : 'Fields marked with * are required.'}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-alt)]"
                aria-label="Close dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {modalMode === 'view' && selectedAsset ? (
              <div className="space-y-6 p-5 sm:p-7">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {[
                    ['Asset Name', selectedAsset.name],
                    ['Asset ID', selectedAsset.assetCode ?? selectedAsset.id],
                    ['Category', selectedAsset.category],
                    ['Asset Type', selectedAsset.assetType],
                    ['Department', selectedAsset.department],
                    ['Status', selectedAsset.status],
                    ['Condition', selectedAsset.condition],
                    ['Installation Date', selectedAsset.installationDate],
                    ['Latitude', selectedAsset.latitude],
                    ['Longitude', selectedAsset.longitude],
                    ['Address', selectedAsset.address],
                    ['Area / Ward', selectedAsset.area],
                    ['Landmark', selectedAsset.landmark],
                    ['Manufacturer', selectedAsset.manufacturer],
                    ['Model Number', selectedAsset.modelNumber],
                    ['Serial Number', selectedAsset.serialNumber],
                    ['Estimated Cost', selectedAsset.estimatedCost],
                    ['Warranty Expiry', selectedAsset.warrantyExpiry],
                    ['Maintenance Frequency', selectedAsset.maintenanceFrequency],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <p className="text-xs text-[var(--color-text-muted)]">
                        {label}
                      </p>
                      <p className="mt-1 text-sm font-medium text-[var(--color-text)]">
                        {value || 'Not provided'}
                      </p>
                    </div>
                  ))}
                </div>

                <div>
                  <p className="text-xs text-[var(--color-text-muted)]">Description</p>
                  <p className="mt-1 text-sm text-[var(--color-text)]">
                    {selectedAsset.description || 'Not provided'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[var(--color-text-muted)]">Notes</p>
                  <p className="mt-1 text-sm text-[var(--color-text)]">
                    {selectedAsset.notes || 'Not provided'}
                  </p>
                </div>

                <div className="flex justify-end gap-3">
                  <Button variant="secondary" onClick={closeModal}>
                    Close
                  </Button>
                  <Button onClick={() => openEdit(selectedAsset)} leftIcon={<Pencil className="h-4 w-4" />}>
                    Edit Asset
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={saveAsset} className="space-y-7 p-5 sm:p-7">
                <section className="space-y-4">
                  <h3 className="font-semibold text-[var(--color-text)]">
                    Basic Information
                  </h3>

                  {modalMode === 'edit' && selectedAsset && (
                    <Input label="Asset ID" value={selectedAsset.assetCode ?? selectedAsset.id} disabled />
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Asset Name"
                      placeholder="Enter asset name"
                      required
                      value={form.name}
                      onChange={(event) => updateField('name', event.target.value)}
                    />

                    <Select
                      label="Category"
                      required
                      value={form.category}
                      onChange={(event) => updateField('category', event.target.value)}
                      options={categoryOptions}
                      placeholder="Select category"
                    />

                    <Input
                      label="Asset Type"
                      placeholder="e.g. LED streetlight"
                      value={form.assetType}
                      onChange={(event) => updateField('assetType', event.target.value)}
                    />

                    <Input
                      label="Responsible Department"
                      placeholder="Enter department"
                      value={form.department}
                      onChange={(event) => updateField('department', event.target.value)}
                    />
                  </div>

                  <Textarea
                    label="Description"
                    placeholder="Describe the infrastructure asset..."
                    value={form.description}
                    onChange={(event) => updateField('description', event.target.value)}
                  />
                </section>

                <section className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-[var(--color-text)]">
                      Asset Location
                    </h3>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                      Location is optional. Click the map or enter coordinates manually.
                    </p>
                  </div>

                  <div className="overflow-hidden rounded-xl border border-[var(--color-border)]">
  <InteractiveMap
    className="h-[320px] sm:h-[380px] w-full"
    autoLocate={false}
    showLocateMe
    selectedPosition={coordinates}
    onLocationSelect={handleMapSelect}
  />
</div>

                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs text-[var(--color-text-muted)]">
                      {coordinates
                        ? 'Coordinates selected.'
                        : 'No coordinates selected.'}
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={clearCoordinates}
                      leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                    >
                      Clear coordinates
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Latitude"
                      placeholder="e.g. 12.971600"
                      value={form.latitude}
                      onChange={(event) => updateField('latitude', event.target.value)}
                      hint="Range: -90 to 90"
                    />

                    <Input
                      label="Longitude"
                      placeholder="e.g. 77.594600"
                      value={form.longitude}
                      onChange={(event) => updateField('longitude', event.target.value)}
                      hint="Range: -180 to 180"
                    />

                    <Input
                      label="Address"
                      placeholder="Street or building address"
                      value={form.address}
                      onChange={(event) => updateField('address', event.target.value)}
                    />

                    <Input
                      label="Area / Ward"
                      placeholder="Enter area or ward"
                      value={form.area}
                      onChange={(event) => updateField('area', event.target.value)}
                    />

                    <Input
                      label="Nearby Landmark"
                      placeholder="Enter nearby landmark"
                      value={form.landmark}
                      onChange={(event) => updateField('landmark', event.target.value)}
                    />
                  </div>
                </section>

                <section className="space-y-4">
                  <h3 className="font-semibold text-[var(--color-text)]">
                    Condition and Status
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Select
                      label="Initial Condition"
                      required
                      value={form.condition}
                      onChange={(event) => updateField('condition', event.target.value)}
                      options={conditionOptions}
                    />

                    <Select
                      label="Asset Status"
                      value={form.status}
                      onChange={(event) => updateField('status', event.target.value)}
                      options={statusOptions}
                    />

                    <Input
                      label="Installation Date"
                      type="date"
                      value={form.installationDate}
                      onChange={(event) => updateField('installationDate', event.target.value)}
                    />

                    <Input
                      label="Maintenance Frequency"
                      placeholder="e.g. Every 3 months"
                      value={form.maintenanceFrequency}
                      onChange={(event) => updateField('maintenanceFrequency', event.target.value)}
                    />
                  </div>
                </section>

                <section className="space-y-4">
                  <h3 className="font-semibold text-[var(--color-text)]">
                    Additional Details
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Manufacturer"
                      placeholder="Manufacturer name"
                      value={form.manufacturer}
                      onChange={(event) => updateField('manufacturer', event.target.value)}
                    />

                    <Input
                      label="Model Number"
                      placeholder="Model number"
                      value={form.modelNumber}
                      onChange={(event) => updateField('modelNumber', event.target.value)}
                    />

                    <Input
                      label="Serial Number"
                      placeholder="Serial number"
                      value={form.serialNumber}
                      onChange={(event) => updateField('serialNumber', event.target.value)}
                    />

                    <Input
                      label="Estimated Cost"
                      type="number"
                      min="0"
                      placeholder="Enter amount"
                      value={form.estimatedCost}
                      onChange={(event) => updateField('estimatedCost', event.target.value)}
                    />

                    <Input
                      label="Warranty Expiry"
                      type="date"
                      value={form.warrantyExpiry}
                      onChange={(event) => updateField('warrantyExpiry', event.target.value)}
                    />
                  </div>

                  <Textarea
                    label="Additional Notes"
                    placeholder="Enter any additional information..."
                    value={form.notes}
                    onChange={(event) => updateField('notes', event.target.value)}
                  />
                </section>

                {formError && (
                  <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                    {formError}
                  </p>
                )}

                <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 border-t border-[var(--color-border)] pt-5">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={closeModal}
                  >
                    Cancel
                  </Button>

                  <Button type="submit" disabled={saving} leftIcon={<Plus className="h-4 w-4" />}>
                    {saving ? 'Saving…' : modalMode === 'edit' ? 'Save Changes' : 'Register Asset'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
