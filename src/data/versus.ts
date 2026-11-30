import { ALL_COUNTRIES, COUNTRIES_MAP } from './countries';
import { gameUrl } from '../utils/share';

/**
 * Play a friend, no server needed: both players get the same seeded round
 * (same dish, same ingredients in the same order, same quiz).
 * A challenge travels inside the link itself, so it also works offline.
 */
export interface Duel {
  cid: string;
  d: number;
  seed: number;
}

export interface Challenge extends Duel {
  name: string;
  score: number;
}

export const randomDuel = (): Duel => {
  const all = ALL_COUNTRIES.flatMap((c) => c.dishes.map((_, i) => ({ cid: c.id, d: i })));
  const pick = all[Math.floor(Math.random() * all.length)];
  return { ...pick, seed: Math.floor(Math.random() * 2 ** 31) };
};

export const duelDish = (x: Duel) => {
  const country = COUNTRIES_MAP[x.cid] ?? ALL_COUNTRIES[0];
  const dishIndex = Math.min(x.d, country.dishes.length - 1);
  return { country, dishIndex, dish: country.dishes[dishIndex] };
};

/** Pot filled before the bell: 15 bonus points per second left. */
export const versusScore = (score: number, fill: number, timeLeft: number) => score + (fill >= 100 ? timeLeft * 15 : 0);

const b64 = (s: string) =>
  typeof btoa === 'function' ? btoa(unescape(encodeURIComponent(s))) : Buffer.from(s, 'utf8').toString('base64');
const unb64 = (s: string) =>
  typeof atob === 'function' ? decodeURIComponent(escape(atob(s))) : Buffer.from(s, 'base64').toString('utf8');

export const encodeChallenge = (c: Challenge) =>
  b64(JSON.stringify([c.cid, c.d, c.seed, c.name.slice(0, 20), Math.round(c.score)]))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

export const decodeChallenge = (code?: string): Challenge | null => {
  if (!code) return null;
  try {
    const [cid, d, seed, name, score] = JSON.parse(unb64(code.replace(/-/g, '+').replace(/_/g, '/')));
    if (!COUNTRIES_MAP[cid] || typeof seed !== 'number') return null;
    return { cid, d: Number(d) || 0, seed, name: String(name || 'A friend').slice(0, 20), score: Number(score) || 0 };
  } catch {
    return null;
  }
};

export const challengeLink = (c: Challenge) => `${gameUrl()}/game?mode=versus&c=${encodeChallenge(c)}`;

export const challengeMessage = (c: Challenge) => {
  const { dish } = duelDish(c);
  return `${c.name} scored ${c.score.toLocaleString()} pts cooking ${dish.name} in Jollof Throne. Same round, same ingredients. Can you beat me?\n${challengeLink(c)}`;
};
