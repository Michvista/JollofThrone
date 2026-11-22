/**
 * "Market Day" design system.
 * Warm cream paper, chunky ink outlines and hard drop-shadows give every
 * surface a tactile, sticker-like 2.5D feel (instead of flat dark UI).
 */
export const C = {
  cream: '#FFF3DC',
  creamDeep: '#FBE1B4',
  paper: '#FFFBF3',
  ink: '#2A1A10',
  inkSoft: '#5E4636',
  muted: '#9C8069',
  line: '#E9D3AE',

  chili: '#E5432D',
  chiliDark: '#A92816',
  jollof: '#FF7A1A',
  jollofDark: '#C4520A',
  palm: '#FFC23D',
  palmDark: '#C98A00',
  leaf: '#22A06B',
  leafDark: '#127048',
  sky: '#53BDE6',
  skyDeep: '#2E8FBF',
  ocean: '#BFE6F2',
  plum: '#7B3FA0',
  pink: '#FF8FA3',
  white: '#FFFFFF',
};

export const F = {
  display: 'LilitaOne_400Regular',
  black: 'Nunito_900Black',
  heavy: 'Nunito_800ExtraBold',
  bold: 'Nunito_700Bold',
  body: 'Nunito_600SemiBold',
};

export const R = { s: 10, m: 16, l: 22, xl: 28, pill: 999 };
export const OUTLINE = 2.5;

/** Darken a #RRGGBB colour by `amt` (0-1). */
export const shade = (hex: string, amt: number) => {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * (1 - amt))));
  const r = f((n >> 16) & 255), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
};

/** Mix a colour toward white by `amt` (0-1). */
export const tint = (hex: string, amt: number) => {
  const h = hex.replace('#', '');
  const n = parseInt(h, 16);
  const f = (v: number) => Math.round(v + (255 - v) * amt);
  const r = f((n >> 16) & 255), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
};

/** Pick ink or white text for a background. */
export const onColor = (hex: string) => {
  const n = parseInt(hex.replace('#', ''), 16);
  const l = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return l > 0.62 ? C.ink : C.white;
};

/** Max width of the playable column (web on tablets/desktops shows a phone-sized game). */
export const MAX_APP_WIDTH = 480;
