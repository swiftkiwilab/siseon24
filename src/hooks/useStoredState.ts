import { useCallback, useState } from 'react';
import { readJSON, writeJSON } from '../lib/storage';

/** useState persisted to localStorage (silently in-memory if storage fails). */
export function useStoredState<T>(key: string, initial: T, validate?: (v: unknown) => v is T) {
  const [value, setValue] = useState<T>(() => {
    const v = readJSON<unknown>(key, initial);
    if (validate && !validate(v)) return initial;
    return v as T;
  });
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const v = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
        writeJSON(key, v);
        return v;
      });
    },
    [key],
  );
  return [value, set] as const;
}
