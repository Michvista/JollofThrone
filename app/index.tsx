import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, Easing, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Linking } from 'react-native';
import { FEEDBACK_URL } from '../src/config';
import { SafeScreen } from '../src/components/layout/SafeScreen';
import { Sunburst } from '../src/components/kit/Backdrops';
import { Chunky, ChunkyButton, IconBubble } from '../src/components/kit/Chunky';
import { OutlineTitle } from '../src/components/kit/OutlineTitle';
import { Pot } from '../src/components/kit/Pot';
import { HowToPlay } from '../src/components/game/HowToPlay';
import { Flag } from '../src/components/kit/Flag';
import { ALL_COUNTRIES } from '../src/data/countries';
import { useBestScores } from '../src/hooks/storage/useBestScores';
import { useCookbook } from '../src/hooks/storage/useCookbook';
import { C, F, R } from '../src/theme';
import { FoodIcon } from '../src/components/art/FoodIcon';
import { UiIcon, ChefAvatar } from '../src/components/art/UiIcon';
import { useScreen } from '../src/hooks/useScreen';

const Floater: React.FC<{ food: string; x: number; y: number; delay: number; rot: number; size?: number }> = ({
  food,
  x,
  y,
  delay,
  rot,
  size = 54,
}) => {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(t, { toValue: 1, duration: 1400, delay, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(t, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    a.start();
    return () => a.stop();
  }, [t, delay]);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: [
          { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -10] }) },
          { rotate: t.interpolate({ inputRange: [0, 1], outputRange: [`${rot}deg`, `${-rot}deg`] }) },
        ],
      }}
    >
      <Chunky color={C.white} depth={4} radius={size / 2} innerStyle={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <FoodIcon id={food} size={size * 0.78} />
      </Chunky>
    </Animated.View>
  );
};

