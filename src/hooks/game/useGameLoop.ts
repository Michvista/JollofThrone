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
import { makeRng, Rng } from '../../utils/game/rng';

export type GameStatus = 'intro' | 'playing' | 'quiz' | 'won' | 'lost' | 'paused';
/** campaign: beat the rival · daily: seeded dish of the day · rush: endless, 3 lives, rotating orders · versus: seeded round vs a friend's score */
export type GameMode = 'campaign' | 'daily' | 'rush' | 'versus' | 'live';
export const RUSH_LIVES = 3;
/** seconds to serve an order in Kitchen Rush: 30s, then 2s less per order, never under 16s */
export const orderLimit = (served: number) => Math.max(16, 30 - served * 2);

export const SIGNATURE_COUNT = 6;
const RUSH_MS = 5000;
const RUSH_MULT = 1.5;

interface UseGameLoopProps {
  country: Country;
  dishIndex?: number;
  rivalName?: string;
  mode?: GameMode;
  /** daily: same seed → same ingredient sequence for every player */
  seed?: number;
  /** first-ever round: slower rival, fewer impostors */
  assist?: boolean;
  /** rush: picks the next order */
  nextOrder?: (current: { country: Country; dishIndex: number }) => { country: Country; dishIndex: number };
  onGameEnd?: (won: boolean, score: number, extra: { maxCombo: number; facts: number; orders: number; timeLeft: number; fill: number }) => void;
}

export interface FactPop {
  key: number;
  ingredientId: string;
}

