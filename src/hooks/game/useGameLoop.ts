import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { Country, Dish } from '../../types/Country';
import { GAME_CONFIG } from '../../constants/gameConfig';
import { useDifficultyScaler } from './useDifficultyScaler';
import { useComboTracker } from './useComboTracker';
import { useOpponentBot } from './useOpponentBot';
import { useIngredientSpawner } from './useIngredientSpawner';
import { useSoundEffects } from '../audio/useSoundEffects';
import { useHaptics } from '../audio/useHaptics';
import { scoring } from '../../utils/game/scoring';
import { makeTrivia, TriviaQuestion } from '../../data/lore/trivia';

export type GameStatus = 'intro' | 'playing' | 'quiz' | 'won' | 'lost' | 'paused';

export const SIGNATURE_COUNT = 6;
const RUSH_MS = 6000;

interface UseGameLoopProps {
  country: Country;
  dishIndex?: number;
  onGameEnd?: (won: boolean, score: number) => void;
}

export interface FactPop {
  key: number;
  ingredientId: string;
}

export const useGameLoop = ({ country, dishIndex = 0, onGameEnd }: UseGameLoopProps) => {
  const activeDish: Dish = country.dishes[dishIndex] || country.dishes[0];
  const signature = useMemo(
    () => Array.from(new Set(activeDish.correctIngredients)).slice(0, SIGNATURE_COUNT),
    [activeDish]
  );

  const [score, setScore] = useState(0);
  const [playerFill, setPlayerFill] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number>(GAME_CONFIG.ROUND_DURATION);
  const [status, setStatus] = useState<GameStatus>('intro');
  const [wrongEffectTrigger, setWrongEffectTrigger] = useState(0);
  const [isHitWrong, setIsHitWrong] = useState(false);
  const [collected, setCollected] = useState<string[]>([]);
  const [factPop, setFactPop] = useState<FactPop | null>(null);
  const [trivia, setTrivia] = useState<TriviaQuestion | null>(null);
  const [triviaDone, setTriviaDone] = useState(false);
  const [signatureDone, setSignatureDone] = useState(false);
  const [rushUntil, setRushUntil] = useState(0);
  const [bonusBanner, setBonusBanner] = useState<{ key: number; text: string; color: string } | null>(null);
  const [now, setNow] = useState(Date.now());

  const statusRef = useRef(status);
  statusRef.current = status;
  const scoreRef = useRef(score);
  scoreRef.current = score;
  const fillRef = useRef(playerFill);
  fillRef.current = playerFill;
  const seenRef = useRef<Set<string>>(new Set());
  const onGameEndRef = useRef(onGameEnd);
  onGameEndRef.current = onGameEnd;

  const isPlaying = status === 'playing';
  const timeElapsedSeconds = GAME_CONFIG.ROUND_DURATION - timeLeft;
  const rushActive = rushUntil > now;

  const soundEffects = useSoundEffects();
  const haptics = useHaptics();
  const difficultyParams = useDifficultyScaler(timeElapsedSeconds, country.difficulty);
  const { combo, maxCombo, incrementCombo, resetCombo } = useComboTracker();

  const { activeIngredients, removeIngredient, clearAllIngredients } = useIngredientSpawner({
    dish: activeDish,
    wrongRatio: difficultyParams.wrongIngredientRatio,
    spawnInterval: difficultyParams.spawnInterval,
    isPlaying,
  });

  const endGame = useCallback(
    (won: boolean) => {
      if (statusRef.current !== 'playing' && statusRef.current !== 'quiz') return;
      statusRef.current = won ? 'won' : 'lost';
      setStatus(won ? 'won' : 'lost');
      clearAllIngredients();
      if (won) {
        soundEffects.playWin();
        haptics.triggerWin();
      } else {
        soundEffects.playLose();
        haptics.triggerError();
      }
      onGameEndRef.current?.(won, scoreRef.current);
    },
    [clearAllIngredients, soundEffects, haptics]
  );

  const endGameRef = useRef(endGame);
  endGameRef.current = endGame;

  const { opponentFill, resetOpponent, bumpOpponent } = useOpponentBot({
    fillPerSecond: difficultyParams.opponentFillPerSecond,
    isPlaying,
    onOpponentFilled: () => endGameRef.current(false),
  });
  const oppRef = useRef(opponentFill);
  oppRef.current = opponentFill;

  const addFill = useCallback(
    (delta: number) => {
      setPlayerFill((prev) => {
        const next = Math.max(0, Math.min(100, prev + delta));
        if (next >= 100) setTimeout(() => endGameRef.current(true), 0);
        return next;
      });
    },
    []
  );

  const banner = (text: string, color: string) => setBonusBanner({ key: Date.now(), text, color });

  const handleIngredientTap = useCallback(
    (ingredientId: string, isCorrect: boolean, isGolden?: boolean) => {
      if (statusRef.current !== 'playing') return;
      if (isGolden) {
        setRushUntil(Date.now() + RUSH_MS);
        setScore((s) => s + 50);
        addFill(4);
        banner('🌶️ SPICE RUSH! x2', '#FFC23D');
        soundEffects.playCombo();
        haptics.triggerCombo();
        return;
      }
      if (isCorrect) {
        const nextCombo = combo + 1;
        const mult = Date.now() < rushUntil ? 2 : 1;
        incrementCombo();
        setScore((s) => s + scoring.calculateScoreChange(true, nextCombo) * mult);
        addFill(scoring.calculateFillChange(true, nextCombo) * mult);
        if (nextCombo >= 3) {
          soundEffects.playCombo();
          haptics.triggerCombo();
        } else {
          soundEffects.playCorrect();
          haptics.triggerSuccess();
        }
        // first time this round: unlock its fact + tick recipe card
        if (!seenRef.current.has(ingredientId)) {
          seenRef.current.add(ingredientId);
          setFactPop({ key: Date.now(), ingredientId });
          setCollected((prev) => {
            const next = [...prev, ingredientId];
            if (!signatureDone && signature.every((id) => next.includes(id))) {
              setSignatureDone(true);
              setScore((s) => s + 100);
              addFill(12);
              banner('📜 SIGNATURE RECIPE! +12%', '#22A06B');
            }
            return next;
          });
        }
      } else {
        resetCombo();
        setScore((s) => Math.max(0, s + scoring.calculateScoreChange(false, 0)));
        addFill(scoring.calculateFillChange(false, 0));
        setWrongEffectTrigger((p) => p + 1);
        setIsHitWrong(true);
        setTimeout(() => setIsHitWrong(false), 300);
        soundEffects.playWrong();
        haptics.triggerError();
      }
    },
    [combo, rushUntil, incrementCombo, resetCombo, addFill, soundEffects, haptics, signature, signatureDone]
  );

  // countdown timer — 1s ticks, independent of fill updates
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setNow(Date.now());
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setTimeout(() => endGameRef.current(fillRef.current >= oppRef.current), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying]);

  // halfway "Kitchen Quiz" break
  useEffect(() => {
    if (status === 'playing' && !triviaDone && (timeLeft <= 32 || playerFill >= 45)) {
      setTriviaDone(true);
      clearAllIngredients();
      setTrivia(makeTrivia(country, activeDish));
      setStatus('quiz');
    }
  }, [status, triviaDone, timeLeft, playerFill, clearAllIngredients, country, activeDish]);

  const answerTrivia = useCallback(
    (index: number) => {
      if (!trivia) return false;
      const right = index === trivia.answer;
      if (right) {
        setScore((s) => s + 75);
        addFill(12);
        soundEffects.playCombo();
        haptics.triggerCombo();
      } else {
        bumpOpponent(8);
        soundEffects.playWrong();
        haptics.triggerError();
      }
      return right;
    },
    [trivia, addFill, bumpOpponent, soundEffects, haptics]
  );

  const resumeFromTrivia = useCallback(() => {
    setTrivia(null);
    if (statusRef.current === 'quiz') setStatus('playing');
  }, []);

  // pause on background
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s: AppStateStatus) => {
      if (s.match(/inactive|background/) && statusRef.current === 'playing') setStatus('paused');
      else if (s === 'active' && statusRef.current === 'paused') setStatus('playing');
    });
    return () => sub.remove();
  }, []);

  const startGame = useCallback(() => setStatus('playing'), []);

  const restartGame = useCallback(() => {
    setScore(0);
    setPlayerFill(0);
    resetOpponent();
    resetCombo();
    clearAllIngredients();
    seenRef.current = new Set();
    setCollected([]);
    setFactPop(null);
    setTrivia(null);
    setTriviaDone(false);
    setSignatureDone(false);
    setRushUntil(0);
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
    collected,
    signature,
    factPop,
    trivia,
    rushActive,
    bonusBanner,
    handleIngredientTap,
    removeIngredient,
    restartGame,
    startGame,
    answerTrivia,
    resumeFromTrivia,
  };
};
