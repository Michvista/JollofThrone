import { useCallback, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const listeners = new Map<string, Set<(v: any) => void>>();

/** JSON value in AsyncStorage, shared live between every screen that uses the same key. */
export function usePersistent<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);
  const ref = useRef(value);
  ref.current = value;

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(key)
      .then((raw) => {
        if (alive && raw != null) setValue(JSON.parse(raw));
      })
      .catch(() => {})
      .finally(() => alive && setLoaded(true));
    const set = listeners.get(key) ?? new Set();
    set.add(setValue);
    listeners.set(key, set);
    return () => {
      alive = false;
      set.delete(setValue);
    };
  }, [key]);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      const v = typeof next === 'function' ? (next as (p: T) => T)(ref.current) : next;
      ref.current = v;
      listeners.get(key)?.forEach((fn) => fn(v));
      AsyncStorage.setItem(key, JSON.stringify(v)).catch(() => {});
    },
    [key]
  );

  return [value, update, loaded] as const;
}
