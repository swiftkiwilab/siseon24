import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import { MarkerClusterGroup } from 'leaflet.markercluster';
import type { Course } from '../types';
import { feeOf, feeShortLabel, hasKnownFee, toManwon, type FeeMode } from '../lib/format';
import { PRICE_COLORS, PRICE_INKS, type PriceScale } from '../lib/priceScale';

interface Props {
  courses: Course[];
  mode: FeeMode;
  scale: PriceScale;
  selectedId: string | null;
  favorites: Set<string>;
  onSelect: (id: string) => void;
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);

function pillIcon(course: Course, mode: FeeMode, scale: PriceScale, selected: boolean, fav: boolean) {
  const known = hasKnownFee(course);
  const official = course.feeStatus === 'official';
  const fee = feeOf(course, mode);
  const b = scale.bucketOf(fee);
  // 실시간 변동 요금: 가격 색 대신 중립 회색 + '변동'
  const style = selected || !known ? '' : `background:${PRICE_COLORS[b]};color:${PRICE_INKS[b]};--tail:${PRICE_COLORS[b]}`;
  const label = known ? `${toManwon(fee)}원${official ? ', 공식 요금' : ''}` : '실시간 변동 요금';
  const cls = `pill${selected ? ' is-selected' : ''}${known ? '' : ' is-dynamic'}`;
  return L.divIcon({
    className: 'pin-anchor',
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    html: `<div class="${cls}" style="${style}" role="button" aria-label="${escapeHtml(course.name)} ${label}">${
      fav ? '<span class="pill-fav" aria-hidden="true">♥</span>' : ''
    }${feeShortLabel(course, mode)}${official ? '<span class="pill-ok" aria-hidden="true"></span>' : ''}</div>`,
  });
}

type CourseMarker = L.Marker & { courseId?: string; fee?: number };

export function ClusterLayer({ courses, mode, scale, selectedId, favorites, onSelect }: Props) {
  const map = useMap();
  const groupRef = useRef<MarkerClusterGroup<L.Marker> | null>(null);
  const markersRef = useRef(new Map<string, CourseMarker>());
  const onSelectRef = useRef(onSelect);
  const scaleRef = useRef(scale);
  useEffect(() => {
    onSelectRef.current = onSelect;
    scaleRef.current = scale;
  });

  // Create the cluster group once.
  useEffect(() => {
    const group = new MarkerClusterGroup<L.Marker>({
      maxClusterRadius: (z: number) => (z >= 11 ? 40 : 64),
      showCoverageOnHover: false,
      spiderfyOnMaxZoom: true,
      disableClusteringAtZoom: 13,
      iconCreateFunction: (cluster: { getAllChildMarkers(): L.Marker[]; getChildCount(): number }) => {
        const children = cluster.getAllChildMarkers() as CourseMarker[];
        const min = Math.min(...children.map((m) => m.fee ?? Infinity));
        const ring = Number.isFinite(min) ? PRICE_COLORS[scaleRef.current.bucketOf(min)] : '#c9cec9';
        const n = cluster.getChildCount();
        const size = n >= 20 ? 60 : n >= 8 ? 54 : 48;
        return L.divIcon({
          className: 'pin-anchor',
          iconSize: [0, 0],
          html: `<div class="cluster" style="width:${size}px;height:${size}px;--ring:${ring}"><b>${n}곳</b><small>${
            Number.isFinite(min) ? `${toManwon(min)}~` : ''
          }</small></div>`,
        });
      },
    } as never);
    groupRef.current = group;
    map.addLayer(group as unknown as L.Layer);
    const markers = markersRef.current;
    return () => {
      map.removeLayer(group as unknown as L.Layer);
      groupRef.current = null;
      markers.clear();
    };
  }, [map]);

  // (Re)build markers when the visible set or fee mode changes.
  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    group.clearLayers();
    const markers = markersRef.current;
    markers.clear();
    const list: CourseMarker[] = courses.map((c) => {
      const m: CourseMarker = L.marker([c.lat, c.lng], {
        icon: pillIcon(c, mode, scaleRef.current, false, false),
        keyboard: true,
        title: c.name,
        riseOnHover: true,
      });
      m.courseId = c.id;
      m.fee = hasKnownFee(c) ? feeOf(c, mode) : undefined;
      m.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        onSelectRef.current(c.id);
      });
      markers.set(c.id, m);
      return m;
    });
    group.addLayers(list as never);
  }, [courses, mode, scale]);

  // Update icon styling for selection / favorites without re-clustering.
  useEffect(() => {
    const byId = new Map(courses.map((c) => [c.id, c]));
    for (const [id, m] of markersRef.current) {
      const c = byId.get(id);
      if (!c) continue;
      const sel = id === selectedId;
      m.setIcon(pillIcon(c, mode, scale, sel, favorites.has(id)));
      m.setZIndexOffset(sel ? 1000 : 0);
    }
  }, [courses, mode, scale, selectedId, favorites]);

  return null;
}
