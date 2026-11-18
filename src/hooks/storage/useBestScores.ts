import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Score } from '../../types/Score';
import { STORAGE_KEYS } from '../../utils/storage/storageKeys';

export const useBestScores = () => {
  const [scores, setScores] = useState<Score[]>([]);
  const [bestScoresByCountry, setBestScoresByCountry] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadScores = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEYS.BEST_SCORES);
        if (stored) {
          const parsed: Score[] = JSON.parse(stored);
          setScores(parsed);

          const bestMap: Record<string, number> = {};
          parsed.forEach((s) => {
            if (!bestMap[s.countryId] || s.value > bestMap[s.countryId]) {
              bestMap[s.countryId] = s.value;
            }
          });
          setBestScoresByCountry(bestMap);
        }
      } catch {
        // Fallback to empty
      } finally {
        setIsLoading(false);
      }
    };

    loadScores();
  }, []);

  const recordScore = useCallback(async (newScore: Score) => {
    setScores((prev) => {
      const updated = [newScore, ...prev].slice(0, 50); // Keep top 50 recents
      AsyncStorage.setItem(STORAGE_KEYS.BEST_SCORES, JSON.stringify(updated)).catch(() => {});
      return updated;
    });

    setBestScoresByCountry((prev) => {
      const currentBest = prev[newScore.countryId] || 0;
      if (newScore.value > currentBest) {
        return { ...prev, [newScore.countryId]: newScore.value };
      }
      return prev;
    });
  }, []);

  const getBestScore = useCallback(
    (countryId: string): number => {
      return bestScoresByCountry[countryId] || 0;
    },
    [bestScoresByCountry]
  );

  return {
    scores,
    bestScoresByCountry,
    isLoading,
    recordScore,
    getBestScore,
  };
};
