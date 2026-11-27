import { useEffect, type Ref } from 'react';
import { MapContainer, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import type { LatLngBounds, Map as LeafletMap } from 'leaflet';
import type { Course } from '../types';
import type { FeeMode } from '../lib/format';
import type { PriceScale } from '../lib/priceScale';
import { ClusterLayer } from './ClusterLayer';

const KOREA_CENTER: [number, number] = [36.0, 127.8];
const KOREA_ZOOM = 7;

interface Props {
  mapRef: Ref<LeafletMap>;
  courses: Course[];
  mode: FeeMode;
  scale: PriceScale;
  selectedId: string | null;
  favorites: Set<string>;
  onSelect: (id: string) => void;
  onMapClick: () => void;
  onBoundsChange: (b: LatLngBounds) => void;
}

function MapEvents({ onMapClick, onBoundsChange }: Pick<Props, 'onMapClick' | 'onBoundsChange'>) {
  const map = useMap();
  useMapEvents({
    click: onMapClick,
    moveend: () => onBoundsChange(map.getBounds()),
  });
  useEffect(() => {
    onBoundsChange(map.getBounds());
    // container may be sized after first paint
    const t = window.setTimeout(() => map.invalidateSize(), 0);
    return () => window.clearTimeout(t);
  }, [map, onBoundsChange]);
  return null;
}

export function MapView(props: Props) {
  return (
    <MapContainer
      ref={props.mapRef}
      center={KOREA_CENTER}
      zoom={KOREA_ZOOM}
      minZoom={6}
      maxZoom={17}
      maxBounds={[
        [31.5, 122.5],
        [40.5, 133.5],
      ]}
      zoomControl={false}
      className="map"
      attributionControl
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        subdomains={['a', 'b', 'c']}
      />
      <ClusterLayer
        courses={props.courses}
        mode={props.mode}
        scale={props.scale}
        selectedId={props.selectedId}
        favorites={props.favorites}
        onSelect={props.onSelect}
      />
      <MapEvents onMapClick={props.onMapClick} onBoundsChange={props.onBoundsChange} />
    </MapContainer>
  );
}
