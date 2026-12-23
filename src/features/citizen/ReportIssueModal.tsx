import { createPortal } from 'react-dom';           
import { useState } from 'react';
import { X, Plus, CheckCircle2 } from 'lucide-react';
import { Button, Input, Textarea } from '@/components/ui';
import InteractiveMap from '@/components/shared/InteractiveMap';

interface ReportIssueModalProps {
  onClose: () => void;
}

export function ReportIssueModal({ onClose }: ReportIssueModalProps) {
  const [submitted, setSubmitted] = useState(false);
  const [category, setCategory] = useState('');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');

  const [selectedPosition, setSelectedPosition] = useState<[number, number] | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);



const handleLocationSelect = async (position: [number, number]) => {
  setSelectedPosition(position);
  setLocationLoading(true);

  try {
    const [latitude, longitude] = position;

    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
    );

    if (!response.ok) {
      throw new Error('Unable to retrieve address');
    }

    const data = await response.json();

    const address = data.address || {};

    const formattedLocation = [
      address.road || address.pedestrian || address.neighbourhood,
      address.suburb || address.city_district || address.town,
      address.city || address.town || address.village,
      address.state,
    ]
      .filter(Boolean)
      .filter((value, index, array) => array.indexOf(value) === index)
      .join(', ');

    setLocation(
      formattedLocation ||
      data.display_name ||
      `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`
    );
  } catch (error) {
    console.error('Reverse geocoding failed:', error);
    setLocation(`${position[0].toFixed(5)}, ${position[1].toFixed(5)}`);
  } finally {
    setLocationLoading(false);
  }
};

const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  setSubmitted(true);
};

  return createPortal(
  <div
    className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-modal-title"
        className="w-full max-w-[620px] max-h-[90dvh] overflow-y-auto rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-2xl"
      >
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="section-kicker mb-2">Citizen services</p>
            <h2 id="report-modal-title" className="text-xl font-bold text-[var(--color-text)]">
              Report an Issue
            </h2>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              Tell us about an infrastructure problem in your community.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close report form"
            className="rounded-lg p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-alt)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-[#16845B]" />
            <h3 className="mt-4 text-xl font-bold text-[var(--color-text)]">
              Report form completed!
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--color-text-muted)]">
              This is a frontend preview. Your report has not been saved or sent to the authorities.
              Database submission will be connected in a later phase.
            </p>
            <Button className="mt-6" onClick={onClose}>Close</Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="report-category" className="mb-1.5 block text-[13px] font-medium text-[var(--color-text)]">
                Issue category *
              </label>
              <select
                id="report-category"
                required
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="h-11 w-full rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-sm text-[var(--color-text)] focus:border-[var(--color-action)] focus:outline-none focus:ring-2 focus:ring-[var(--color-action-soft)]"
              >
                <option value="">Select a category</option>
                <option value="Road damage">Road damage / Potholes</option>
                <option value="Streetlight">Streetlight problem</option>
                <option value="Water supply">Water supply</option>
                <option value="Drainage">Drainage / Sewage</option>
                <option value="Waste management">Waste management</option>
                <option value="Public property">Public property damage</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <Input
              label="Issue title"
              required
              placeholder="Example: Streetlight not working"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={100}
            />

            <div>
  <div className="mb-2">
    <label className="block text-[13px] font-medium text-[var(--color-text)]">
      Select Issue Location *
    </label>
    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
      Use your current location or click anywhere on the map to select a different place.
    </p>
  </div>

  <div className="overflow-hidden rounded-xl border border-[var(--color-border)]">
    <InteractiveMap
      className="h-[260px] w-full"
      autoLocate={false}
      showLocateMe
      selectedPosition={selectedPosition}
      onLocationSelect={handleLocationSelect}
    />
  </div>

  {locationLoading && (
    <p className="mt-2 text-xs text-[var(--color-action)]">
      Finding selected address...
    </p>
  )}
</div>

<Input
  label="Location"
  required
  placeholder="Select a location on the map or enter manually"
  value={location}
  onChange={(event) => setLocation(event.target.value)}
  maxLength={200}
/>

            <Textarea
              label="Description"
              required
              placeholder="Describe the issue and provide any useful details..."
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
              maxLength={1000}
            />

            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-alt)] p-3 text-xs leading-relaxed text-[var(--color-text-muted)]">
              Frontend preview only. No report will be stored or submitted until the backend is connected.
            </div>

            <div className="flex flex-wrap justify-end gap-3">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" leftIcon={<Plus className="h-4 w-4" />}>
                Preview Submission
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  , document.body);
}
