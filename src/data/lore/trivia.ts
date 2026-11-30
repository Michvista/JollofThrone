import { Country, Dish } from '../../types/Country';
import { ALL_COUNTRIES } from '../countries';
import { MASTER_INGREDIENTS } from '../ingredients/master-ingredients';

export interface TriviaQuestion {
  prompt: string;
  options: { label: string; ingredientId?: string; flagId?: string; dish?: Dish; color?: string }[];
  answer: number;
  explain: string;
}

import { Rng, shuffle } from '../../utils/game/rng';

let R: Rng = Math.random;
const pick = <T,>(arr: T[], n: number) => shuffle(R, arr).slice(0, n);
const ing = (id: string) => MASTER_INGREDIENTS[id] ?? { id, emoji: '', label: id };

/**
 * Builds a quick 3-option "Kitchen Quiz" question from the game's own recipe
 * data, so answers are always consistent with what the player is cooking.
 */
export const makeTrivia = (country: Country, dish: Dish, rng: Rng = Math.random): TriviaQuestion => {
  R = rng;
  const kinds = ['impostor', 'origin', 'native'] as const;
  const kind = kinds[Math.floor(rng() * kinds.length)];

  if (kind === 'origin') {
    const others = ALL_COUNTRIES.filter((c) => c.id !== country.id);
    const target = pick(others, 1)[0];
    const tDish = pick(target.dishes, 1)[0];
    const decoys = pick(others.filter((c) => c.id !== target.id), 2);
    const opts = pick([target, ...decoys], 3);
    return {
      prompt: `Which country is famous for ${tDish.name}?`,
      options: opts.map((c) => ({ label: c.name, flagId: c.id })),
      answer: opts.findIndex((c) => c.id === target.id),
      explain: `${target.name}! ${tDish.cultureCard.didYouKnow}`,
    };
  }

  if (kind === 'native') {
    const pool = ALL_COUNTRIES.flatMap((c) => c.dishes.map((d) => ({ c, d }))).filter(
      (x) => x.d.nativeName && x.d.nativeName !== x.d.name
    );
    const target = pick(pool, 1)[0];
    if (target) {
      const decoys = pick(pool.filter((x) => x.d.name !== target.d.name), 2);
      const opts = pick([target, ...decoys], 3);
      return {
        prompt: `In ${target.c.name}, “${target.d.nativeName}” is the local name for…`,
        options: opts.map((x) => ({ label: x.d.name, dish: x.d, color: x.c.palette.potFill })),
        answer: opts.findIndex((x) => x.d.name === target.d.name),
        explain: `${target.d.cultureCard.body.split('. ')[0]}.`,
      };
    }
  }

  // impostor: which ingredient does NOT belong in the dish being cooked?
  const right = pick(dish.correctIngredients, 2);
  const wrong = pick(dish.wrongIngredients, 1)[0];
  const opts = pick([...right, wrong], 3);
  const w = ing(wrong);
  return {
    prompt: `Quick! Which one does NOT belong in ${dish.name}?`,
    options: opts.map((id) => ({ label: ing(id).label, ingredientId: id })),
    answer: opts.indexOf(wrong),
    explain: `${w.label} is an impostor. Real ${dish.name} uses ${right.map((r) => ing(r).label.toLowerCase()).join(' & ')}.`,
  };
};
