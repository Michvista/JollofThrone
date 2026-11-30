import { useState, useEffect, useCallback, useRef } from 'react';
import { Dish } from '../../types/Country';
import { FallingIngredientState } from '../../types/GameState';
import { ingredientWeighting } from '../../utils/game/ingredientWeighting';
import { GAME_CONFIG } from '../../constants/gameConfig';
import { Rng } from '../../utils/game/rng';

interface UseIngredientSpawnerProps {
  dish: Dish;
  wrongRatio: number;
  spawnInterval: number;
  isPlaying: boolean;
  rng?: Rng;
}

export const useIngredientSpawner = ({
  dish,
  wrongRatio,
  spawnInterval,
  isPlaying,
  rng = Math.random,
}: UseIngredientSpawnerProps) => {
  const [activeIngredients, setActiveIngredients] = useState<FallingIngredientState[]>([]);
  const idCounter = useRef(0);

  const spawnIngredient = useCallback(() => {
    idCounter.current += 1;
    // ~4% chance of a Golden Pepper power-up (never two in a row)
    const golden = idCounter.current > 4 && rng() < 0.04;
    const picked = golden
      ? { ingredientId: 'golden-pepper', isCorrect: true }
      : ingredientWeighting.pickIngredient(dish, wrongRatio, rng);

    const newIngredient: FallingIngredientState = {
      id: `ing-${idCounter.current}-${Date.now()}`,
      ingredientId: picked.ingredientId,
      x: 0.06 + rng() * 0.76, // 0.06 to 0.82
      spawnTime: Date.now(),
      isCorrect: picked.isCorrect,
      isGolden: golden,
    };

    setActiveIngredients((prev) => {
      // Limit to MAX_INGREDIENTS_ON_SCREEN by discarding oldest
      const trimmed =
        prev.length >= GAME_CONFIG.MAX_INGREDIENTS_ON_SCREEN
          ? prev.slice(prev.length - GAME_CONFIG.MAX_INGREDIENTS_ON_SCREEN + 1)
          : prev;
      return [...trimmed, newIngredient];
    });
  }, [dish, wrongRatio, rng]);

  useEffect(() => {
    if (!isPlaying) return;

    // Initial spawn immediate
    spawnIngredient();

    const interval = setInterval(() => {
      spawnIngredient();
    }, spawnInterval);

    return () => clearInterval(interval);
  }, [isPlaying, spawnInterval, spawnIngredient]);

  const removeIngredient = useCallback((id: string) => {
    setActiveIngredients((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearAllIngredients = useCallback(() => {
    setActiveIngredients([]);
  }, []);

  return {
    activeIngredients,
    removeIngredient,
    clearAllIngredients,
  };
};
