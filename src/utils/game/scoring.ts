import { GAME_CONFIG } from '../../constants/gameConfig';

export const scoring = {
  calculateScoreChange(isCorrect: boolean, combo: number): number {
    if (!isCorrect) {
      return GAME_CONFIG.POINTS_PER_WRONG;
    }
    const comboMultiplier = combo >= GAME_CONFIG.COMBO_THRESHOLD ? Math.floor(combo / 2) : 1;
    return GAME_CONFIG.POINTS_PER_CORRECT * comboMultiplier;
  },

  calculateFillChange(isCorrect: boolean, combo: number): number {
    if (!isCorrect) {
      return GAME_CONFIG.FILL_PER_WRONG;
    }
    const bonus = combo >= GAME_CONFIG.COMBO_THRESHOLD ? GAME_CONFIG.COMBO_BONUS_FILL : 0;
    return GAME_CONFIG.FILL_PER_CORRECT + bonus;
  },
};
