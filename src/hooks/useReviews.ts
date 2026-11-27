import { useCallback, useMemo } from 'react';
import { seedReviews } from '../data/reviews';
import type { Review } from '../types';
import { STORAGE_KEYS } from '../lib/storage';
import { sortReviewsNewestFirst } from '../lib/stats';
import { useStoredState } from './useStoredState';

function isReview(v: unknown): v is Review {
  if (!v || typeof v !== 'object') return false;
  const r = v as Record<string, unknown>;
  const ratings = r.ratings as Record<string, unknown> | undefined;
  return (
    typeof r.id === 'string' &&
    typeof r.courseId === 'string' &&
    typeof r.author === 'string' &&
    typeof r.playedOn === 'string' &&
    typeof r.createdAt === 'string' &&
    typeof r.text === 'string' &&
    !!ratings &&
    ['green', 'difficulty', 'caddie', 'facility', 'value'].every((k) => typeof ratings[k] === 'number')
  );
}
const isReviewArray = (v: unknown): v is Review[] => Array.isArray(v);

export function useReviews() {
  const [stored, setStored] = useStoredState<Review[]>(STORAGE_KEYS.reviews, [], isReviewArray);
  const userReviews = useMemo(() => stored.filter(isReview), [stored]);

  const byCourse = useMemo(() => {
    const map = new Map<string, Review[]>();
    const seen = new Set<string>();
    for (const r of [...userReviews, ...seedReviews]) {
      if (seen.has(r.id)) continue;
      seen.add(r.id);
      const list = map.get(r.courseId);
      if (list) list.push(r);
      else map.set(r.courseId, [r]);
    }
    for (const [k, list] of map) map.set(k, sortReviewsNewestFirst(list));
    return map;
  }, [userReviews]);

  const userReviewIds = useMemo(() => new Set(userReviews.map((r) => r.id)), [userReviews]);

  const addReview = useCallback((r: Review) => setStored((prev) => [r, ...prev]), [setStored]);

  return { byCourse, addReview, userReviewIds };
}
