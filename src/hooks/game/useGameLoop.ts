import { useState, useEffect, useRef, useCallback } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { Country, Dish } from '../../types/Country';
import { GAME_CONFIG } from '../../constants/gameConfig';
import { useDifficultyScaler } from './useDifficultyScaler';
import { useComboTracker } from './useComboTracker';
import { useOpponentBot } from './useOpponentBot';
import { useIngredientSpawner } from './useIngredientSpawner';
import { useTapHandler } from './useTapHandler';
import { useSoundEffects } from '../audio/useSoundEffects';
import { useHaptics } from '../audio/useHaptics';

interface UseGameLoopProps {
  country: Country;
  dishIndex?: number;
  onGameEnd?: (won: boolean, score: number) => void;
}

export const useGameLoop = ({
  country,
  dishIndex = 0,
  onGameEnd,
}: UseGameLoopProps) => {
  const activeDish: Dish = country.dishes[dishIndex] || country.dishes[0];

  const [score, setScore] = useState<number>(0);
  const [playerFill, setPlayerFill] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(GAME_CONFIG.ROUND_DURATION);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost' | 'timeout' | 'paused'>('playing');
  const [wrongEffectTrigger, setWrongEffectTrigger] = useState<number>(0);
  const [isHitWrong, setIsHitWrong] = useState<boolean>(false);

  const timeElapsedSeconds = GAME_CONFIG.ROUND_DURATION - timeLeft;
  const isPlaying = status === 'playing';

  // Sounds & Haptics
  const soundEffects = useSoundEffects();
  const haptics = useHaptics();

  // Difficulty parameters based on elapsed time and country difficulty
  const difficultyParams = useDifficultyScaler(timeElapsedSeconds, country.difficulty);

  // Combo tracking
  const { combo, maxCombo, incrementCombo, resetCombo } = useComboTracker();

  // Opponent CPU Chef
  const { opponentFill, resetOpponent } = useOpponentBot({
    fillPerSecond: difficultyParams.opponentFillPerSecond,
    isPlaying,
    onOpponentFilled: () => {
      endGame(false);
    },
  });

  // Ingredient spawner
  const {
    activeIngredients,
    removeIngredient,
    clearAllIngredients,
  } = useIngredientSpawner({
    dish: activeDish,
    wrongRatio: difficultyParams.wrongIngredientRatio,
    spawnInterval: difficultyParams.spawnInterval,
    isPlaying,
  });

  const onGameEndRef = useRef(onGameEnd);
  onGameEndRef.current = onGameEnd;

  const endGame = useCallback(
    (won: boolean) => {
      if (status !== 'playing') return;

      const finalStatus = won ? 'won' : 'lost';
      setStatus(finalStatus);
      clearAllIngredients();

      if (won) {
        soundEffects.playWin();
        haptics.triggerWin();
      } else {
        soundEffects.playLose();
        haptics.triggerError();
      }

      if (onGameEndRef.current) {
        onGameEndRef.current(won, score);
      }
    },
    [status, clearAllIngredients, score, soundEffects, haptics]
  );

  // Tap handler
  const { handleIngredientTap } = useTapHandler({
    combo,
    onCorrectTap: (scoreGain, fillGain) => {
      setScore((prev) => Math.max(0, prev + scoreGain));
      setPlayerFill((prev) => {
        const next = Math.min(100, prev + fillGain);
        if (next >= 100) {
          endGame(true);
        }
        return next;
      });
    },
    onWrongTap: (scorePenalty, fillPenalty) => {
      setScore((prev) => Math.max(0, prev + scorePenalty));
      setPlayerFill((prev) => Math.max(0, prev + fillPenalty));
      setWrongEffectTrigger((prev) => prev + 1);
      setIsHitWrong(true);
      setTimeout(() => setIsHitWrong(false), 300);
    },
    onComboIncrement: incrementCombo,
    onComboReset: resetCombo,
    playCorrectSound: soundEffects.playCorrect,
    playWrongSound: soundEffects.playWrong,
    playComboSound: soundEffects.playCombo,
    triggerHapticSuccess: haptics.triggerSuccess,
    triggerHapticError: haptics.triggerError,
    triggerHapticCombo: haptics.triggerCombo,
  });

  // AppState background pause listener
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState.match(/inactive|background/) && status === 'playing') {
        setStatus('paused');
      } else if (nextAppState === 'active' && status === 'paused') {
        setStatus('playing');
      }
    });

    return () => {
      subscription.remove();
    };
  }, [status]);

  // Main 100ms game loop tick for countdown
  useEffect(() => {
    if (!isPlaying) return;

    let tickAccumulator = 0;
    const interval = setInterval(() => {
      tickAccumulator += GAME_CONFIG.TICK_INTERVAL_MS;

      // Every 1 second (1000ms) decrement countdown timer
      if (tickAccumulator >= 1000) {
        tickAccumulator = 0;
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            // Timeout condition: higher pot fill wins
            const playerWon = playerFill >= opponentFill;
            endGame(playerWon);
            return 0;
          }
          return prev - 1;
        });
      }
    }, GAME_CONFIG.TICK_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [isPlaying, playerFill, opponentFill, endGame]);

  const restartGame = useCallback(() => {
    setScore(0);
    setPlayerFill(0);
    resetOpponent();
    resetCombo();
    clearAllIngredients();
    setTimeLeft(GAME_CONFIG.ROUND_DURATION);
    setStatus('playing');
  }, [resetOpponent, resetCombo, clearAllIngredients]);

  return {
    score,
    combo,
    maxCombo,
    playerFill,
    opponentFill,
    timeLeft,
    status,
    activeDish,
    activeIngredients,
    difficultyParams,
    wrongEffectTrigger,
    isHitWrong,
    handleIngredientTap,
    removeIngredient,
    restartGame,
  };
};
