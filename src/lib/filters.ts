import type { Course, CourseType, Region } from '../types';
import { feeOf, hasKnownFee, type FeeMode } from './format';

export const ALL_REGIONS: Region[] = [
  '서울', '경기', '인천', '강원', '충북', '충남', '대전', '세종',
  '전북', '전남', '광주', '경북', '경남', '대구', '울산', '부산', '제주',
];

export type HolesFilter = 'all' | '9' | '18' | '27+';
export const HOLES_OPTIONS: { value: HolesFilter; label: string }[] = [
  { value: 'all', label: '홀수 전체' },
  { value: '9', label: '9홀' },
  { value: '18', label: '18홀' },
  { value: '27+', label: '27홀 이상' },
];

export interface PricePreset {
  id: string;
  label: string;
  min?: number;
  max?: number; // exclusive
}
export const PRICE_PRESETS: PricePreset[] = [
  { id: 'all', label: '가격 전체' },
  { id: 'u15', label: '15만 미만', max: 150000 },
  { id: '15-20', label: '15~20만', min: 150000, max: 200000 },
  { id: '20-25', label: '20~25만', min: 200000, max: 250000 },
  { id: 'o25', label: '25만 이상', min: 250000 },
];

export interface Filters {
  query: string;
  region: Region | 'all';
  type: CourseType | 'all';
  holes: HolesFilter;
  noCaddie: boolean;
  price: string; // PricePreset id
  favoritesOnly: boolean;
}

export const DEFAULT_FILTERS: Filters = {
  query: '',
  region: 'all',
  type: 'all',
  holes: 'all',
  noCaddie: false,
  price: 'all',
  favoritesOnly: false,
};

export function activeFilterCount(f: Filters): number {
  return (
    (f.region !== 'all' ? 1 : 0) +
    (f.type !== 'all' ? 1 : 0) +
    (f.holes !== 'all' ? 1 : 0) +
    (f.noCaddie ? 1 : 0) +
    (f.price !== 'all' ? 1 : 0) +
    (f.favoritesOnly ? 1 : 0)
  );
}

export function matchesQuery(c: Course, q: string): boolean {
  const s = q.trim().toLowerCase().replace(/\s+/g, '');
  if (!s) return true;
  const hay = `${c.name}${c.region}${c.address}`.toLowerCase().replace(/\s+/g, '');
  return hay.includes(s);
}

export function applyFilters(
  courses: Course[],
  f: Filters,
  mode: FeeMode,
  favorites: Set<string>,
): Course[] {
  const preset = PRICE_PRESETS.find((p) => p.id === f.price) ?? PRICE_PRESETS[0];
  return courses.filter((c) => {
    if (!matchesQuery(c, f.query)) return false;
    if (f.region !== 'all' && c.region !== f.region) return false;
    if (f.type !== 'all' && c.type !== f.type) return false;
    if (f.holes === '9' && c.holes !== 9) return false;
    if (f.holes === '18' && c.holes !== 18) return false;
    if (f.holes === '27+' && c.holes < 27) return false;
    if (f.noCaddie && !c.noCaddieAvailable) return false;
    if (preset.min != null || preset.max != null) {
      // 실시간 변동 요금 골프장은 가격대가 정해져 있지 않으므로 가격 필터에서 제외
      if (!hasKnownFee(c)) return false;
      const fee = feeOf(c, mode);
      if (preset.min != null && fee < preset.min) return false;
      if (preset.max != null && fee >= preset.max) return false;
    }
    if (f.favoritesOnly && !favorites.has(c.id)) return false;
    return true;
  });
}
