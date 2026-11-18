import { CultureCard } from './CultureCard';

export interface Dish {
  name: string;
  nativeName?: string;       // Name in local language
  correctIngredients: string[];   // IDs from master-ingredients.ts
  wrongIngredients: string[];     // IDs of things that DO NOT belong
  cultureCard: CultureCard;
}

export interface CountryPalette {
  primary: string;           // Dominant color
  secondary: string;         // Accent color
  surface: string;           // Card/surface color
  text: string;              // Text on primary
  potFill: string;           // Color of cooking pot fill progress
}

export interface Country {
  id: string;
  name: string;
  flag: string;
  capital: string;
  region: string;            // e.g. "West Africa Coast"
  palette: CountryPalette;
  dishes: Dish[];            // 2-3 dishes per country
  activeDishIndex: number;   // Which dish to use for gameplay (default: 0)
  difficulty: 1 | 2 | 3 | 4 | 5;
  unlocked: boolean;         // Default: only Nigeria unlocked
}
