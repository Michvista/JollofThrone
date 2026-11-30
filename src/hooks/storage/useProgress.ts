import { useCallback } from 'react';
import { usePersistent } from './usePersistent';
import { STORAGE_KEYS } from '../../utils/storage/storageKeys';
import { DailyRecord, dailyNumber, streakFrom } from '../../data/daily';

/** Stars per dish: key "countryId:dishIndex" → 0-3 (best ever). 32 dishes × 3 = 96 stars. */
export const useStars = () => {
  const [stars, setStars] = usePersistent<Record<string, number>>(STORAGE_KEYS.STARS, {});
  const record = useCallback(
    (countryId: string, dishIndex: number, n: number) =>
      setStars((prev) => {
        const k = `${countryId}:${dishIndex}`;
        return n > (prev[k] ?? 0) ? { ...prev, [k]: n } : prev;
      }),
    [setStars]
  );
  const get = useCallback((countryId: string, dishIndex: number) => stars[`${countryId}:${dishIndex}`] ?? 0, [stars]);
  const total = Object.values(stars).reduce((a, b) => a + b, 0);
  return { stars, record, get, total };
};

export const useDaily = () => {
  const [records, setRecords, loaded] = usePersistent<Record<string, DailyRecord>>(STORAGE_KEYS.DAILY, {});
  const n = dailyNumber();
  /** The first attempt each day is the one that counts (like Wordle); later tries are practice. */
  const record = useCallback(
    (day: number, r: Omit<DailyRecord, 'attempts'>) =>
      setRecords((prev) => {
        const old = prev[day];
        return { ...prev, [day]: old ? { ...old, attempts: old.attempts + 1 } : { ...r, attempts: 1 } };
      }),
    [setRecords]
  );
  return { records, record, todayRecord: records[n] as DailyRecord | undefined, streak: streakFrom(records, n), loaded, n };
};

export const useRushBest = () => {
  const [best, setBest] = usePersistent<{ score: number; orders: number }>(STORAGE_KEYS.RUSH_BEST, { score: 0, orders: 0 });
  const record = useCallback(
    (score: number, orders: number) =>
      setBest((prev) => (score > prev.score ? { score, orders: Math.max(orders, prev.orders) } : { ...prev, orders: Math.max(orders, prev.orders) })),
    [setBest]
  );
  return { best, record };
};
