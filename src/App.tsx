import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L, { type LatLngBounds, type Map as LeafletMap } from 'leaflet';
import { courses } from './data/courses';
import type { Course, Review } from './types';
import { MapView } from './components/MapView';
import { TopBar } from './components/TopBar';
import { DemoBanner, Legend, ModeToggle } from './components/MapOverlay';
import { BottomSheet, type Snap } from './components/BottomSheet';
import { CourseBody, CourseHeader } from './components/CourseDetail';
import { CheapestList, CheapestListHeader } from './components/CheapestList';
import { ReviewForm } from './components/ReviewForm';
import { ListIcon } from './components/Icons';
import { Mascot } from './components/Mascot';
import { StatsView } from './components/StatsView';
import { track } from './lib/analytics';
import { useFavorites } from './hooks/useFavorites';
import { useReviews } from './hooks/useReviews';
import { useStoredState } from './hooks/useStoredState';
import { DEFAULT_FILTERS, applyFilters, type Filters } from './lib/filters';
import { hasKnownFee, type FeeMode } from './lib/format';
import { buildPriceScale } from './lib/priceScale';
import { STORAGE_KEYS } from './lib/storage';

const isFeeMode = (v: unknown): v is FeeMode => v === 'weekday' || v === 'weekend';
const isBool = (v: unknown): v is boolean => typeof v === 'boolean';
const EMPTY: Review[] = [];
const OFFICIAL_COUNT = courses.filter((c) => c.feeStatus === 'official').length;
const isStatsHash = () => {
  try {
    return window.location.hash === '#stats';
  } catch {
    return false;
  }
};
const REVIEW_THANKS = '후기가 등록됐어요. 고마워요!';

