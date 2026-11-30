import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Animated, Easing } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeScreen } from '../src/components/layout/SafeScreen';
import { Sunburst } from '../src/components/kit/Backdrops';
import { Chunky, ChunkyButton } from '../src/components/kit/Chunky';
import { OutlineTitle } from '../src/components/kit/OutlineTitle';
import { Flag } from '../src/components/kit/Flag';
import { FinishedDish } from '../src/components/kit/FinishedDish';
import { COUNTRIES_MAP, ALL_COUNTRIES } from '../src/data/countries';
import { MASTER_INGREDIENTS } from '../src/data/ingredients/master-ingredients';
import { useCookbook } from '../src/hooks/storage/useCookbook';
import { C, F, R, tint } from '../src/theme';
import { FoodIcon } from '../src/components/art/FoodIcon';
import { UiIcon, ChefAvatar } from '../src/components/art/UiIcon';
import { useScreen } from '../src/hooks/useScreen';
import { Linking, Pressable } from 'react-native';
import { shareText } from '../src/utils/share';
import { FEEDBACK_URL } from '../src/config';
import { rivalFor } from '../src/data/lore/rivals';

const ing = (id: string) => MASTER_INGREDIENTS[id] ?? { id, emoji: '', label: id };

const Confetti: React.FC<{ colors: string[] }> = ({ colors }) => {
  const { width, height } = useScreen();
  const pieces = useRef(
    Array.from({ length: 26 }).map((_, i) => ({
      x: Math.random() * width,
      delay: Math.random() * 1200,
      dur: 2400 + Math.random() * 1800,
      rot: Math.random() * 360,
      color: colors[i % colors.length],
      w: 8 + Math.random() * 6,
      v: new Animated.Value(0),
    }))
  ).current;
  useEffect(() => {
    const anims = pieces.map((p) =>
      Animated.loop(Animated.timing(p.v, { toValue: 1, duration: p.dur, delay: p.delay, easing: Easing.linear, useNativeDriver: true }))
    );
    anims.forEach((a) => a.start());
    return () => anims.forEach((a) => a.stop());
  }, [pieces]);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {pieces.map((p, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            left: p.x,
            top: -20,
            width: p.w,
            height: p.w * 1.6,
            borderRadius: 2,
            backgroundColor: p.color,
            borderWidth: 1.5,
            borderColor: C.ink,
            transform: [
              { translateY: p.v.interpolate({ inputRange: [0, 1], outputRange: [0, height + 40] }) },
              { rotate: p.v.interpolate({ inputRange: [0, 1], outputRange: [`${p.rot}deg`, `${p.rot + 540}deg`] }) },
            ],
          }}
        />
      ))}
    </View>
  );
};

