import { createPortal } from 'react-dom';
import { useEffect, useState } from 'react';
import { X, Plus, CheckCircle2, Loader2 } from 'lucide-react';
import { Button, Input, Textarea } from '@/components/ui';
import InteractiveMap from '@/components/shared/InteractiveMap';
import { loadInfrastructureCategories, submitCitizenReport } from '@/lib/api/citizen';

type Category = { id: string; name: string };
interface Props { onClose: () => void; onSubmitted?: () => void; }
export function ReportIssueModal({ onClose, onSubmitted }: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState('');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [position, setPosition] = useState<[number, number] | null>(null);
  const [busy, setBusy] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [error, setError] = useState('');
  const [created, setCreated] = useState<{ report_number: number } | null>(null);

  useEffect(() => { let alive = true; loadInfrastructureCategories().then((rows) => { if (alive) { setCategories(rows); if (rows[0]) setCategoryId(rows[0].id); } }).catch((e) => { if (alive) setError(e.message || 'Could not load report categories.'); }).finally(() => { if (alive) setLoadingCategories(false); }); return () => { alive = false; }; }, []);

  const handleLocation = async (point: [number, number]) => {
    setPosition(point);
    setLocation(`${point[0].toFixed(6)}, ${point[1].toFixed(6)}`);
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${point[0]}&lon=${point[1]}`);
      if (response.ok) { const json = await response.json(); setLocation(json.display_name || `${point[0]}, ${point[1]}`); }
    } catch { /* coordinates remain a valid location label */ }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError('');
    if (!categoryId) { setError('Please select an issue category.'); return; }
    setBusy(true);
    try {
      const result = await submitCitizenReport({ categoryId, title, description, location, latitude: position?.[0] ?? null, longitude: position?.[1] ?? null });
      setCreated({ report_number: result.report_number }); onSubmitted?.();
    } catch (e) { setError(e instanceof Error ? e.message : 'The report could not be submitted. Please try again.'); }
    finally { setBusy(false); }
  };

  return createPortal(<div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}>
    <div role="dialog" aria-modal="true" aria-labelledby="report-modal-title" className="w-full max-w-[620px] max-h-[90dvh] overflow-y-auto rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-2xl">
      <div className="mb-6 flex items-center justify-between gap-4"><div><p className="section-kicker mb-2">Citizen services</p><h2 id="report-modal-title" className="text-xl font-bold text-[var(--color-text)]">Report an Issue</h2><p className="mt-1 text-sm text-[var(--color-text-muted)]">Your report will be securely saved to your citizen account.</p></div><button type="button" onClick={onClose} disabled={busy} aria-label="Close" className="rounded-lg p-2"><X className="h-5 w-5" /></button></div>
      {created ? <div className="py-8 text-center"><CheckCircle2 className="mx-auto h-14 w-14 text-[#16845B]"/><h3 className="mt-4 text-xl font-bold text-[var(--color-text)]">Report submitted successfully</h3><p className="mt-2 text-sm text-[var(--color-text-muted)]">Your report number is <strong>#{created.report_number}</strong>. You can track its progress in My Reports.</p><Button className="mt-6" onClick={onClose}>Done</Button></div> : <form onSubmit={handleSubmit} className="space-y-5">
        <div><label htmlFor="report-category" className="mb-1.5 block text-[13px] font-medium text-[var(--color-text)]">Issue category *</label><select id="report-category" required disabled={loadingCategories || busy} value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="h-11 w-full rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-sm text-[var(--color-text)]"><option value="">{loadingCategories ? 'Loading categories…' : 'Select a category'}</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <Input label="Issue title" required placeholder="Example: Streetlight not working" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={180}/>
        <div><label className="mb-2 block text-[13px] font-medium text-[var(--color-text)]">Select issue location</label><p className="mb-2 text-xs text-[var(--color-text-muted)]">Choose a point on the map, or enter a location below.</p><div className="overflow-hidden rounded-xl border border-[var(--color-border)]"><InteractiveMap className="h-[260px] w-full" autoLocate={false} showLocateMe selectedPosition={position} onLocationSelect={handleLocation}/></div></div>
        <Input label="Location *" required placeholder="Area, street or landmark" value={location} onChange={(e) => setLocation(e.target.value)} maxLength={500}/>
        <Textarea label="Description" required placeholder="Describe the issue and useful details…" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} maxLength={10000}/>
        {error && <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        <div className="flex justify-end gap-3"><Button type="button" variant="outline" onClick={onClose} disabled={busy}>Cancel</Button><Button type="submit" disabled={busy || loadingCategories || !categories.length} leftIcon={busy ? <Loader2 className="h-4 w-4 animate-spin"/> : <Plus className="h-4 w-4"/>}>{busy ? 'Submitting…' : 'Submit Report'}</Button></div>
      </form>}
    </div>
  </div>, document.body);
}
