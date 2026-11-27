// 요금 출처 모델 헬퍼: 공식 요금표 → 대표가 도출, 후기 제보 → FeeQuote 변환, 라벨.
// NOTE: data/courses.ts 가 이 파일을 import 하므로 여기서 courses 를 import 하면 안 된다(순환).
import type { DayType, FeeAudience, FeeQuote, GreenFee, OfficialFeeSheet, Review, TeeSlot } from '../types';
import { OFFICIAL_FEE_SHEETS } from '../data/officialFees';

const SHEET_BY_COURSE = new Map(OFFICIAL_FEE_SHEETS.map((s) => [s.courseId, s]));

export function officialSheetOf(courseId: string): OfficialFeeSheet | undefined {
  return SHEET_BY_COURSE.get(courseId);
}

export const DAY_TYPE_LABEL: Record<DayType, string> = { weekday: '주중', weekend: '주말', holiday: '공휴일' };
export const SLOT_LABEL: Record<TeeSlot, string> = {
  dawn: '새벽',
  part1: '1부(오전)',
  part2: '2부(오후)',
  night: '야간',
  all: '전 시간대',
};
export const SLOT_ORDER: TeeSlot[] = ['all', 'dawn', 'part1', 'part2', 'night'];
export const AUDIENCE_LABEL: Record<FeeAudience, string> = { nonmember: '비회원', member: '회원', public: '일반' };
const AUDIENCE_ORDER: FeeAudience[] = ['nonmember', 'public', 'member'];

/** 대표가 후보: 정규 시즌(season 없음) 18홀, 비회원 → (없으면) 대중제 일반 요금. */
function headlineCandidates(quotes: FeeQuote[]): FeeQuote[] {
  const regular = quotes.filter((q) => (q.holes ?? 18) === 18 && !q.season);
  for (const aud of ['nonmember', 'public'] as const) {
    const hit = regular.filter((q) => q.audience === aud);
    if (hit.length) return hit;
  }
  return [];
}

/** 시간대 선택 규칙: 'all' > 'part1'(1부) > 'part2'(2부) > 나머지 중 최고가(과소표시 방지). */
function pickRepresentative(quotes: FeeQuote[]): number | undefined {
  if (!quotes.length) return undefined;
  for (const slot of ['all', 'part1', 'part2'] as const) {
    const q = quotes.find((x) => x.slot === slot);
    if (q) return q.fee;
  }
  return Math.max(...quotes.map((q) => q.fee));
}

/**
 * 대표가(headline) 규칙 — 지도 핀·가격 필터·최저가 정렬에 쓰는 한 개의 숫자.
 *
 *  1. 공식 요금표 중 정규 시즌(season 미지정) 18홀 요금만 본다.
 *  2. 대상: 비회원(nonmember). 비회원 구분이 없는 대중제 표는 일반(public) 요금.
 *  3. 주중 = dayType 'weekday', 주말 = 'weekend' (없으면 'holiday').
 *  4. 시간대: 'all'(구분 없음) → 'part1'(1부) → 'part2'(2부) → 그 외 최고가.
 *  5. 주중·주말 중 하나라도 못 구하면 null (데모 대표가 유지).
 */
export function headlineFromSheet(sheet: OfficialFeeSheet | undefined): GreenFee | null {
  if (!sheet || sheet.dynamicPricing) return null;
  const cands = headlineCandidates(sheet.quotes);
  const weekday = pickRepresentative(cands.filter((q) => q.dayType === 'weekday'));
  const weekendQs = cands.filter((q) => q.dayType === 'weekend');
  const weekend = pickRepresentative(weekendQs.length ? weekendQs : cands.filter((q) => q.dayType === 'holiday'));
  if (weekday == null || weekend == null) return null;
  return { weekday, weekend };
}

// ── 날짜 → 요일 유형 ─────────────────────────────────────────

/** 관공서 공휴일(대체공휴일·선거일 포함). 후기 라운드 날짜의 dayType 판정용. */
const HOLIDAYS = new Set([
  // 2025
  '2025-01-01', '2025-01-27', '2025-01-28', '2025-01-29', '2025-01-30', '2025-03-01', '2025-03-03',
  '2025-05-05', '2025-05-06', '2025-06-03', '2025-06-06', '2025-08-15', '2025-10-03', '2025-10-05',
  '2025-10-06', '2025-10-07', '2025-10-08', '2025-10-09', '2025-12-25',
  // 2026
  '2026-01-01', '2026-02-16', '2026-02-17', '2026-02-18', '2026-03-01', '2026-03-02', '2026-05-05',
  '2026-05-24', '2026-05-25', '2026-06-03', '2026-06-06', '2026-08-15', '2026-08-17', '2026-09-24',
  '2026-09-25', '2026-09-26', '2026-10-03', '2026-10-05', '2026-10-09', '2026-12-25',
]);

