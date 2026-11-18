import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../../utils/storage/storageKeys';

export const useUnlockedCountries = () => {
  const [unlockedIds, setUnlockedIds] = useState<string[]>(['nigeria']);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadUnlocked = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEYS.UNLOCKED_COUNTRIES);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setUnlockedIds(parsed);
          }
        }
      } catch {
        // Fallback to default
      } finally {
        setIsLoading(false);
      }
    };

    loadUnlocked();
  }, []);

  const unlockCountry = useCallback(async (countryId: string) => {
    setUnlockedIds((prev) => {
      if (prev.includes(countryId)) return prev;
      const updated = [...prev, countryId];
      AsyncStorage.setItem(STORAGE_KEYS.UNLOCKED_COUNTRIES, JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const isUnlocked = useCallback(
    (countryId: string): boolean => {
      return countryId === 'nigeria' || unlockedIds.includes(countryId);
    },
    [unlockedIds]
  );

  return {
    unlockedIds,
    isLoading,
    unlockCountry,
    isUnlocked,
  };
};