export default function App() {
  const mapRef = useRef<LeafletMap>(null);
  const [mode, setMode] = useStoredState<FeeMode>(STORAGE_KEYS.feeMode, 'weekday', isFeeMode);
  const [bannerDismissed, setBannerDismissed] = useStoredState<boolean>(STORAGE_KEYS.bannerDismissed, false, isBool);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sheetSnap, setSheetSnap] = useState<Snap>('half');
  const [listOpen, setListOpen] = useState(false);
  const [listSnap, setListSnap] = useState<Snap>('half');
  const [formOpen, setFormOpen] = useState(false);
  const [bounds, setBounds] = useState<LatLngBounds | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  // 숨은 점검 화면: 주소 끝에 #stats
  const [statsOpen, setStatsOpen] = useState(() => isStatsHash());

  const { favorites, toggle: toggleFav } = useFavorites();
  const { byCourse, addReview, userReviewIds } = useReviews();

  const scale = useMemo(() => buildPriceScale(courses, mode), [mode]);
  const filtered = useMemo(() => applyFilters(courses, filters, mode, favorites), [filters, mode, favorites]);
  const selected = useMemo(() => courses.find((c) => c.id === selectedId) ?? null, [selectedId]);

  const visibleSorted = useMemo(() => {
    const inView = bounds ? filtered.filter((c) => bounds.contains([c.lat, c.lng])) : filtered;
    // 실시간 변동 요금 골프장은 가격 비교가 안 되므로 맨 뒤로
    const key = (c: Course) => (hasKnownFee(c) ? c.greenFee[mode] : Infinity);
    return [...inView].sort((a, b) => key(a) - key(b));
  }, [filtered, bounds, mode]);

  useEffect(() => {
    const on = () => setStatsOpen(isStatsHash());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  const closeStats = useCallback(() => {
    setStatsOpen(false);
    try {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    } catch {
      window.location.hash = '';
    }
  }, []);

  // 상세 열기 통계 (핀·검색·목록 어느 경로든)
  useEffect(() => {
    if (selectedId) track('course_open', { courseId: selectedId });
  }, [selectedId]);

  const changeMode = useCallback(
    (m: FeeMode) => {
      if (m === mode) return;
      setMode(m);
      track('fee_mode_toggle', { mode: m });
    },
    [mode, setMode],
  );

  // toast auto-hide
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(t);
  }, [toast]);

  /** Fly so the course sits in the upper part of the screen, above the half sheet. */
  const focusCourse = useCallback((c: Course, minZoom = 12) => {
    const map = mapRef.current;
    if (!map) return;
    const zoom = Math.max(map.getZoom(), minZoom);
    const offsetY = map.getSize().y * 0.22;
    const pt = map.project([c.lat, c.lng], zoom).add([0, offsetY]);
    map.flyTo(map.unproject(pt, zoom), zoom, { duration: 0.6 });
  }, []);

  const fitCourses = useCallback((list: Course[]) => {
    const map = mapRef.current;
    if (!map || !list.length) return;
    if (list.length === 1) return focusCourse(list[0]);
    const b = L.latLngBounds(list.map((c) => [c.lat, c.lng] as [number, number]));
    map.flyToBounds(b, { paddingTopLeft: [24, 150], paddingBottomRight: [24, 90], maxZoom: 12, duration: 0.6 });
  }, [focusCourse]);

  const selectCourse = useCallback(
    (id: string, fly: 'pan' | 'fly' = 'pan') => {
      const c = courses.find((x) => x.id === id);
      if (!c) return;
      setSelectedId(id);
      setSheetSnap('half');
      setListOpen(false);
      const map = mapRef.current;
      if (map) focusCourse(c, fly === 'fly' ? 12 : map.getZoom());
    },
    [focusCourse],
  );

  const closeSheet = useCallback(() => setSelectedId(null), []);

  const patchFilters = (patch: Partial<Filters>) => {
    setFilters((f) => ({ ...f, ...patch }));
    if (patch.region && patch.region !== 'all') {
      const list = courses.filter((c) => c.region === patch.region);
      fitCourses(list);
    }
  };

  // Esc closes the top-most layer
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (statsOpen) closeStats();
      else if (formOpen) setFormOpen(false);
      else if (selectedId) setSelectedId(null);
      else if (listOpen) setListOpen(false);
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [formOpen, selectedId, listOpen, statsOpen, closeStats]);

  const reviews = selected ? (byCourse.get(selected.id) ?? EMPTY) : EMPTY;

  return (
    <div className="app">
      <MapView
        mapRef={mapRef}
        courses={filtered}
        mode={mode}
        scale={scale}
        selectedId={selectedId}
        favorites={favorites}
        onSelect={(id) => selectCourse(id)}
        onMapClick={() => {
          setSelectedId(null);
        }}
        onBoundsChange={setBounds}
      />

      <TopBar
        courses={courses}
        filters={filters}
        mode={mode}
        onChange={patchFilters}
        onReset={() => setFilters((f) => ({ ...DEFAULT_FILTERS, query: f.query }))}
        onPickCourse={(c) => {
          setFilters((f) => ({ ...f, query: '' }));
          selectCourse(c.id, 'fly');
        }}
        onSubmitSearch={(list) => fitCourses(list)}
      />

      <div className={`map-tools${selected || listOpen ? ' is-covered' : ''}`}>
        <Legend scale={scale} mode={mode} />
        <ModeToggle mode={mode} onChange={changeMode} />
      </div>

      {!selected && !listOpen && (
        <div className="bottom-dock">
          {!bannerDismissed && <DemoBanner officialCount={OFFICIAL_COUNT} onClose={() => setBannerDismissed(true)} />}
          <button type="button" className="fab" onClick={() => setListOpen(true)}>
            <ListIcon size={18} />
            현재 화면 최저가
            <span className="fab-count">{visibleSorted.length}곳</span>
          </button>
        </div>
      )}

      {filtered.length === 0 && (
        <div className="no-result" role="status">
          조건에 맞는 골프장이 없어요
        </div>
      )}

      {listOpen && !selected && (
        <BottomSheet
          label="현재 화면 최저가 목록"
          snap={listSnap}
          onSnapChange={setListSnap}
          onClose={() => setListOpen(false)}
          halfRatio={0.55}
          header={<CheapestListHeader count={visibleSorted.length} mode={mode} onClose={() => setListOpen(false)} />}
        >
          <CheapestList
            courses={visibleSorted}
            mode={mode}
            scale={scale}
            favorites={favorites}
            onPick={(c) => selectCourse(c.id, 'fly')}
          />
        </BottomSheet>
      )}

      {selected && (
        <BottomSheet
          key={selected.id}
          label={`${selected.name} 상세`}
          snap={sheetSnap}
          onSnapChange={setSheetSnap}
          onClose={closeSheet}
          header={
            <CourseHeader
              course={selected}
              mode={mode}
              isFav={favorites.has(selected.id)}
              onToggleFav={() => {
                const wasFav = favorites.has(selected.id);
                toggleFav(selected.id);
                setToast(wasFav ? '관심 골프장에서 뺐어요' : '관심 골프장에 추가했어요');
              }}
              onClose={closeSheet}
            />
          }
        >
          <CourseBody
            course={selected}
            mode={mode}
            reviews={reviews}
            userReviewIds={userReviewIds}
            onWriteReview={() => setFormOpen(true)}
          />
        </BottomSheet>
      )}

      {formOpen && selected && (
        <ReviewForm
          course={selected}
          onClose={() => setFormOpen(false)}
          onSubmit={(r) => {
            addReview(r);
            track('review_submit', { courseId: r.courseId });
            setFormOpen(false);
            setSheetSnap('full');
            setToast(REVIEW_THANKS);
          }}
        />
      )}

      {statsOpen && <StatsView onClose={closeStats} />}

      {toast && (
        <div className={`toast${toast === REVIEW_THANKS ? ' toast-mascot' : ''}`} role="status">
          {toast === REVIEW_THANKS && <Mascot pose="cheer" size={40} />}
          {toast}
        </div>
      )}
    </div>
  );
}
