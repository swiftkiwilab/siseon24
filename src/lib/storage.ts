// All localStorage access goes through here; every call is guarded because storage
// can be unavailable (private mode, blocked cookies, quota exceeded).

const PREFIX = 'fieldmap.';

export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const STORAGE_KEYS = {
  reviews: 'reviews.v1',
  favorites: 'favorites.v1',
  // v2: 배너 문구가 '일부만 공식 요금'으로 바뀌어 다시 한 번 보여준다
  bannerDismissed: 'demoBannerDismissed.v2',
  feeMode: 'feeMode.v1',
  // 로컬 이벤트 카운터 (lib/analytics.ts, #stats 화면)
  analytics: 'analytics.v1',
} as const;
