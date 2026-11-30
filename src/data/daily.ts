import { ALL_COUNTRIES } from './countries';
import { Country } from '../types/Country';
import { makeRng, shuffle } from '../utils/game/rng';

/**
 * Daily Challenge: one dish per day, the same for every player, worked out
 * from the date alone (no server, works offline). Days roll over at midnight WAT.
 */
const EPOCH = Date.UTC(2026, 10, 30); // Daily #1 = 30 Nov 2026 (WAT)
const DAY = 86400000;
const WAT = 3600000;

const slots = (pred: (i: number) => boolean) =>
  ALL_COUNTRIES.flatMap((c) => c.dishes.map((_, i) => ({ countryId: c.id, dishIndex: i })).filter((x) => pred(x.dishIndex)));

// Launch rotation used the first 32 dishes. Days already published (#1-#3) keep their dish;
// from #4 on, the 16 newer "local favourite" dishes are mixed in. Deterministic for everyone.
const LAUNCH = shuffle(makeRng(2026), slots((i) => i < 2));
const KEEP = 3;
const ROTATION = [...LAUNCH.slice(0, KEEP), ...shuffle(makeRng(2027), [...LAUNCH.slice(KEEP), ...slots((i) => i >= 2)])];

export const dailyNumber = (now = Date.now()) => Math.floor((now + WAT - EPOCH) / DAY) + 1;

export const dailyFor = (n: number) => {
  const slot = ROTATION[(((n - 1) % ROTATION.length) + ROTATION.length) % ROTATION.length];
  const country = ALL_COUNTRIES.find((c) => c.id === slot.countryId) as Country;
  return { number: n, country, dishIndex: slot.dishIndex, dish: country.dishes[slot.dishIndex], seed: n * 7919 + 104729 };
};

export const today = () => dailyFor(dailyNumber());

/** "07:12:45" until the next dish */
export const timeToNext = (now = Date.now()) => {
  const ms = DAY - ((now + WAT - EPOCH) % DAY);
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
};

export interface DailyRecord {
  score: number;
  won: boolean;
  stars: number;
  attempts: number;
}

/** consecutive days played, counting back from today (or yesterday if today isn't played yet) */
export const streakFrom = (records: Record<string, DailyRecord>, n = dailyNumber()) => {
  let d = records[n] ? n : n - 1;
  let streak = 0;
  while (records[d]) {
    streak++;
    d--;
  }
  return streak;
};

const FLAG: Record<string, string> = {
  nigeria: '🇳🇬', ghana: '🇬🇭', senegal: '🇸🇳', 'ivory-coast': '🇨🇮', gambia: '🇬🇲', guinea: '🇬🇳',
  'guinea-bissau': '🇬🇼', liberia: '🇱🇷', mali: '🇲🇱', mauritania: '🇲🇷', niger: '🇳🇪', 'sierra-leone': '🇸🇱',
  togo: '🇹🇬', benin: '🇧🇯', 'burkina-faso': '🇧🇫', 'cape-verde': '🇨🇻',
};

/** Wordle-style text people paste into WhatsApp. */
export const shareCard = (n: number, rec: DailyRecord, streak: number) => {
  const d = dailyFor(n);
  const stars = '⭐'.repeat(rec.stars) + '☆'.repeat(3 - rec.stars);
  return [
    `Jollof Throne Daily #${n} 🍲`,
    `${d.dish.name} ${FLAG[d.country.id] ?? ''}`,
    `${rec.won ? stars : '💨 Pot burnt'} · ${rec.score.toLocaleString()} pts`,
    `🔥 Streak ${streak}`,
  ].join('\n');
};
