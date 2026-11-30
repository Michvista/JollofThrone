import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, LayoutChangeEvent, Linking } from 'react-native';
import { FEEDBACK_URL } from '../src/config';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeScreen } from '../src/components/layout/SafeScreen';
import { COUNTRIES_MAP, ALL_COUNTRIES } from '../src/data/countries';
import { MASTER_INGREDIENTS } from '../src/data/ingredients/master-ingredients';
import { FallingIngredient } from '../src/components/game/FallingIngredient';
import { useGameLoop } from '../src/hooks/game/useGameLoop';
import { useUnlockedCountries } from '../src/hooks/storage/useUnlockedCountries';
import { useBestScores } from '../src/hooks/storage/useBestScores';
import { Chunky, ChunkyButton, IconBubble } from '../src/components/kit/Chunky';
import { Pot } from '../src/components/kit/Pot';
import { Flag } from '../src/components/kit/Flag';
import { FinishedDish } from '../src/components/kit/FinishedDish';
import { Bunting, KitchenWall } from '../src/components/kit/Backdrops';
import {
  TimerPill,
  ScorePill,
  RecipeStrip,
  FactToast,
  BonusBanner,
  ComboBadge,
  RivalCard,
  IntroCard,
  TriviaCard,
} from '../src/components/game/Hud';
import { rivalFor } from '../src/data/lore/rivals';
import { useTutorial } from '../src/hooks/storage/useTutorial';
import { useStars, useDaily, useRushBest } from '../src/hooks/storage/useProgress';
import { GameMode } from '../src/hooks/game/useGameLoop';
import { today, shareCard } from '../src/data/daily';
import { starsFor } from '../src/utils/game/stars';
import { DailyResult, RushResult } from '../src/components/game/ModeResults';
import { OrderCard, TargetCard } from '../src/components/game/Hud';
import { VersusResult, VersusTurn } from '../src/components/game/ModeResults';
import { decodeChallenge, duelDish, versusScore, challengeMessage, randomDuel } from '../src/data/versus';
import { usePersistent } from '../src/hooks/storage/usePersistent';
import { STORAGE_KEYS } from '../src/utils/storage/storageKeys';
import { shareText } from '../src/utils/share';
import { Country } from '../src/types/Country';

/** Kitchen Rush: a random order from any dish (never the same twice in a row). */
const randomOrder = (cur?: { country: Country; dishIndex: number }) => {
  const all = ALL_COUNTRIES.flatMap((c) => c.dishes.map((_, i) => ({ country: c, dishIndex: i })));
  let o = all[Math.floor(Math.random() * all.length)];
  while (cur && o.country.id === cur.country.id && o.dishIndex === cur.dishIndex) o = all[Math.floor(Math.random() * all.length)];
  return o;
};
import { C, F, R, shade } from '../src/theme';
import { FoodIcon } from '../src/components/art/FoodIcon';
import { UiIcon, ChefAvatar } from '../src/components/art/UiIcon';

