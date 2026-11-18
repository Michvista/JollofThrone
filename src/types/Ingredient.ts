export interface Ingredient {
  id: string;
  emoji: string;
  label: string;             // Display name shown below emoji
  nativeName?: string;       // Name in local language if known
}
