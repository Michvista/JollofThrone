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
const RUSH_MS = 5000;
const RUSH_MULT = 1.5;

interface UseGameLoopProps {
  country: Country;
  dishIndex?: number;
  rivalName?: string;
  onGameEnd?: (won: boolean, score: number) => void;
}

export interface FactPop {
  key: number;
  ingredientId: string;
}

export const useGameLoop = ({ country, dishIndex = 0, rivalName = 'Rival', onGameEnd }: UseGameLoopProps) => {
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
  const [bonusBanner, setBonusBanner] = useState<{ key: number; text: string; color: string; icon: string } | null>(null);
  const [now, setNow] = useState(Date.now());

  const statusRef = useRef(status);
  statusRef.current = status;
  const scoreRef = useRef(score);
  scoreRef.current = score;
  const fillRef = useRef(playerFill);
  fillRef.current = playerFill;
  const timeRef = useRef(timeLeft);
  timeRef.current = timeLeft;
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

  function banner(text: string, color: string, icon: string) {
    setBonusBanner({ key: Date.now(), text, color, icon });
  }

  const endGameRef = useRef(endGame);
  endGameRef.current = endGame;

  const { opponentFill, rushing: rivalRushing, resetOpponent, bumpOpponent } = useOpponentBot({
    fillPerSecond: difficultyParams.opponentFillPerSecond,
    isPlaying,
    playerFillRef: fillRef,
    timeLeftRef: timeRef,
    onOpponentFilled: () => endGameRef.current(false),
    onRush: () => banner(`${rivalName} is stirring like crazy!`, '#E5432D', 'flame'),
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


  // live values for callbacks captured by already-falling tokens
  const live = useRef({ combo: 0, rushUntil: 0, signatureDone: false });
  live.current.combo = combo;
  live.current.rushUntil = rushUntil;
  live.current.signatureDone = signatureDone;
  const fx = useRef({ soundEffects, haptics, incrementCombo, resetCombo, bumpOpponent });
  fx.current = { soundEffects, haptics, incrementCombo, resetCombo, bumpOpponent };

  const handleIngredientTap = useCallback(
    (ingredientId: string, isCorrect: boolean, isGolden?: boolean) => {
      if (statusRef.current !== 'playing') return;
      const { soundEffects: sfx, haptics: hx } = fx.current;
      if (isGolden) {
        setRushUntil(Date.now() + RUSH_MS);
        live.current.rushUntil = Date.now() + RUSH_MS;
        setScore((s) => s + 50);
        addFill(3);
        banner('SPICE RUSH! x1.5', '#FFC23D', 'golden-pepper');
        sfx.playCombo();
        hx.triggerCombo();
        return;
      }
      if (isCorrect) {
        const nextCombo = live.current.combo + 1;
        live.current.combo = nextCombo;
        const mult = Date.now() < live.current.rushUntil ? RUSH_MULT : 1;
        fx.current.incrementCombo();
        setScore((s) => s + scoring.calculateScoreChange(true, nextCombo) * mult);
        addFill(scoring.calculateFillChange(true, nextCombo) * mult);
        if (nextCombo >= 3) {
          sfx.playCombo();
          hx.triggerCombo();
        } else {
          sfx.playCorrect();
          hx.triggerSuccess();
        }
        if (!seenRef.current.has(ingredientId)) {
          seenRef.current.add(ingredientId);
          setFactPop({ key: Date.now(), ingredientId });
          setCollected((prev) => {
            const next = [...prev, ingredientId];
            if (!live.current.signatureDone && signature.every((id) => next.includes(id))) {
              live.current.signatureDone = true;
              setSignatureDone(true);
              setScore((s) => s + 100);
              addFill(10);
              banner('SIGNATURE RECIPE! +10%', '#22A06B', 'scroll');
            }
            return next;
          });
        }
      } else {
        live.current.combo = 0;
        fx.current.resetCombo();
        fx.current.bumpOpponent(2);
        setScore((s) => Math.max(0, s + scoring.calculateScoreChange(false, 0)));
        addFill(scoring.calculateFillChange(false, 0));
        setWrongEffectTrigger((p) => p + 1);
        setIsHitWrong(true);
        setTimeout(() => setIsHitWrong(false), 300);
        sfx.playWrong();
        hx.triggerError();
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [addFill, signature]
  );

  /** A real ingredient fell past the pot: combo breaks and the rival grabs it. */
  const handleMiss = useCallback((wasCorrect: boolean) => {
    if (statusRef.current !== 'playing' || !wasCorrect) return;
    live.current.combo = 0;
    fx.current.resetCombo();
    fx.current.bumpOpponent(1);
  }, []);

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
        addFill(10);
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
    handleMiss,
    rivalRushing,
    removeIngredient,
    restartGame,
    startGame,
    answerTrivia,
    resumeFromTrivia,
  };
};
