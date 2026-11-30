import { useState, useEffect, useRef, MutableRefObject } from 'react';
import { GAME_CONFIG } from '../../constants/gameConfig';
import { Rng } from '../../utils/game/rng';

interface UseOpponentBotProps {
  fillPerSecond: number;
  isPlaying: boolean;
  playerFillRef: MutableRefObject<number>;
  timeLeftRef: MutableRefObject<number>;
  onOpponentFilled?: () => void;
  onRush?: () => void;
  rng?: Rng;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/**
 * Rival chef AI.
 * - Chases: speeds up when you're ahead, eases off when it's far ahead (keeps games tight).
 * - Rushes: every 7–12s it goes into a 3s "stirring frenzy" at ~2x speed.
 * - Closer: in the last 15s it pushes harder if it's behind.
 * - Punishes: the game bumps it when you tap impostors or let real ingredients drop.
 */
export const useOpponentBot = ({
  fillPerSecond,
  isPlaying,
  playerFillRef,
  timeLeftRef,
  onOpponentFilled,
  onRush,
  rng = Math.random,
}: UseOpponentBotProps) => {
  const rngRef = useRef(rng);
  rngRef.current = rng;
  const [opponentFill, setOpponentFill] = useState<number>(0);
  const [rushing, setRushing] = useState(false);
  const fillRef = useRef(0);
  const onFilledRef = useRef(onOpponentFilled);
  onFilledRef.current = onOpponentFilled;
  const onRushRef = useRef(onRush);
  onRushRef.current = onRush;
  const rushUntil = useRef(0);
  const nextRush = useRef(0);
  const rateRef = useRef(fillPerSecond);
  rateRef.current = fillPerSecond;

  useEffect(() => {
    if (!isPlaying) return;
    if (!nextRush.current) nextRush.current = Date.now() + 6000 + rngRef.current() * 4000;

    const interval = setInterval(() => {
      const now = Date.now();
      const prev = fillRef.current;
      if (prev >= 100) return;

      // schedule frenzies
      if (now >= nextRush.current && now > rushUntil.current) {
        rushUntil.current = now + 2600 + rngRef.current() * 900;
        nextRush.current = rushUntil.current + 7000 + rngRef.current() * 5000;
        setRushing(true);
        onRushRef.current?.();
      }
      const isRushing = now < rushUntil.current;
      if (!isRushing) setRushing(false);

      const gap = playerFillRef.current - prev;
      let mult = 1 + clamp(gap / 50, -0.35, 0.5);
      if (isRushing) mult *= 2.1;
      if (timeLeftRef.current <= 15 && gap > 0) mult *= 1.25;
      mult *= 0.85 + rngRef.current() * 0.3;

      const next = clamp(prev + rateRef.current * (GAME_CONFIG.OPPONENT_TICK_MS / 1000) * mult, 0, 100);
      fillRef.current = next;
      setOpponentFill(next);
      if (next >= 100) onFilledRef.current?.();
    }, GAME_CONFIG.OPPONENT_TICK_MS);

    return () => clearInterval(interval);
  }, [isPlaying, playerFillRef, timeLeftRef]);

  const resetOpponent = () => {
    fillRef.current = 0;
    rushUntil.current = 0;
    nextRush.current = 0;
    setRushing(false);
    setOpponentFill(0);
  };

  const bumpOpponent = (amount: number) => {
    fillRef.current = Math.min(99, fillRef.current + amount);
    setOpponentFill(fillRef.current);
  };

  return { opponentFill, rushing, resetOpponent, bumpOpponent };
};
