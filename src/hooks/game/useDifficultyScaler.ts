import { useMemo } from 'react';
import { difficultyFormula, DifficultyParams } from '../../utils/game/difficultyFormula';

export const useDifficultyScaler = (
  timeElapsedSeconds: number,
  countryDifficulty: number
): DifficultyParams => {
  return useMemo(() => {
    return difficultyFormula.calculate(timeElapsedSeconds, countryDifficulty);
  }, [timeElapsedSeconds, countryDifficulty]);
};
