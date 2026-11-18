import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CultureCard } from '../../types/CultureCard';
import { STORAGE_KEYS } from '../../utils/storage/storageKeys';

export interface CollectedRecipe {
  countryId: string;
  countryName: string;
  countryFlag: string;
  dishName: string;
  card: CultureCard;
  dateUnlocked: string;
}

export const useCookbook = () => {
  const [recipes, setRecipes] = useState<CollectedRecipe[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadCookbook = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEYS.COOKBOOK);
        if (stored) {
          const parsed = JSON.parse(stored);
          setRecipes(parsed);
        }
      } catch {
        // Fallback to empty
      } finally {
        setIsLoading(false);
      }
    };

    loadCookbook();
  }, []);

  const addRecipe = useCallback(async (recipe: CollectedRecipe) => {
    setRecipes((prev) => {
      const exists = prev.some(
        (r) => r.countryId === recipe.countryId && r.dishName === recipe.dishName
      );
      if (exists) return prev;

      const updated = [recipe, ...prev];
      AsyncStorage.setItem(STORAGE_KEYS.COOKBOOK, JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const isRecipeCollected = useCallback(
    (countryId: string, dishName: string): boolean => {
      return recipes.some((r) => r.countryId === countryId && r.dishName === dishName);
    },
    [recipes]
  );

  return {
    recipes,
    isLoading,
    addRecipe,
    isRecipeCollected,
  };
};