export default function VictoryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ countryId: string; dishIndex?: string; score?: string; combo?: string; facts?: string }>();
  const country = COUNTRIES_MAP[params.countryId || 'nigeria'] || COUNTRIES_MAP.nigeria;
  const dishIndex = parseInt(params.dishIndex || '0', 10);
  const dish = country.dishes[dishIndex] || country.dishes[0];
  const score = parseInt(params.score || '0', 10);
  const combo = parseInt(params.combo || '0', 10);
  const facts = parseInt(params.facts || '0', 10);
  const stars = 1 + (combo >= 5 ? 1 : 0) + (facts >= 6 ? 1 : 0);

  const { addRecipe } = useCookbook();
  useEffect(() => {
    addRecipe({
      countryId: country.id,
      countryName: country.name,
      countryFlag: country.flag,
      dishName: dish.name,
      card: dish.cultureCard,
      dateUnlocked: new Date().toLocaleDateString(),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const idx = ALL_COUNTRIES.findIndex((c) => c.id === country.id);
  const next = ALL_COUNTRIES[idx + 1];

  const pop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(pop, { toValue: 1, friction: 4, tension: 60, useNativeDriver: true }).start();
  }, [pop]);

  const { width } = useScreen();
  const w = Math.min(width, 480);

  return (
    <SafeScreen backgroundColor={country.palette.primary}>
      <Sunburst color={country.palette.primary} cy={0.2} />
      <Confetti colors={[C.palm, C.chili, C.white, country.palette.secondary, C.sky]} />
      <ScrollView contentContainerStyle={[styles.wrap, { width: w }]} showsVerticalScrollIndicator={false}>
        <OutlineTitle text="SERVED!" size={64} color={C.palm} width={w - 32} rotate={-4} />
        <View style={styles.starsRow}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={[i === 1 && { marginTop: -10 }, i >= stars && { opacity: 0.3 }]}>
              <UiIcon name="star" size={i === 1 ? 54 : 42} />
            </View>
          ))}
        </View>

        <Animated.View style={[styles.plateWrap, { transform: [{ scale: pop }] }]}>
          <FinishedDish dish={dish} color={country.palette.potFill} size={Math.min(300, w - 40)} />
          <View style={styles.flagSticker}>
            <Flag id={country.id} size={26} radius={5} />
          </View>
          <View style={styles.dishTag}>
            <Text style={styles.dishTagText}>YOUR FINISHED DISH</Text>
          </View>
        </Animated.View>

        <Text style={styles.dishName}>{dish.name}</Text>
        {dish.nativeName ? <Text style={styles.native}>“{dish.nativeName}” · {country.name}</Text> : null}

        <View style={styles.stats}>
          {[
            { n: score, l: 'SCORE', e: 'star' },
            { n: `x${combo}`, l: 'BEST COMBO', e: 'flame' },
            { n: facts, l: 'FACTS', e: 'bulb' },
          ].map((s) => (
            <Chunky key={s.l} color={C.paper} depth={4} radius={R.m} style={{ flex: 1 }} innerStyle={styles.stat}>
              <UiIcon name={s.e} size={22} />
              <Text style={styles.statNum}>{s.n}</Text>
              <Text style={styles.statLbl}>{s.l}</Text>
            </Chunky>
          ))}
        </View>

        <Chunky color={C.paper} depth={6} radius={R.xl} style={{ marginTop: 16 }} innerStyle={{ padding: 16 }}>
          <View style={styles.cardHead}>
            <UiIcon name="book" size={18} />
            <Text style={styles.kicker}>ADDED TO YOUR COOKBOOK</Text>
          </View>
          <Text style={styles.cardTitle}>{dish.cultureCard.title}</Text>
          <Text style={styles.body}>{dish.cultureCard.body}</Text>
          <View style={[styles.dyk, { backgroundColor: tint(C.palm, 0.7) }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <UiIcon name="bulb" size={16} />
              <Text style={styles.dykLbl}>DID YOU KNOW?</Text>
            </View>
            <Text style={styles.dykText}>{dish.cultureCard.didYouKnow}</Text>
          </View>

          <Text style={styles.section}>WHAT GOES IN THE POT</Text>
          <View style={styles.chips}>
            {dish.correctIngredients.map((id) => (
              <View key={id} style={[styles.chip, { backgroundColor: tint(C.leaf, 0.8) }]}>
                <FoodIcon id={id} size={22} />
                <Text style={styles.chipText}>{ing(id).label}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.section}>IMPOSTORS YOU DODGED</Text>
          <View style={styles.chips}>
            {dish.wrongIngredients.slice(0, 6).map((id) => (
              <View key={id} style={[styles.chip, { backgroundColor: tint(C.chili, 0.82) }]}>
                <FoodIcon id={id} size={22} />
                <Text style={[styles.chipText, { textDecorationLine: 'line-through' }]}>{ing(id).label}</Text>
              </View>
            ))}
          </View>
        </Chunky>

        <View style={{ gap: 12, marginTop: 18 }}>
          {next ? (
            <ChunkyButton
              label={`NEXT: ${next.name.toUpperCase()}`}
              sublabel={`${next.name} kitchen unlocked`}
              color={C.palm}
              size="lg"
              icon={<Flag id={next.id} size={20} />}
              onPress={() => router.replace({ pathname: '/game', params: { countryId: next.id, dishIndex: '0' } })}
            />
          ) : (
            <ChunkyButton label="CLAIM THE THRONE" icon={<UiIcon name="crown" size={24} />} color={C.palm} size="lg" onPress={() => router.replace('/leaderboard')} />
          )}
          <ChunkyButton
            label="CHALLENGE A FRIEND"
            color={C.sky}
            icon={<UiIcon name="party" size={20} />}
            onPress={() =>
              shareText(
                `I just cooked ${dish.name} and beat ${rivalFor(country.id).name} in the ${country.name} kitchen with ${score} pts on Jollof Throne. Can you beat me?`
              )
            }
          />
          <ChunkyButton label="BACK TO MAP" color={C.paper} icon={<UiIcon name="map" size={20} />} onPress={() => router.replace('/world-map')} />
        </View>
        {FEEDBACK_URL ? (
          <Pressable onPress={() => Linking.openURL(FEEDBACK_URL)} style={styles.feedback}>
            <Text style={styles.feedbackText}>Enjoying it? Tell us what you think in 1 minute</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  feedback: { marginTop: 16, alignSelf: 'center', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, backgroundColor: 'rgba(42,26,16,0.35)' },
  feedbackText: { fontFamily: F.black, fontSize: 13, color: C.white, textDecorationLine: 'underline' },
  wrap: { alignSelf: 'center', padding: 16, paddingBottom: 36, alignItems: 'stretch' },
  starsRow: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: -2 },
  star: { fontSize: 36 },
  plateWrap: { alignSelf: 'center', marginTop: 18, alignItems: 'center' },
  dishTag: {
    marginTop: 6,
    backgroundColor: C.ink,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  dishTagText: { fontFamily: F.black, fontSize: 11, color: C.palm, letterSpacing: 1 },
  plateShadow: { position: 'absolute', top: 8, left: 0, width: 170, height: 170, borderRadius: 85, backgroundColor: C.ink },
  plate: {
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: C.white,
    borderWidth: 3,
    borderColor: C.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plateInner: {
    width: 124,
    height: 124,
    borderRadius: 62,
    backgroundColor: C.cream,
    borderWidth: 2,
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flagSticker: { position: 'absolute', right: 0, top: 0, transform: [{ rotate: '12deg' }] },
  dishName: {
    fontFamily: F.display,
    fontSize: 32,
    color: C.white,
    textAlign: 'center',
    marginTop: 14,
    textShadowColor: C.ink,
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 0,
  },
  native: { fontFamily: F.black, fontSize: 14, color: 'rgba(255,255,255,0.92)', textAlign: 'center' },
  stats: { flexDirection: 'row', gap: 10, marginTop: 16 },
  stat: { alignItems: 'center', paddingVertical: 8 },
  statNum: { fontFamily: F.display, fontSize: 22, color: C.ink },
  statLbl: { fontFamily: F.black, fontSize: 9.5, color: C.muted, letterSpacing: 0.6 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  kicker: { fontFamily: F.black, fontSize: 11, color: C.leafDark, letterSpacing: 0.8 },
  cardTitle: { fontFamily: F.display, fontSize: 24, color: C.ink, marginTop: 6 },
  body: { fontFamily: F.bold, fontSize: 15, color: C.inkSoft, lineHeight: 21, marginTop: 4 },
  dyk: { marginTop: 12, borderRadius: R.m, borderWidth: 2, borderColor: C.ink, padding: 12 },
  dykLbl: { fontFamily: F.black, fontSize: 11, color: C.ink, letterSpacing: 0.8 },
  dykText: { fontFamily: F.heavy, fontSize: 14, color: C.ink, lineHeight: 19, marginTop: 3 },
  section: { fontFamily: F.black, fontSize: 11, color: C.muted, letterSpacing: 1, marginTop: 16, marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: R.pill,
    borderWidth: 1.5,
    borderColor: C.ink,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  chipText: { fontFamily: F.heavy, fontSize: 12, color: C.ink },
});