export function dayTypeOf(ymd: string): DayType {
  const key = ymd.slice(0, 10);
  if (HOLIDAYS.has(key)) return 'holiday';
  const [y, m, d] = key.split('-').map(Number);
  if (!y || !m || !d) return 'weekday';
  const day = new Date(y, m - 1, d).getDay();
  return day === 0 || day === 6 ? 'weekend' : 'weekday';
}

/** 주말·공휴일은 요금표에서 한 묶음으로 다룬다. */
export type DayGroup = 'weekday' | 'weekend';
export const dayGroupOf = (t: DayType): DayGroup => (t === 'weekday' ? 'weekday' : 'weekend');
export const DAY_GROUP_LABEL: Record<DayGroup, string> = { weekday: '주중', weekend: '주말·공휴일' };

const TEE_TO_SLOT: Record<NonNullable<Review['teeTime']>, TeeSlot> = {
  새벽: 'dawn',
  오전: 'part1',
  오후: 'part2',
  야간: 'night',
};

/** 후기의 paidFee → source:'report' 견적. localStorage 후기 형식은 그대로 둔다. */
export function reportQuotesFromReviews(reviews: Review[]): FeeQuote[] {
  const out: FeeQuote[] = [];
  for (const r of reviews) {
    if (typeof r.paidFee !== 'number' || !(r.paidFee > 0)) continue;
    out.push({
      courseId: r.courseId,
      source: 'report',
      dayType: dayTypeOf(r.playedOn),
      slot: r.teeTime ? (TEE_TO_SLOT[r.teeTime] ?? 'all') : 'all',
      holes: 18,
      fee: r.paidFee,
      observedAt: r.playedOn,
    });
  }
  return out;
}

/**
 * 제보와 비교할 공식가: 같은 요일 유형(주말↔공휴일은 서로 대체)·같은 시간대(없으면 'all')의
 * 대표 대상(비회원/일반) 정규 18홀 요금.
 */
export function officialFeeFor(sheet: OfficialFeeSheet | undefined, dayType: DayType, slot: TeeSlot): number | undefined {
  if (!sheet || sheet.dynamicPricing) return undefined;
  const cands = headlineCandidates(sheet.quotes);
  const order: DayType[] = dayType === 'weekday' ? ['weekday'] : dayType === 'holiday' ? ['holiday', 'weekend'] : ['weekend', 'holiday'];
  for (const dt of order) {
    const qs = cands.filter((q) => q.dayType === dt);
    const hit = qs.find((q) => q.slot === slot) ?? qs.find((q) => q.slot === 'all');
    if (hit) return hit.fee;
  }
  return undefined;
}

export interface FeeTableRow {
  key: string;
  slot: TeeSlot;
  audience?: FeeAudience;
  holes: number;
  season?: string;
  /** 같은 묶음 안에서 공휴일 요금이 주말과 다를 때만 'holiday' */
  dayType: DayType;
  fee: number;
}

/** 요금표 한 탭(주중 / 주말·공휴일)의 행 목록. 주말·공휴일이 같은 값이면 한 줄로 합친다. */
export function feeTableRows(sheet: OfficialFeeSheet, group: DayGroup): FeeTableRow[] {
  const inGroup = sheet.quotes.filter((q) => dayGroupOf(q.dayType) === group);
  const sig = (q: FeeQuote) => `${q.slot}|${q.audience ?? ''}|${q.holes ?? 18}|${q.season ?? ''}`;
  const rows: FeeTableRow[] = [];
  const seen = new Map<string, number>();
  // weekend first so holiday duplicates collapse into it
  const sorted = [...inGroup].sort((a, b) => (a.dayType === 'holiday' ? 1 : 0) - (b.dayType === 'holiday' ? 1 : 0));
  for (const q of sorted) {
    const s = sig(q);
    const prev = seen.get(s);
    if (prev != null && prev === q.fee) continue;
    seen.set(s, q.fee);
    rows.push({
      key: `${s}|${q.dayType}`,
      slot: q.slot,
      audience: q.audience,
      holes: q.holes ?? 18,
      season: q.season,
      dayType: q.dayType,
      fee: q.fee,
    });
  }
  const audRank = (a?: FeeAudience) => (a ? AUDIENCE_ORDER.indexOf(a) : 9);
  rows.sort(
    (a, b) =>
      (a.season ? 1 : 0) - (b.season ? 1 : 0) ||
      b.holes - a.holes ||
      audRank(a.audience) - audRank(b.audience) ||
      SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot) ||
      (a.dayType === 'holiday' ? 1 : 0) - (b.dayType === 'holiday' ? 1 : 0),
  );
  return rows;
}
