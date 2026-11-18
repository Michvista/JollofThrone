import { GAME_CONFIG } from '../../constants/gameConfig';

export interface DifficultyParams {
  level: number;
  spawnInterval: number;
  fallDuration: number;
  wrongIngredientRatio: number;
  opponentFillPerSecond: number;
}

export const difficultyFormula = {
  calculate(timeElapsedSeconds: number, countryDifficulty: number): DifficultyParams {
    const level = Math.min(8, Math.floor(timeElapsedSeconds / GAME_CONFIG.DIFFICULTY_STEP_INTERVAL));
    const spawnInterval = Math.max(600, GAME_CONFIG.INITIAL_SPAWN_INTERVAL - level * 80);
    const fallDuration = Math.max(1200, GAME_CONFIG.INITIAL_FALL_DURATION - level * 220);
    const wrongIngredientRatio = Math.min(0.55, 0.30 + level * 0.03);
    const opponentFillPerSecond = countryDifficulty * 1.2 + level * 0.15;

    return {
      level,
      spawnInterval,
      fallDuration,
      wrongIngredientRatio,
      opponentFillPerSecond,
    };
  },
};
