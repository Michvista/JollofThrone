import { Dish } from '../../types/Country';
import { Rng } from './rng';

export interface WeightedPickResult {
  ingredientId: string;
  isCorrect: boolean;
}

export const ingredientWeighting = {
  pickIngredient(dish: Dish, wrongRatio: number, rng: Rng = Math.random): WeightedPickResult {
    const pickWrong = rng() < wrongRatio;

    if (pickWrong && dish.wrongIngredients.length > 0) {
      const randomIndex = Math.floor(rng() * dish.wrongIngredients.length);
      return {
        ingredientId: dish.wrongIngredients[randomIndex],
        isCorrect: false,
      };
    }

    const randomIndex = Math.floor(rng() * dish.correctIngredients.length);
    return {
      ingredientId: dish.correctIngredients[randomIndex],
      isCorrect: true,
    };
  },
};
