import type { Course, RatingBreakdown, Review } from '../types';
import { isWeekendDate, type FeeMode } from './format';

export const RATING_KEYS: (keyof RatingBreakdown)[] = ['green', 'difficulty', 'caddie', 'facility', 'value'];
export const RATING_LABEL: Record<keyof RatingBreakdown, string> = {
  green: '그린',
  difficulty: '난이도',
  caddie: '캐디',
  facility: '시설',
  value: '가성비',
};

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);

export interface RatingSummary {
  count: number;
  averages: Record<keyof RatingBreakdown, number>;
  /** Mean of green/caddie/facility/value (difficulty is not "good/bad"). */
  overall: number;
}

export function summarizeRatings(reviews: Review[]): RatingSummary {
  const averages = {} as Record<keyof RatingBreakdown, number>;
  for (const k of RATING_KEYS) averages[k] = mean(reviews.map((r) => r.ratings[k]));
  const overall = mean([averages.green, averages.caddie, averages.facility, averages.value].filter(Number.isFinite));
  return { count: reviews.length, averages, overall };
}

export interface PaidFeeSummary {
  all: { avg: number; count: number };
  weekday: { avg: number; count: number };
  weekend: { avg: number; count: number };
}

export function summarizePaidFees(reviews: Review[]): PaidFeeSummary {
  const withFee = reviews.filter((r) => typeof r.paidFee === 'number' && r.paidFee > 0);
  const wk = withFee.filter((r) => !isWeekendDate(r.playedOn));
  const we = withFee.filter((r) => isWeekendDate(r.playedOn));
  const s = (rs: Review[]) => ({ avg: mean(rs.map((r) => r.paidFee as number)), count: rs.length });
  return { all: s(withFee), weekday: s(wk), weekend: s(we) };
}

export interface TrendInsight {
  avg: number;
  current: number;
  /** (current - avg) / avg * 100 */
  pct: number;
  min: number;
  max: number;
}

export function feeTrendInsight(course: Course, mode: FeeMode): TrendInsight | null {
  const hist = course.feeHistory.map((p) => p[mode]).filter((v) => Number.isFinite(v) && v > 0);
  if (!hist.length) return null;
  const avg = mean(hist);
  const current = course.greenFee[mode];
  return { avg, current, pct: ((current - avg) / avg) * 100, min: Math.min(...hist), max: Math.max(...hist) };
}

export function sortReviewsNewestFirst(reviews: Review[]): Review[] {
  return [...reviews].sort((a, b) => (b.createdAt || b.playedOn).localeCompare(a.createdAt || a.playedOn));
}
