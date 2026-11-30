/** 1 star for winning, +1 for a 5+ combo, +1 for discovering 6+ ingredients (facts). */
export const starsFor = (won: boolean, maxCombo: number, facts: number) =>
  won ? 1 + (maxCombo >= 5 ? 1 : 0) + (facts >= 6 ? 1 : 0) : 0;
