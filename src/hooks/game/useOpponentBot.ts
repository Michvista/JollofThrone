import { useState, useEffect, useRef } from 'react';
import { GAME_CONFIG } from '../../constants/gameConfig';

interface UseOpponentBotProps {
  fillPerSecond: number;
  isPlaying: boolean;
  onOpponentFilled?: () => void;
}

export const useOpponentBot = ({
  fillPerSecond,
  isPlaying,
  onOpponentFilled,
}: UseOpponentBotProps) => {
  const [opponentFill, setOpponentFill] = useState<number>(0);
  const onOpponentFilledRef = useRef(onOpponentFilled);
  onOpponentFilledRef.current = onOpponentFilled;

  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setOpponentFill((prev) => {
        if (prev >= 100) return prev;

        const jitter = (Math.random() - 0.5) * 0.6; // random between -0.3 and 0.3
        const increment = fillPerSecond * (GAME_CONFIG.OPPONENT_TICK_MS / 1000) + jitter;
        const nextFill = Math.min(100, Math.max(0, prev + increment));

        if (nextFill >= 100 && onOpponentFilledRef.current) {
          onOpponentFilledRef.current();
        }

        return nextFill;
      });
    }, GAME_CONFIG.OPPONENT_TICK_MS);

    return () => clearInterval(interval);
  }, [isPlaying, fillPerSecond]);

  const resetOpponent = () => {
    setOpponentFill(0);
  };

  const bumpOpponent = (amount: number) => {
    setOpponentFill((prev) => Math.min(99, prev + amount));
  };

  return {
    opponentFill,
    resetOpponent,
    bumpOpponent,
  };
};
