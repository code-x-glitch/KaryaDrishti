
import { useEffect, useState } from 'react';
import L from 'leaflet';
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

type Coordinates = [number, number];

interface InteractiveMapProps {
  className?: string;
  autoLocate?: boolean;
  showLocateMe?: boolean;
  selectedPosition?: Coordinates | null;
  onLocationSelect?: (position: Coordinates) => void;
}

const DEFAULT_CENTER: Coordinates = [20.5937, 78.9629];

const selectedIcon = L.divIcon({
  className: '',
  html: '<div style="width:22px;height:22px;background:#087E8B;border:3px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,.35)"></div>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

const currentLocationIcon = L.divIcon({
  className: '',
  html: '<div style="width:18px;height:18px;background:#2878C7;border:3px solid white;border-radius:50%;box-shadow:0 0 0 7px rgba(40,120,199,.2)"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

function MapClickHandler({
  onSelect,
}: {
  onSelect: (position: Coordinates) => void;
}) {
  useMapEvents({
    click(event) {
      onSelect([event.latlng.lat, event.latlng.lng]);
    },
  });

  return null;
}

function MapController({
  center,
  zoom,
}: {
  center: Coordinates;
  zoom: number;
}) {
  const map = useMap();

  useEffect(() => {
    map.setView(center, zoom, { animate: true });
  }, [center, zoom, map]);

  return null;
}

export default function InteractiveMap({
  className = 'h-[320px]',
  autoLocate = true,
  showLocateMe = autoLocate,
  selectedPosition,
  onLocationSelect,
}: InteractiveMapProps) {
  const [currentLocation, setCurrentLocation] =
    useState<Coordinates | null>(null);
  const [internalSelectedLocation, setInternalSelectedLocation] =
    useState<Coordinates | null>(null);
  const [center, setCenter] = useState<Coordinates>(DEFAULT_CENTER);
  const [zoom, setZoom] = useState(5);
  const [locationMessage, setLocationMessage] = useState(
    autoLocate
      ? 'Allow location access to center the map on you.'
      : 'Click anywhere on the map to select an asset location.',
  );
  const [locating, setLocating] = useState(false);

  // When selectedPosition is provided, the parent controls the marker.
  // Otherwise, this component manages its own selected location.
  const selectedLocation =
    selectedPosition !== undefined
      ? selectedPosition
      : internalSelectedLocation;

  const updateSelectedLocation = (position: Coordinates) => {
    if (selectedPosition === undefined) {
      setInternalSelectedLocation(position);
    }

    onLocationSelect?.(position);
    setLocationMessage('Location selected successfully.');
  };

  const locateMe = () => {
    if (!navigator.geolocation) {
      setLocationMessage('Geolocation is not supported by this browser.');
      return;
    }

    setLocating(true);
    setLocationMessage('Finding your location...');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coordinates: Coordinates = [
          position.coords.latitude,
          position.coords.longitude,
        ];

        setCurrentLocation(coordinates);
        updateSelectedLocation(coordinates);
        setCenter(coordinates);
        setZoom(15);
        setLocationMessage('Your current location is shown on the map.');
        setLocating(false);
      },
      () => {
        setLocationMessage(
          'Location unavailable or permission denied. You can still select a location on the map.',
        );
        setLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      },
    );
  };

  useEffect(() => {
    if (autoLocate) {
      locateMe();
    }
    // Run automatic location detection only when the map first mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={`relative w-full overflow-hidden ${className}`}>
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={5}
        scrollWheelZoom
        className="h-full w-full"
        zoomControl
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapController center={center} zoom={zoom} />
        <MapClickHandler onSelect={updateSelectedLocation} />

        {currentLocation && (
          <Marker position={currentLocation} icon={currentLocationIcon} />
        )}

        {selectedLocation && (
          <Marker position={selectedLocation} icon={selectedIcon} />
        )}
      </MapContainer>

      {showLocateMe && (
        <div className="absolute right-3 top-3 z-[1000]">
          <button
            type="button"
            onClick={locateMe}
            disabled={locating}
            className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs font-semibold text-[var(--color-text)] shadow-lg transition hover:bg-[var(--color-surface-alt)] disabled:opacity-60"
          >
            {locating ? 'Locating...' : 'Locate me'}
          </button>
        </div>
      )}

      <div className="absolute bottom-3 left-3 right-3 z-[1000] rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 px-3 py-2 text-xs text-[var(--color-text-muted)] shadow-lg backdrop-blur-sm">
        {locationMessage}
        {selectedLocation && (
          <span className="mt-1 block font-medium text-[var(--color-text)]">
            Selected: {selectedLocation[0].toFixed(5)},{' '}
            {selectedLocation[1].toFixed(5)}
          </span>
        )}
        <span className="mt-1 block">
          Click anywhere on the map to select a location.
        </span>
      </div>
    </div>
  );
}
