import { lazy, Suspense } from 'react';

type Coordinates = [number, number];

interface InteractiveMapProps {
  className?: string;
  autoLocate?: boolean;
  showLocateMe?: boolean;
  selectedPosition?: Coordinates | null;
  onLocationSelect?: (position: Coordinates) => void;
}

const InteractiveMapImpl = lazy(() => import('./InteractiveMapImpl'));

/** Loads Leaflet only on routes that actually display an interactive map. */
export default function InteractiveMap(props: InteractiveMapProps) {
  return (
    <Suspense fallback={<div className={`w-full ${props.className ?? 'h-[320px]'}`} aria-busy="true" />}>
      <InteractiveMapImpl {...props} />
    </Suspense>
  );
}
