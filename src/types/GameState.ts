export interface FallingIngredientState {
  id: string;
  ingredientId: string;
  x: number;                 // 0-1 normalized screen position
  spawnTime: number;
  isCorrect: boolean;
  isGolden?: boolean;        // Golden pepper power-up
}

export interface GameState {
  countryId: string;
  dishName: string;
  score: number;
  combo: number;
  playerFill: number;        // 0-100
  opponentFill: number;      // 0-100
  timeLeft: number;          // seconds
  lives: number;
  status: 'playing' | 'won' | 'lost' | 'timeout';
  activeIngredients: FallingIngredientState[];
}
