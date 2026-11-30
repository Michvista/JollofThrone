import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeScreen } from '../src/components/layout/SafeScreen';
import { DottedPaper } from '../src/components/kit/Backdrops';
import { Chunky, ChunkyButton, IconBubble } from '../src/components/kit/Chunky';
import { Flag } from '../src/components/kit/Flag';
import { WestAfricaMap } from '../src/components/map/WestAfricaMap';
import { ALL_COUNTRIES, COUNTRIES_MAP } from '../src/data/countries';
import { useUnlockedCountries } from '../src/hooks/storage/useUnlockedCountries';
import { useBestScores } from '../src/hooks/storage/useBestScores';
import { useCookbook } from '../src/hooks/storage/useCookbook';
import { mealNow } from '../src/data/lore/mealtimes';
import { rivalFor } from '../src/data/lore/rivals';
import { C, F, R, tint } from '../src/theme';
import { FoodIcon } from '../src/components/art/FoodIcon';
import { UiIcon, ChefAvatar } from '../src/components/art/UiIcon';
import { FinishedDish } from '../src/components/kit/FinishedDish';
import { useStars } from '../src/hooks/storage/useProgress';
import { useScreen } from '../src/hooks/useScreen';


export default function WorldMapScreen() {
  const router = useRouter();
  const { width } = useScreen();
  const { isUnlocked } = useUnlockedCountries();
  const { scores, getBestScore } = useBestScores();
  const { isRecipeCollected } = useCookbook();
  const starStore = useStars();

  const isConquered = (id: string) => scores.some((s) => s.countryId === id && s.won);
  const next = ALL_COUNTRIES.find((c) => isUnlocked(c.id) && !isConquered(c.id));
  const [selectedId, setSelectedIdRaw] = useState<string>(next?.id ?? 'nigeria');
  const userPicked = useRef(false);
  const setSelectedId = (id: string) => {
    userPicked.current = true;
    setSelectedIdRaw(id);
  };
  // storage loads async: jump to the next battle once progress is known
  useEffect(() => {
    if (!userPicked.current && next) setSelectedIdRaw(next.id);
  }, [next?.id]);
  const [now, setNow] = useState(new Date());
  const [radioIdx, setRadioIdx] = useState(0);
  const radioFade = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  const radio = useMemo(
    () =>
      ALL_COUNTRIES.flatMap((c) => c.dishes.map((d) => ({ id: c.id, name: c.name, text: d.cultureCard.didYouKnow }))).sort(
        () => Math.random() - 0.5
      ),
    []
  );
  useEffect(() => {
    const t = setInterval(() => {
      Animated.timing(radioFade, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
        setRadioIdx((i) => (i + 1) % radio.length);
        Animated.timing(radioFade, { toValue: 1, duration: 250, useNativeDriver: true }).start();
      });
    }, 6500);
    return () => clearInterval(t);
  }, [radio.length, radioFade]);

  const country = COUNTRIES_MAP[selectedId];
  const open = isUnlocked(selectedId);
  const live = mealNow(selectedId, now);
  const lagos = mealNow('nigeria', now);
  const conqueredCount = ALL_COUNTRIES.filter((c) => isConquered(c.id)).length;
  const mapW = Math.min(width, 520) - 24 - 5;
  const rival = rivalFor(selectedId);
  const idx = ALL_COUNTRIES.findIndex((c) => c.id === selectedId);
  const prevName = idx > 0 ? ALL_COUNTRIES[idx - 1].name : '';

  const play = (dishIndex: number) =>
    router.push({ pathname: '/game', params: { countryId: selectedId, dishIndex: String(dishIndex) } });

  return (
    <SafeScreen backgroundColor={C.cream}>
      <DottedPaper />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* header */}
        <View style={styles.header}>
          <IconBubble label="Home" onPress={() => router.replace('/')} size={42}>
            <Text style={styles.icon}>←</Text>
          </IconBubble>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={styles.title}>Kitchen Map</Text>
            <View style={styles.liveRow}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>LIVE · Lagos {lagos.clock}</Text>
            </View>
          </View>
          <IconBubble label="Cookbook" onPress={() => router.push('/cookbook')} size={42}>
            <UiIcon name="book" size={22} />
          </IconBubble>
          <IconBubble label="Ranks" onPress={() => router.push('/leaderboard')} size={42} color={C.palm}>
            <UiIcon name="trophy" size={22} />
          </IconBubble>
        </View>

        {/* progress */}
        <Chunky color={C.paper} depth={4} radius={R.pill} innerStyle={styles.progress}>
          <UiIcon name="crown" size={20} />
          <Text style={styles.progressLbl}>{conqueredCount}/16</Text>
          <View style={styles.track}>
            <View style={[styles.trackFill, { width: `${(conqueredCount / 16) * 100}%` }]} />
            {Array.from({ length: 15 }).map((_, i) => (
              <View key={i} style={[styles.tick, { left: `${((i + 1) / 16) * 100}%` }]} />
            ))}
          </View>
          <Text style={styles.progressLbl}>THRONE</Text>
        </Chunky>

        {/* map */}
        <Chunky color={C.ocean} depth={6} radius={R.l} style={{ marginTop: 14 }} innerStyle={{ overflow: 'hidden' }}>
          <WestAfricaMap
            width={mapW}
            countries={ALL_COUNTRIES}
            isUnlocked={isUnlocked}
            isConquered={isConquered}
            selectedId={selectedId}
            nextId={next?.id}
            night={lagos.isNight}
            onSelect={setSelectedId}
          />
          <View style={styles.legend}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <UiIcon name="pot" size={12} />
              <Text style={styles.legendText}>open</Text>
              <UiIcon name="lock" size={12} />
              <Text style={styles.legendText}>locked</Text>
              <View style={styles.legendDot} />
              <Text style={styles.legendText}>next battle</Text>
            </View>
          </View>
        </Chunky>

        {/* country chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} style={{ marginHorizontal: -12 }}>
          {ALL_COUNTRIES.map((c) => {
            const sel = c.id === selectedId;
            return (
              <Pressable key={c.id} onPress={() => setSelectedId(c.id)}>
                <Chunky
                  color={sel ? C.palm : isUnlocked(c.id) ? C.paper : '#EADBBE'}
                  depth={3}
                  radius={R.pill}
                  innerStyle={styles.chip}
                >
                  <Flag id={c.id} size={14} radius={3} />
                  <Text style={[styles.chipText, !isUnlocked(c.id) && { color: C.muted }]}>{c.name}</Text>
                  {isConquered(c.id) && <UiIcon name="crown" size={14} />}
                </Chunky>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* live now card */}
        <Chunky color={live.isNight ? '#2C3566' : C.sky} depth={5} radius={R.l} innerStyle={styles.liveCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.liveKicker}>
              RIGHT NOW IN {country.capital.toUpperCase()} · {live.clock}
            </Text>
            <Text style={styles.liveMeal}>{live.label}:</Text>
            <Text style={styles.liveDish}>{live.dish}</Text>
          </View>
          <UiIcon name={live.isNight ? 'moon' : live.meal === 'breakfast' ? 'sunrise' : 'sun'} size={60} />
        </Chunky>

        {/* country panel */}
        <Chunky color={C.paper} depth={6} radius={R.xl} style={{ marginTop: 14 }} innerStyle={{ padding: 16 }}>
          <View style={styles.cHead}>
            <Flag id={country.id} size={34} radius={6} />
            <View style={{ flex: 1 }}>
              <Text style={styles.cName}>{country.name}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                <Text style={styles.cMeta}>Heat </Text>
                {[1, 2, 3, 4, 5].map((n) => (
                  <View key={n} style={n > country.difficulty && { opacity: 0.22 }}>
                    <UiIcon name="flame" size={15} color={C.chili} />
                  </View>
                ))}
                <Text style={styles.cMeta}>  ·  Best {getBestScore(country.id)}</Text>
              </View>
            </View>
          </View>

          {open ? (
            <>
              <View style={styles.rivalRow}>
                <ChefAvatar look={rival.look} size={44} />
                <Text style={styles.rivalText}>
                  <Text style={{ fontFamily: F.black }}>{rival.name}</Text> is waiting: “{rival.taunt}”
                </Text>
              </View>
              <View style={{ gap: 12, marginTop: 12 }}>
                {country.dishes.map((d, i) => {
                  const won = isRecipeCollected(country.id, d.name);
                  return (
                    <Pressable key={d.name} onPress={() => play(i)}>
                      {({ pressed }) => (
                        <Chunky
                          color={i === 0 ? tint(country.palette.primary, 0.82) : i === 1 ? tint(C.jollof, 0.82) : tint(C.palm, 0.75)}
                          depth={4}
                          radius={R.l}
                          pressed={pressed}
                          innerStyle={styles.dish}
                        >
                          <View style={styles.dishEmoji}>
                            <FinishedDish dish={d} color={country.palette.potFill} size={58} still />
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.dishTag}>{i === 0 ? 'NATIONAL STAPLE' : i === 1 ? 'HERITAGE DISH' : 'LOCAL FAVOURITE'}</Text>
                            <Text style={styles.dishName}>{d.name}</Text>
                            <Text style={styles.dishFact} numberOfLines={2}>
                              {d.cultureCard.body}
                            </Text>
                            <View style={{ flexDirection: 'row', gap: 2, marginTop: 4 }}>
                              {[0, 1, 2].map((k) => (
                                <View key={k} style={k >= starStore.get(country.id, i) && { opacity: 0.2 }}>
                                  <UiIcon name="star" size={15} />
                                </View>
                              ))}
                            </View>
                          </View>
                          <View style={[styles.playBtn, won && { backgroundColor: C.palm }]}>
                            {won ? <UiIcon name="crown" size={22} /> : <UiIcon name="play" size={18} />}
                          </View>
                        </Chunky>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </>
          ) : (
            <View style={styles.locked}>
              <UiIcon name="lock" size={54} />
              <Text style={styles.lockedText}>
                Beat {prevName ? `the ${prevName} kitchen` : 'the previous kitchen'} to unlock {country.name}.
              </Text>
              <Text style={styles.lockedTease}>Coming up: {country.dishes.map((d) => d.name).join(' & ')}</Text>
              {next && (
                <ChunkyButton
                  label={`GO TO ${next.name.toUpperCase()}`}
                  color={C.jollof}
                  size="sm"
                  style={{ marginTop: 10 }}
                  onPress={() => setSelectedId(next.id)}
                />
              )}
            </View>
          )}
        </Chunky>

        {/* kitchen radio */}
        <Chunky color={C.ink} depth={4} shadowColor={C.chiliDark} radius={R.l} style={{ marginTop: 14 }} innerStyle={styles.radio}>
          <View style={styles.radioHead}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <UiIcon name="radio" size={22} />
              <Text style={styles.radioTitle}>KITCHEN RADIO</Text>
            </View>
            <View style={styles.onAir}>
              <Text style={styles.onAirText}>ON AIR</Text>
            </View>
          </View>
          <Animated.View style={{ opacity: radioFade, flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
            <View style={{ marginTop: 2 }}>
              <Flag id={radio[radioIdx].id} size={14} radius={3} />
            </View>
            <Text style={styles.radioText}>{radio[radioIdx].text}</Text>
          </Animated.View>
        </Chunky>
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 12, paddingBottom: 40, maxWidth: 520, width: '100%', alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  icon: { fontFamily: F.black, fontSize: 20, color: C.ink },
  iconEmoji: { fontSize: 18 },
  title: { fontFamily: F.display, fontSize: 28, color: C.ink, lineHeight: 32 },
  liveRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.chili, borderWidth: 1.5, borderColor: C.ink },
  liveText: { fontFamily: F.black, fontSize: 11, color: C.chiliDark, letterSpacing: 0.6 },
  progress: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 8 },
  progressLbl: { fontFamily: F.display, fontSize: 14, color: C.ink },
  track: {
    flex: 1,
    height: 14,
    borderRadius: 7,
    backgroundColor: C.creamDeep,
    borderWidth: 2,
    borderColor: C.ink,
    overflow: 'hidden',
  },
  trackFill: { height: '100%', backgroundColor: C.jollof },
  tick: { position: 'absolute', top: 0, bottom: 0, width: 1.5, backgroundColor: 'rgba(42,26,16,0.25)' },
  legend: {
    position: 'absolute',
    left: 8,
    bottom: 6,
    backgroundColor: 'rgba(255,251,243,0.92)',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1.5,
    borderColor: C.ink,
  },
  legendText: { fontFamily: F.heavy, fontSize: 10, color: C.ink, marginRight: 4 },
  legendDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: C.chili, borderWidth: 1.5, borderColor: C.ink },
  chips: { gap: 8, paddingHorizontal: 12, paddingVertical: 12 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6 },
  chipText: { fontFamily: F.black, fontSize: 13, color: C.ink },
  liveCard: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10 },
  liveKicker: { fontFamily: F.black, fontSize: 11, color: 'rgba(255,255,255,0.9)', letterSpacing: 0.6 },
  liveMeal: { fontFamily: F.heavy, fontSize: 14, color: C.white, marginTop: 4 },
  liveDish: {
    fontFamily: F.display,
    fontSize: 24,
    color: C.white,
    textShadowColor: C.ink,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 0,
  },
  cHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cName: { fontFamily: F.display, fontSize: 30, color: C.ink, lineHeight: 34 },
  cMeta: { fontFamily: F.heavy, fontSize: 12, color: C.inkSoft },
  rivalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    backgroundColor: C.cream,
    padding: 10,
    borderRadius: R.m,
    borderWidth: 2,
    borderColor: C.line,
  },
  rivalText: { flex: 1, fontFamily: F.bold, fontSize: 13, color: C.inkSoft },
  dish: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  dishEmoji: { width: 60, alignItems: 'center', justifyContent: 'center' },
  dishTag: { fontFamily: F.black, fontSize: 10, color: C.inkSoft, letterSpacing: 0.8 },
  dishName: { fontFamily: F.display, fontSize: 19, color: C.ink, lineHeight: 22 },
  dishFact: { fontFamily: F.bold, fontSize: 12, color: C.inkSoft, lineHeight: 16, marginTop: 2 },
  playBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: C.leaf,
    borderWidth: 2.5,
    borderColor: C.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playText: { fontFamily: F.black, fontSize: 16, color: C.white },
  locked: { alignItems: 'center', paddingVertical: 14, gap: 6 },
  lockedText: { fontFamily: F.black, fontSize: 15, color: C.ink, textAlign: 'center' },
  lockedTease: { fontFamily: F.bold, fontSize: 13, color: C.muted, textAlign: 'center' },
  radio: { padding: 14, gap: 8 },
  radioHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  radioTitle: { fontFamily: F.display, fontSize: 16, color: C.palm, letterSpacing: 0.5 },
  onAir: { backgroundColor: C.chili, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  onAirText: { fontFamily: F.black, fontSize: 10, color: C.white, letterSpacing: 1 },
  radioText: { flex: 1, fontFamily: F.bold, fontSize: 14, color: C.cream, lineHeight: 20 },
});
