import { useCallback } from 'react';
import { usePersistent } from './usePersistent';
import { STORAGE_KEYS } from '../../utils/storage/storageKeys';

export type MatchKind = 'live' | 'pass' | 'link';
export interface FriendMatch {
  at: string; // ISO date
  kind: MatchKind;
  friendKey: string;
  friend: string;
  me: string;
  myScore: number;
  theirScore: number;
  result: 'win' | 'lose' | 'draw';
  dish: string;
}
export interface FriendRecord {
  name: string;
  wins: number;
  losses: number;
  draws: number;
  last: string;
}

/** Head-to-head history with friends (live, pass & play, challenge links), kept on this phone. */
export const useFriends = () => {
  const [history, setHistory] = usePersistent<FriendMatch[]>(STORAGE_KEYS.FRIEND_MATCHES, []);

  const record = useCallback(
    (m: Omit<FriendMatch, 'at'>) => setHistory((prev) => [{ ...m, at: new Date().toISOString() }, ...prev].slice(0, 200)),
    [setHistory]
  );

  const friends: FriendRecord[] = Object.values(
    history.reduce<Record<string, FriendRecord>>((acc, m) => {
      const r = (acc[m.friendKey] ??= { name: m.friend, wins: 0, losses: 0, draws: 0, last: m.at });
      if (m.at > r.last) r.last = m.at;
      if (m.result === 'win') r.wins++;
      else if (m.result === 'lose') r.losses++;
      else r.draws++;
      return acc;
    }, {})
  ).sort((a, b) => b.wins - a.wins || a.losses - b.losses || (b.last > a.last ? 1 : -1));

  const totals = history.reduce(
    (t, m) => ({ ...t, [m.result]: t[m.result] + 1 }),
    { win: 0, lose: 0, draw: 0 } as Record<'win' | 'lose' | 'draw', number>
  );

  return { history, friends, totals, record };
};

export const friendKeyFor = (name: string) => 'name:' + name.trim().toLowerCase();
