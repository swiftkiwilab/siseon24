import { useCallback, useMemo } from 'react';
import { STORAGE_KEYS } from '../lib/storage';
import { useStoredState } from './useStoredState';

const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');

export function useFavorites() {
  const [ids, setIds] = useStoredState<string[]>(STORAGE_KEYS.favorites, [], isStringArray);
  const favorites = useMemo(() => new Set(ids), [ids]);
  const toggle = useCallback(
    (id: string) => setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])),
    [setIds],
  );
  return { favorites, toggle };
}
