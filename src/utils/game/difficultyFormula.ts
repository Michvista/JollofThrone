export interface DifficultyParams {
  level: number;
  spawnInterval: number;
  fallDuration: number;
  wrongIngredientRatio: number;
  opponentFillPerSecond: number;
}

/**
 * Difficulty ramps every 8s within a round and with each country's heat level (1–5).
 * Tuned so a focused player wins most rounds around the 40–55s mark,
 * while sloppy tapping hands the round to the rival.
 */
export const difficultyFormula = {
  calculate(timeElapsedSeconds: number, countryDifficulty: number): DifficultyParams {
    const level = Math.min(8, Math.floor(timeElapsedSeconds / 8));
    const heat = countryDifficulty - 1;
    return {
      level,
      spawnInterval: Math.max(520, 1000 - level * 60 - heat * 30),
      fallDuration: Math.max(1500, 2700 - level * 150 - heat * 110),
      wrongIngredientRatio: Math.min(0.6, 0.38 + level * 0.025 + heat * 0.02),
      opponentFillPerSecond: 1.2 + heat * 0.14 + level * 0.07,
    };
  },
};