export const useGameLoop = ({
  country: startCountry,
  dishIndex: startDish = 0,
  rivalName = 'Rival',
  mode = 'campaign',
  seed,
  assist = false,
  nextOrder,
  onGameEnd,
}: UseGameLoopProps) => {
  const isRush = mode === 'rush';
  const [order, setOrder] = useState({ country: startCountry, dishIndex: startDish });
  const country = order.country;
  const activeDish: Dish = country.dishes[order.dishIndex] || country.dishes[0];

  // seeded streams (separate so timing of one never changes another)
  const makeStreams = useCallback(
    () =>
      seed === undefined
        ? { spawn: Math.random as Rng, rival: Math.random as Rng, quiz: Math.random as Rng }
        : { spawn: makeRng(seed), rival: makeRng(seed ^ 0x9e3779b9), quiz: makeRng(seed ^ 0x85ebca6b) },
    [seed]
  );
  const [streams, setStreams] = useState(makeStreams);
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
  const [elapsed, setElapsed] = useState(0);
  const [lives, setLives] = useState(RUSH_LIVES);
  const [ordersDone, setOrdersDone] = useState(0);
  const [orderTime, setOrderTime] = useState(orderLimit(0));

  const statusRef = useRef(status);
  statusRef.current = status;
  const scoreRef = useRef(score);
  scoreRef.current = score;
  const fillRef = useRef(playerFill);
  fillRef.current = playerFill;
  const timeRef = useRef(timeLeft);
  timeRef.current = timeLeft;
  const seenRef = useRef<Set<string>>(new Set());
  const maxComboRef = useRef(0);
  const ordersRef = useRef(0);
  ordersRef.current = ordersDone;
  const livesRef = useRef(lives);
  livesRef.current = lives;
  const onGameEndRef = useRef(onGameEnd);
  onGameEndRef.current = onGameEnd;

  const isPlaying = status === 'playing';
  const timeElapsedSeconds = isRush ? elapsed : GAME_CONFIG.ROUND_DURATION - timeLeft;
  const rushActive = rushUntil > now;

  const soundEffects = useSoundEffects();
  const haptics = useHaptics();
  const scaled = useDifficultyScaler(
    isRush ? Math.min(64, timeElapsedSeconds + ordersDone * 6) : timeElapsedSeconds,
    isRush ? Math.min(5, 1 + Math.floor(ordersDone / 3)) : mode === 'daily' || mode === 'versus' || mode === 'live' ? Math.min(3, country.difficulty) : country.difficulty
  );
  const difficultyParams = useMemo(
    () =>
      assist
        ? {
            ...scaled,
            wrongIngredientRatio: Math.max(0.25, scaled.wrongIngredientRatio - 0.1),
            opponentFillPerSecond: scaled.opponentFillPerSecond * 0.72,
            fallDuration: scaled.fallDuration + 300,
          }
        : scaled,
    [scaled, assist]
  );
  const { combo, maxCombo, incrementCombo, resetCombo } = useComboTracker();
  maxComboRef.current = maxCombo;

  const { activeIngredients, removeIngredient, clearAllIngredients } = useIngredientSpawner({
    dish: activeDish,
    wrongRatio: difficultyParams.wrongIngredientRatio,
    spawnInterval: difficultyParams.spawnInterval,
    isPlaying,
    rng: streams.spawn,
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
      onGameEndRef.current?.(won, scoreRef.current, {
        maxCombo: maxComboRef.current,
        facts: seenRef.current.size,
        orders: ordersRef.current,
        timeLeft: timeRef.current,
        fill: fillRef.current,
      });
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
    isPlaying: isPlaying && !isRush && mode !== 'versus' && mode !== 'live',
    rng: streams.rival,
    playerFillRef: fillRef,
    timeLeftRef: timeRef,
    onOpponentFilled: () => endGameRef.current(false),
    onRush: () => banner(`${rivalName} is stirring like crazy!`, '#E5432D', 'flame'),
  });
  const oppRef = useRef(opponentFill);
  oppRef.current = opponentFill;

  const advanceRef = useRef<(served?: boolean) => void>(() => {});
  const addFill = useCallback(
    (delta: number) => {
      setPlayerFill((prev) => {
        const next = Math.max(0, Math.min(100, prev + delta));
        if (next >= 100 && prev < 100) setTimeout(() => (isRush ? advanceRef.current() : endGameRef.current(true)), 0);
        return next;
      });
    },
    [isRush]
  );

  /** Kitchen Rush: order served → bonus, next dish, faster kitchen. */
  advanceRef.current = (served = true) => {
    if (statusRef.current !== 'playing') return;
    const done = ordersRef.current + (served ? 1 : 0);
    setOrdersDone(done);
    setOrderTime(orderLimit(done));
    if (served) setScore((s) => s + 150 + done * 50);
    const nxt = nextOrder ? nextOrder(order) : order;
    clearAllIngredients();
    seenRef.current = new Set();
    setCollected([]);
    setSignatureDone(false);
    setPlayerFill(0);
    setOrder(nxt);
    const nextName = nxt.country.dishes[nxt.dishIndex]?.name ?? '';
    if (served) {
      fx.current.soundEffects.playWin();
      banner(`ORDER ${done} SERVED! Next: ${nextName}`, '#22A06B', 'pot');
    } else {
      banner(`TOO SLOW! −1 life. Next: ${nextName}`, '#E5432D', 'timer');
    }
  };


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
        // Kitchen Rush orders are short, so each catch fills more
        const mult = (Date.now() < live.current.rushUntil ? RUSH_MULT : 1) * (isRush ? 3.5 : 1);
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
        if (isRush) {
          const left = livesRef.current - 1;
          livesRef.current = left;
          setLives(left);
          if (left <= 0) setTimeout(() => endGameRef.current(false), 250);
        }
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
    [addFill, signature, isRush]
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
      if (isRush) {
        setElapsed((e) => e + 1);
        setOrderTime((t) => {
          if (t > 1) return t - 1;
          // order expired: lose a life, then a fresh order (or game over)
          setTimeout(() => {
            const left = livesRef.current - 1;
            livesRef.current = left;
            setLives(left);
            fx.current.soundEffects.playWrong();
            if (left <= 0) endGameRef.current(false);
            else advanceRef.current(false);
          }, 0);
          return 0;
        });
        return;
      }
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setTimeout(() => endGameRef.current(fillRef.current >= oppRef.current), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying, isRush]);

  // halfway "Kitchen Quiz" break
  useEffect(() => {
    if (!isRush && mode !== 'live' && status === 'playing' && !triviaDone && (timeLeft <= 32 || playerFill >= 45)) {
      setTriviaDone(true);
      clearAllIngredients();
      setTrivia(makeTrivia(country, activeDish, streams.quiz));
      setStatus('quiz');
    }
  }, [status, triviaDone, timeLeft, playerFill, clearAllIngredients, country, activeDish, isRush, streams.quiz, mode]);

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
    setElapsed(0);
    setLives(RUSH_LIVES);
    setOrdersDone(0);
    setOrderTime(orderLimit(0));
    setOrder({ country: startCountry, dishIndex: startDish });
    setStreams(makeStreams()); // daily: replay the exact same sequence
    setStatus('playing');
  }, [resetOpponent, resetCombo, clearAllIngredients, startCountry, startDish, makeStreams]);

  return {
    mode,
    country,
    elapsed,
    lives,
    ordersDone,
    orderTime,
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
    /** end the round from outside (e.g. the live opponent finished first) */
    forceEnd: (won: boolean) => endGameRef.current(won),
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
