import { ALL_COUNTRIES } from './countries';

/** Totals derived from the data, so adding a dish updates every counter in the game. */
export const TOTAL_KITCHENS = ALL_COUNTRIES.length;
export const TOTAL_DISHES = ALL_COUNTRIES.reduce((n, c) => n + c.dishes.length, 0);
export const TOTAL_STARS = TOTAL_DISHES * 3;