export default function GameScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    countryId: string;
    dishIndex?: string;
    autostart?: string;
    mode?: string;
    // versus
    turn?: string;
    cid?: string;
    d?: string;
    seed?: string;
    p1?: string;
    p2?: string;
    s1?: string;
    c?: string;
  }>();
  const mode: GameMode =
    params.mode === 'daily' || params.mode === 'rush' || params.mode === 'versus' ? params.mode : 'campaign';
  const [names] = usePersistent<{ p1: string; p2: string }>(STORAGE_KEYS.PLAYER_NAMES, { p1: '', p2: '' });
  const vs = useMemo(() => {
    if (mode !== 'versus') return null;
    const ch = decodeChallenge(params.c);
    if (ch) return { cid: ch.cid, d: ch.d, seed: ch.seed, turn: 'link' as VersusTurn, p1: ch.name, p2: '', s1: ch.score };
    const turn = (['1', '2', 'host'].includes(params.turn ?? '') ? params.turn : 'host') as VersusTurn;
    return {
      cid: params.cid || 'nigeria',
      d: parseInt(params.d || '0', 10),
      seed: parseInt(params.seed || '1', 10),
      turn,
      p1: params.p1 || 'Player 1',
      p2: params.p2 || 'Player 2',
      s1: params.s1 !== undefined ? parseInt(params.s1, 10) : undefined,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const myName = !vs ? '' : vs.turn === '2' ? vs.p2 : vs.turn === 'link' ? names.p1.trim() || 'You' : vs.p1;
  const daily = useMemo(() => today(), []);
  const rushStart = useMemo(() => randomOrder(), []);
  const start =
    mode === 'daily'
      ? { country: daily.country, dishIndex: daily.dishIndex }
      : vs
      ? duelDish(vs)
      : mode === 'rush'
      ? rushStart
      : {
          country: COUNTRIES_MAP[params.countryId || 'nigeria'] || COUNTRIES_MAP.nigeria,
          dishIndex: parseInt(params.dishIndex || '0', 10),
        };
  const dishIndex = start.dishIndex;

  const { unlockCountry } = useUnlockedCountries();
  const { recordScore } = useBestScores();
  const { firstTime, markDone } = useTutorial();
  const stars = useStars();
  const dailyStore = useDaily();
  const rushBest = useRushBest();
  const [result, setResult] = useState<{ won: boolean; score: number; stars: number; firstTry: boolean; newBest: boolean } | null>(null);
  const [field, setField] = useState({ w: 360, h: 420 });
  const navigated = useRef(false);

  const g = useGameLoop({
    country: start.country,
    dishIndex,
    rivalName: rivalFor(start.country.id).name,
    mode,
    seed: mode === 'daily' ? daily.seed : vs ? vs.seed : undefined,
    assist: firstTime && mode === 'campaign' && start.country.id === 'nigeria',
    nextOrder: (cur) => randomOrder(cur),
    onGameEnd: (won, finalScore, extra) => {
      markDone();
      const st = starsFor(won, extra.maxCombo, extra.facts);
      if (mode === 'versus') {
        setResult({ won: extra.fill >= 100, score: versusScore(finalScore, extra.fill, extra.timeLeft), stars: 0, firstTry: false, newBest: false });
        return;
      }
      if (mode === 'rush') {
        setResult({ won, score: finalScore, stars: 0, firstTry: false, newBest: finalScore > rushBest.best.score });
        rushBest.record(finalScore, extra.orders);
        return;
      }
      if (st) stars.record(start.country.id, dishIndex, st);
      if (mode === 'daily') {
        const firstTry = !dailyStore.todayRecord;
        dailyStore.record(daily.number, { score: finalScore, won, stars: st });
        setResult({ won, score: finalScore, stars: st, firstTry, newBest: false });
        return;
      }
      const country = start.country;
      recordScore({
        countryId: country.id,
        dishName: (country.dishes[dishIndex] || country.dishes[0]).name,
        value: finalScore,
        date: new Date().toISOString(),
        won,
      });
      if (won) {
        const idx = ALL_COUNTRIES.findIndex((c) => c.id === country.id);
        if (idx !== -1 && idx + 1 < ALL_COUNTRIES.length) unlockCountry(ALL_COUNTRIES[idx + 1].id);
      }
    },
  });

  useEffect(() => {
    if (params.autostart === '1' && g.status === 'intro') g.startGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (mode === 'campaign' && g.status === 'won' && !navigated.current) {
      navigated.current = true;
      const t = setTimeout(() => {
        router.replace({
          pathname: '/culture-card',
          params: {
            countryId: country.id,
            dishIndex: String(dishIndex),
            score: String(g.score),
            combo: String(g.maxCombo),
            facts: String(g.collected.length),
          },
        });
      }, 2400);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g.status]);

  // impostor stamp
  const stamp = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!g.wrongEffectTrigger) return;
    stamp.setValue(1.6);
    Animated.sequence([
      Animated.spring(stamp, { toValue: 1, friction: 4, useNativeDriver: true }),
      Animated.delay(350),
      Animated.timing(stamp, { toValue: 0, duration: 150, useNativeDriver: true }),
    ]).start();
  }, [g.wrongEffectTrigger, stamp]);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setField({ w: width, h: height });
  };

  const country = g.country;
  const rival = rivalFor(country.id);
  const exit = () => router.replace(mode === 'campaign' ? '/world-map' : '/');
  const vsTarget = vs ? (vs.turn === '2' || vs.turn === 'link' ? vs.s1 : undefined) : undefined;
  const vsOpponent = vs ? (vs.turn === '1' ? vs.p2 : vs.turn === '2' ? vs.p1 : vs.turn === 'link' ? vs.p1 : 'your friend') : '';
  const retry = () => {
    setResult(null);
    g.restartGame();
  };
  // coaching runs for the first 20 seconds of a player's very first round
  const coaching = firstTime && g.status === 'playing' && (mode === 'rush' ? g.elapsed < 20 : g.timeLeft > 40);
  const palette = [country.palette.primary, country.palette.secondary, C.paper, country.palette.potFill];

  return (
    <SafeScreen backgroundColor={C.cream}>
      {/* HUD */}
      <View style={styles.hud}>
        <IconBubble label="Exit" size={40} onPress={exit}>
          <UiIcon name="close" size={18} />
        </IconBubble>
        <Chunky color={country.palette.primary} depth={3} radius={R.pill} innerStyle={styles.countryChip}>
          <Flag id={country.id} size={16} radius={3} />
          <Text style={styles.countryText} numberOfLines={1}>
            {country.name}
          </Text>
        </Chunky>
        <View style={{ flex: 1 }} />
        <TimerPill seconds={mode === 'rush' ? g.orderTime : g.timeLeft} />
        <ScorePill score={g.score} />
      </View>
      <View style={styles.recipeWrap}>
        <RecipeStrip signature={g.signature} collected={g.collected} dish={g.activeDish} color={country.palette.primary} />
      </View>

      {/* Playfield */}
      <View style={styles.field} onLayout={onLayout}>
        <KitchenWall color={country.palette.primary} width={field.w} height={field.h} />
        <View style={styles.bunting} pointerEvents="none">
          <Bunting colors={palette} width={field.w} />
        </View>

        {g.activeIngredients.map((item) => {
          const data = MASTER_INGREDIENTS[item.ingredientId] || { id: item.ingredientId, emoji: '', label: item.ingredientId };
          return (
            <FallingIngredient
              key={item.id}
              id={item.id}
              ingredient={data}
              isCorrect={item.isCorrect}
              isGolden={item.isGolden}
              xNormalized={item.x}
              fallDuration={g.difficultyParams.fallDuration}
              fallDistance={field.h - 40}
              fieldWidth={field.w}
              ringColor={country.palette.primary}
              coach={coaching}
              onTap={(_id, ingredientId, ok, golden) => g.handleIngredientTap(ingredientId, ok, golden)}
              onRemove={g.removeIngredient}
              onMiss={(id) => {
                g.handleMiss(item.isCorrect && !item.isGolden);
                g.removeIngredient(id);
              }}
            />
          );
        })}

        {coaching && (
          <View style={styles.coachBar} pointerEvents="none">
            <Chunky color={C.ink} depth={3} shadowColor={C.jollof} radius={R.m} innerStyle={styles.coachInner}>
              <Text style={styles.coachText}>
                First round tip: tap the <Text style={{ color: '#7BE0A8' }}>green TAP!</Text> ingredients, skip the{' '}
                <Text style={{ color: '#FF9A8A' }}>red SKIP</Text> impostors
              </Text>
            </Chunky>
          </View>
        )}

        <FactToast factKey={g.factPop?.key} ingredientId={g.factPop?.ingredientId} />
        {g.status === 'playing' && (
          <BonusBanner bannerKey={g.bonusBanner?.key} text={g.bonusBanner?.text} color={g.bonusBanner?.color} icon={g.bonusBanner?.icon} />
        )}

        <Animated.View pointerEvents="none" style={[styles.stampWrap, { opacity: stamp, transform: [{ scale: stamp }, { rotate: '8deg' }] }]}>
          <Chunky color={C.chili} depth={4} radius={R.s} innerStyle={{ paddingHorizontal: 14, paddingVertical: 6 }}>
            <Text style={styles.stampText}>{mode === 'rush' ? 'IMPOSTOR! −1 LIFE' : 'IMPOSTOR! −5%'}</Text>
          </Chunky>
        </Animated.View>
      </View>

      {/* Counter with pots */}
      <View style={[styles.counter, { backgroundColor: '#B9774A' }]}>
        <View style={styles.counterEdge} />
        <View style={styles.plank} />
        <View style={styles.counterRow}>
          <View style={styles.side}>
            <ComboBadge combo={g.combo} rush={g.rushActive} />
          </View>
          <View style={styles.potWrap}>
            <Pot size={156} fill={g.playerFill} color={country.palette.potFill} showPercent shake={g.isHitWrong} crown={g.status === 'won'} />
            <Chunky color={C.leaf} depth={3} radius={R.pill} style={{ marginTop: -10 }} innerStyle={{ paddingHorizontal: 10, paddingVertical: 2 }}>
              <Text style={styles.youText}>YOUR POT</Text>
            </Chunky>
          </View>
          <View style={styles.side}>
            {vs ? (
              <TargetCard name={vsOpponent} target={vsTarget} score={g.score} />
            ) : mode === 'rush' ? (
              <OrderCard orders={g.ordersDone} elapsed={g.elapsed} lives={g.lives} />
            ) : (
              <RivalCard fill={g.opponentFill} name={rival.name} look={rival.look} color={shade(country.palette.potFill, 0.1)} rushing={g.rivalRushing} />
            )}
          </View>
        </View>
      </View>

      {g.status === 'intro' && (
        <IntroCard
          country={country}
          dish={g.activeDish}
          signature={g.signature}
          rival={rival}
          onStart={g.startGame}
          mode={mode}
          dailyNo={daily.number}
          kicker={
            vs
              ? vs.turn === '1' || vs.turn === '2'
                ? `PASS & PLAY · ${myName.toUpperCase()}'S TURN`
                : vs.turn === 'link'
                ? `${vs.p1.toUpperCase()} CHALLENGES YOU`
                : 'FRIEND CHALLENGE · YOU COOK FIRST'
              : undefined
          }
          opponent={
            vs
              ? vsTarget !== undefined
                ? { title: `Beat ${vsOpponent}: ${vsTarget.toLocaleString()} pts`, subtitle: 'Same round they played. Highest score wins.' }
                : { title: 'Set the score to beat', subtitle: vs.turn === '1' ? `${vs.p2} plays the same round next.` : 'Then send the link to a friend.' }
              : undefined
          }
        />
      )}
      {g.status === 'quiz' && g.trivia && <TriviaCard q={g.trivia} onAnswer={g.answerTrivia} onDone={g.resumeFromTrivia} />}

      {mode === 'campaign' && g.status === 'won' && (
        <View style={styles.overlay} pointerEvents="none">
          <Text style={styles.served}>SERVED!</Text>
          <FinishedDish dish={g.activeDish} color={country.palette.potFill} size={250} />
          <Text style={styles.servedSub}>{g.activeDish.name} is ready!</Text>
        </View>
      )}

      {mode === 'daily' && result && (
        <DailyResult
          number={daily.number}
          dish={g.activeDish}
          color={country.palette.potFill}
          won={result.won}
          score={result.score}
          stars={result.stars}
          streak={dailyStore.streak}
          official={dailyStore.todayRecord}
          isFirstTry={result.firstTry}
          share={shareCard(daily.number, dailyStore.todayRecord ?? { ...result, attempts: 1 }, dailyStore.streak)}
          rival={rival}
          onRetry={retry}
          onHome={exit}
        />
      )}
      {mode === 'rush' && result && (
        <RushResult
          orders={g.ordersDone}
          score={result.score}
          elapsed={g.elapsed}
          best={Math.max(rushBest.best.score, result.score)}
          isNewBest={result.newBest}
          onRetry={retry}
          onHome={exit}
        />
      )}

      {vs && result && (
        <VersusResult
          turn={vs.turn}
          me={myName}
          opponent={vsOpponent}
          myScore={result.score}
          target={vsTarget}
          dishName={g.activeDish.name}
          potFull={result.won}
          onPass={() =>
            router.replace({
              pathname: '/game',
              params: { mode: 'versus', turn: '2', cid: vs.cid, d: String(vs.d), seed: String(vs.seed), p1: vs.p1, p2: vs.p2, s1: String(result.score) },
            })
          }
          onShare={() =>
            shareText(challengeMessage({ cid: vs.cid, d: vs.d, seed: vs.seed, name: myName, score: result.score }), { includeUrl: false })
          }
          onRematch={() => {
            const nd = randomDuel();
            router.replace({
              pathname: '/game',
              params: { mode: 'versus', turn: '1', cid: nd.cid, d: String(nd.d), seed: String(nd.seed), p1: vs.p1, p2: vs.p2 },
            });
          }}
          onHome={exit}
        />
      )}

      {mode === 'campaign' && g.status === 'lost' && (
        <View style={styles.overlay}>
          <Chunky color={C.paper} depth={7} radius={R.xl} style={{ width: '100%', maxWidth: 360 }} innerStyle={{ padding: 20, alignItems: 'center' }}>
            <ChefAvatar look={rival.look} size={84} />
            <Text style={styles.lostTitle}>POT BURNT!</Text>
            <Text style={styles.lostSub}>
              {rival.name} served {g.activeDish.name} first.{'\n'}“{rival.taunt}”
            </Text>
            <View style={styles.lostStats}>
              <View style={styles.stat}>
                <Text style={styles.statNum}>{g.score}</Text>
                <Text style={styles.statLbl}>SCORE</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statNum}>{Math.round(g.playerFill)}%</Text>
                <Text style={styles.statLbl}>YOUR POT</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statNum}>{g.collected.length}</Text>
                <Text style={styles.statLbl}>FACTS</Text>
              </View>
            </View>
            <View style={{ width: '100%', gap: 12 }}>
              <ChunkyButton label="REMATCH" icon={<UiIcon name="repeat" size={20} />} color={C.jollof} onPress={() => g.restartGame()} />
              <ChunkyButton label="BACK TO MAP" icon={<UiIcon name="map" size={20} />} color={C.paper} size="sm" onPress={exit} />
              {FEEDBACK_URL ? (
                <Text style={styles.feedbackLink} onPress={() => Linking.openURL(FEEDBACK_URL)}>
                  Give feedback on this round
                </Text>
              ) : null}
            </View>
          </Chunky>
        </View>
      )}
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  hud: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingTop: 6, paddingBottom: 6 },
  x: { fontFamily: F.black, fontSize: 18, color: C.ink },
  countryChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, maxWidth: 140 },
  countryText: { fontFamily: F.display, fontSize: 15, color: C.white },
  recipeWrap: { paddingHorizontal: 12, paddingBottom: 6, zIndex: 5 },
  field: {
    flex: 1,
    marginHorizontal: 12,
    borderRadius: R.l,
    borderWidth: 2.5,
    borderColor: C.ink,
    overflow: 'hidden',
  },
  bunting: { position: 'absolute', top: -2, left: 0, right: 0 },
  feedbackLink: { fontFamily: F.black, fontSize: 13, color: C.inkSoft, textAlign: 'center', textDecorationLine: 'underline', marginTop: 2 },
  coachBar: { position: 'absolute', left: 10, right: 10, bottom: 10, zIndex: 70 },
  coachInner: { paddingHorizontal: 12, paddingVertical: 8 },
  coachText: { fontFamily: F.black, fontSize: 13, color: C.white, textAlign: 'center', lineHeight: 18 },
  stampWrap: { position: 'absolute', top: '48%', alignSelf: 'center', zIndex: 95 },
  stampText: { fontFamily: F.display, fontSize: 22, color: C.white },
  counter: { marginTop: -6, borderTopWidth: 2.5, borderColor: C.ink, paddingBottom: 6 },
  counterEdge: { height: 10, backgroundColor: '#D99A6C', borderBottomWidth: 2.5, borderColor: C.ink },
  plank: { position: 'absolute', top: 52, left: 0, right: 0, height: 2, backgroundColor: 'rgba(42,26,16,0.25)' },
  counterRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', paddingHorizontal: 10, marginTop: -46 },
  side: { width: 104, alignItems: 'center', paddingBottom: 6 },
  potWrap: { alignItems: 'center' },
  youText: { fontFamily: F.display, fontSize: 12, color: C.white, letterSpacing: 0.5 },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(42,26,16,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    zIndex: 200,
  },
  served: {
    fontFamily: F.display,
    fontSize: 72,
    color: C.palm,
    transform: [{ rotate: '-6deg' }],
    textShadowColor: C.ink,
    textShadowOffset: { width: 0, height: 6 },
    textShadowRadius: 0,
  },
  servedSub: { fontFamily: F.black, fontSize: 18, color: C.white, marginTop: 8 },
  lostTitle: { fontFamily: F.display, fontSize: 40, color: C.chili, marginTop: 4 },
  lostSub: { fontFamily: F.bold, fontSize: 14, color: C.inkSoft, textAlign: 'center', marginTop: 4, lineHeight: 20 },
  lostStats: { flexDirection: 'row', gap: 8, marginVertical: 16 },
  stat: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: C.cream,
    borderRadius: R.m,
    borderWidth: 2,
    borderColor: C.line,
    paddingVertical: 8,
  },
  statNum: { fontFamily: F.display, fontSize: 22, color: C.ink },
  statLbl: { fontFamily: F.black, fontSize: 10, color: C.muted, letterSpacing: 0.8 },
});
