import type { Course } from '../types';

export type FeeMode = 'weekday' | 'weekend';
export const FEE_MODE_LABEL: Record<FeeMode, string> = { weekday: '주중', weekend: '주말' };

/** 185000 -> "18.5만", 180000 -> "18만" */
export function toManwon(won: number): string {
  const man = Math.round(won / 1000) / 10;
  return `${Number.isInteger(man) ? man.toFixed(0) : man.toFixed(1)}만`;
}

/** 185000 -> "185,000원" */
export function formatWon(won: number): string {
  return `${Math.round(won).toLocaleString('ko-KR')}원`;
}

/** 대표가(headline). 실시간 변동 골프장은 데모 값이므로 hasKnownFee 로 먼저 거른다. */
export function feeOf(course: Course, mode: FeeMode): number {
  return course.greenFee[mode];
}

/** false = 실시간 변동 요금(대표가가 데모 값이라 숫자로 보여주거나 비교하지 않음). */
export function hasKnownFee(course: Course): boolean {
  return course.feeStatus !== 'dynamic';
}

/** 핀·목록용 짧은 가격 라벨: '22만' 또는 '변동'. */
export function feeShortLabel(course: Course, mode: FeeMode): string {
  return hasKnownFee(course) ? toManwon(feeOf(course, mode)) : '변동';
}

/** 'YYYY-MM-DD' -> '2026.11.02' */
export function formatDate(ymd: string): string {
  const d = ymd.slice(0, 10).split('-');
  if (d.length !== 3) return ymd;
  return `${d[0]}.${d[1]}.${d[2]}`;
}

/** 'YYYY-MM' -> '11월' */
export function monthLabel(ym: string): string {
  const m = Number(ym.split('-')[1]);
  return Number.isFinite(m) ? `${m}월` : ym;
}

export function holesLabel(holes: number): string {
  return `${holes}홀`;
}

export function todayYMD(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function makeId(): string {
  try {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  } catch {
    /* fall through */
  }
  return `u-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
