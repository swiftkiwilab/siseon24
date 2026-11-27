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

export function feeOf(course: Course, mode: FeeMode): number {
  return course.greenFee[mode];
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

/** Saturday/Sunday by the calendar date (holidays ignored). */
export function isWeekendDate(ymd: string): boolean {
  const [y, m, d] = ymd.split('-').map(Number);
  if (!y || !m || !d) return false;
  const day = new Date(y, m - 1, d).getDay();
  return day === 0 || day === 6;
}

export function makeId(): string {
  try {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  } catch {
    /* fall through */
  }
  return `u-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
