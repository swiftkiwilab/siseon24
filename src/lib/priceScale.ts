import type { Course } from '../types';
import { feeOf, hasKnownFee, toManwon, type FeeMode } from './format';

/**
 * Ordinal single-hue (green) ramp, light = cheap -> dark = expensive.
 * Lightest step still clears ~2:1 against light map tiles (with a white ring + shadow).
 */
export const PRICE_COLORS = ['#8fdcae', '#4fbf82', '#239a5d', '#147444', '#0b4a2b'] as const;
/** Text ink per step (dark ink on the two light steps). */
export const PRICE_INKS = ['#0b2e1b', '#0b2e1b', '#ffffff', '#ffffff', '#ffffff'] as const;

export interface PriceScale {
  /** Upper bounds (exclusive) of buckets 0..3, in KRW; bucket 4 is open-ended. */
  breaks: number[];
  bucketOf: (won: number) => number;
  labels: string[];
}

function roundTo5k(won: number) {
  return Math.round(won / 5000) * 5000;
}

/** Quantile buckets over all courses for the given mode, rounded to 0.5만원. */
export function buildPriceScale(courses: Course[], mode: FeeMode): PriceScale {
  const fees = courses
    .filter(hasKnownFee)
    .map((c) => feeOf(c, mode))
    .sort((a, b) => a - b);
  let breaks: number[];
  if (fees.length < 5) {
    breaks = mode === 'weekday' ? [120000, 160000, 200000, 250000] : [160000, 210000, 260000, 310000];
  } else {
    const q = (p: number) => fees[Math.min(fees.length - 1, Math.floor(p * fees.length))];
    breaks = [q(0.2), q(0.4), q(0.6), q(0.8)].map(roundTo5k);
    // ensure strictly increasing
    for (let i = 1; i < breaks.length; i++) if (breaks[i] <= breaks[i - 1]) breaks[i] = breaks[i - 1] + 5000;
  }
  const bucketOf = (won: number) => {
    for (let i = 0; i < breaks.length; i++) if (won < breaks[i]) return i;
    return breaks.length;
  };
  const labels = [
    `~${toManwon(breaks[0])}`,
    ...breaks.slice(0, -1).map((b, i) => `${toManwon(b)}~${toManwon(breaks[i + 1])}`),
    `${toManwon(breaks[breaks.length - 1])}~`,
  ];
  return { breaks, bucketOf, labels };
}