export default function HomeScreen() {
  const router = useRouter();
  const [help, setHelp] = useState(false);
  const { width, height } = useScreen();
  const { scores } = useBestScores();
  const { recipes } = useCookbook();
  const w = Math.min(width, 480);
  const compact = height < 760;
  const conquered = new Set(scores.filter((s) => s.won).map((s) => s.countryId)).size;

  const fact = useMemo(() => {
    const all = ALL_COUNTRIES.flatMap((c) => c.dishes.map((d) => ({ c, d })));
    const day = Math.floor(Date.now() / 86400000);
    return all[day % all.length];
  }, []);

  const bob = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(bob, { toValue: 1, friction: 5, tension: 50, useNativeDriver: true }).start();
  }, [bob]);

  const potSize = compact ? 170 : 210;

  return (
    <SafeScreen backgroundColor={C.jollof}>
      <Sunburst color={C.jollof} cy={0.33} />
      <ScrollView contentContainerStyle={[styles.wrap, { width: w }]} showsVerticalScrollIndicator={false} bounces={false}>
        <View style={styles.topRow}>
          <Chunky color={C.paper} depth={3} radius={R.pill} innerStyle={styles.stat}>
            <UiIcon name="crown" size={18} />
            <Text style={styles.statText}>{conquered}/16</Text>
          </Chunky>
          <Chunky color={C.paper} depth={3} radius={R.pill} innerStyle={styles.stat}>
            <UiIcon name="book" size={18} />
            <Text style={styles.statText}>{recipes.length}/32</Text>
          </Chunky>
          <View style={{ flex: 1 }} />
          <IconBubble label="Ranks" size={42} color={C.palm} onPress={() => router.push('/leaderboard')}>
            <UiIcon name="trophy" size={24} />
          </IconBubble>
        </View>

        <View style={styles.kickerWrap}>
          <Chunky color={C.chili} depth={3} radius={R.s} innerStyle={styles.kicker}>
            <Text style={styles.kickerText}>WEST AFRICA KITCHEN WARS</Text>
          </Chunky>
        </View>

        <View style={styles.titles}>
          <OutlineTitle text="JOLLOF" size={compact ? 62 : 72} color={C.palm} width={w - 24} rotate={-3} />
          <View style={{ marginTop: compact ? -18 : -22 }}>
            <OutlineTitle text="THRONE" size={compact ? 52 : 60} color={C.white} width={w - 24} rotate={-3} />
          </View>
        </View>

        <Animated.View style={[styles.hero, { height: potSize * 1.05, transform: [{ scale: bob }] }]}>
          <Floater food="tomato" x={w * 0.06} y={6} delay={0} rot={-10} />
          <Floater food="habanero" x={w * 0.76} y={0} delay={300} rot={12} size={50} />
          <Floater food="onion" x={w * 0.03} y={potSize * 0.62} delay={600} rot={8} size={46} />
          <Floater food="chicken" x={w * 0.8} y={potSize * 0.58} delay={900} rot={-8} size={48} />
          <View style={{ marginTop: potSize * 0.14 }}>
            <Pot size={potSize} fill={78} color="#D9481C" crown />
          </View>
        </Animated.View>

        <View style={styles.actions}>
          <ChunkyButton
            label="PLAY"
            sublabel="16 KITCHENS · 32 DISHES"
            color={C.leaf}
            size="lg"
            icon={<UiIcon name="flame" size={30} />}
            onPress={() => router.push('/world-map')}
          />
          <View style={styles.row}>
            <ChunkyButton
              label="How to play"
              color={C.sky}
              size="sm"
              style={{ flex: 1 }}
              icon={<UiIcon name="quiz" size={20} />}
              onPress={() => setHelp(true)}
            />
            <ChunkyButton
              label="Cookbook"
              color={C.palm}
              size="sm"
              style={{ flex: 1 }}
              icon={<UiIcon name="book" size={20} />}
              onPress={() => router.push('/cookbook')}
            />
          </View>
        </View>

        <Chunky color={C.paper} depth={5} radius={R.xl} style={{ marginTop: 18 }} innerStyle={styles.factCard}>
          <View style={styles.factHead}>
            <View style={styles.factBadge}>
              <UiIcon name="bulb" size={22} />
            </View>
            <Text style={styles.factKicker}>FACT OF THE DAY</Text>
            <View style={{ flex: 1 }} />
            <Flag id={fact.c.id} size={16} radius={3} />
          </View>
          <Text style={styles.factTitle}>
            {fact.d.cultureCard.title}
          </Text>
          <Text style={styles.factBody}>{fact.d.cultureCard.didYouKnow}</Text>
        </Chunky>

        <HowToPlay visible={help} onClose={() => setHelp(false)} />

        <View style={styles.footerRow}>
          <Text style={styles.footer}>Made with love for West African kitchens</Text>
          <UiIcon name="heart" size={14} />
        </View>
        {FEEDBACK_URL ? (
          <Text style={[styles.footer, { textDecorationLine: 'underline', marginTop: 8 }]} onPress={() => Linking.openURL(FEEDBACK_URL)}>
            Playtesting? Share your feedback
          </Text>
        ) : null}
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 28 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stat: { paddingHorizontal: 12, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 6 },
  statText: { fontFamily: F.display, fontSize: 15, color: C.ink },
  kickerWrap: { alignItems: 'center', marginTop: 14, transform: [{ rotate: '-3deg' }] },
  kicker: { paddingHorizontal: 12, paddingVertical: 5 },
  kickerText: { fontFamily: F.black, fontSize: 12, color: C.white, letterSpacing: 1.6 },
  titles: { alignItems: 'center', marginTop: 4 },
  hero: { alignItems: 'center', justifyContent: 'flex-start', marginTop: 4 },
  actions: { gap: 14, marginTop: 10 },
  row: { flexDirection: 'row', gap: 12 },
  factCard: { padding: 16 },
  factHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  factBadge: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: C.creamDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  factKicker: { fontFamily: F.black, fontSize: 12, color: C.muted, letterSpacing: 1 },
  factTitle: { fontFamily: F.display, fontSize: 21, color: C.ink, marginTop: 10 },
  factBody: { fontFamily: F.bold, fontSize: 15, color: C.inkSoft, lineHeight: 21, marginTop: 4 },
  footer: { fontFamily: F.heavy, fontSize: 12, color: 'rgba(42,26,16,0.7)', textAlign: 'center' },
  footerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 18 },
});
