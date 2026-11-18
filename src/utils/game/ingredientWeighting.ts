import { Dish } from '../../types/Country';

export interface WeightedPickResult {
  ingredientId: string;
  isCorrect: boolean;
}

export const ingredientWeighting = {
  pickIngredient(dish: Dish, wrongRatio: number): WeightedPickResult {
    const pickWrong = Math.random() < wrongRatio;

    if (pickWrong && dish.wrongIngredients.length > 0) {
      const randomIndex = Math.floor(Math.random() * dish.wrongIngredients.length);
      return {
        ingredientId: dish.wrongIngredients[randomIndex],
        isCorrect: false,
      };
    }

    const randomIndex = Math.floor(Math.random() * dish.correctIngredients.length);
    return {
      ingredientId: dish.correctIngredients[randomIndex],
      isCorrect: true,
    };
  },
};
