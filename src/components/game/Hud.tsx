import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, Easing, Pressable } from 'react-native';
import { Chunky, ChunkyButton } from '../kit/Chunky';
import { Pot } from '../kit/Pot';
import { Flag } from '../kit/Flag';
import { C, F, R, tint, shade } from '../../theme';
import { MASTER_INGREDIENTS } from '../../data/ingredients/master-ingredients';
import { factFor } from '../../data/lore/ingredientFacts';
import { TriviaQuestion } from '../../data/lore/trivia';
import { Country, Dish } from '../../types/Country';

const ing = (id: string) => MASTER_INGREDIENTS[id] ?? { id, emoji: '🍲', label: id };

/* ---------- Timer + score ---------- */
export const TimerPill: React.FC<{ seconds: number }> = ({ seconds }) => {
  const urgent = seconds <= 10;
  return (
    <Chunky color={urgent ? C.chili : C.paper} depth={3} radius={R.pill} innerStyle={styles.pill}>
      <Text style={styles.pillIcon}>⏱️</Text>
      <Text style={[styles.pillNum, urgent && { color: C.white }]}>
        {Math.floor(Math.max(0, seconds) / 60)}:{String(Math.max(0, seconds) % 60).padStart(2, '0')}
      </Text>
    </Chunky>
  );
};

export const ScorePill: React.FC<{ score: number }> = ({ score }) => {
  const bump = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    bump.setValue(1.25);
    Animated.spring(bump, { toValue: 1, friction: 4, useNativeDriver: true }).start();
  }, [score, bump]);
  return (
    <Animated.View style={{ transform: [{ scale: bump }] }}>
      <Chunky color={C.palm} depth={3} radius={R.pill} innerStyle={styles.pill}>
        <Text style={styles.pillIcon}>⭐</Text>
        <Text style={styles.pillNum}>{score}</Text>
      </Chunky>
    </Animated.View>
  );
};

/* ---------- Recipe card: signature ingredients to collect ---------- */
export const RecipeStrip: React.FC<{ signature: string[]; collected: string[]; dish: Dish; color: string }> = ({
  signature,
  collected,
  dish,
  color,
}) => {
  const got = signature.filter((s) => collected.includes(s)).length;
  return (
    <Chunky color={C.paper} depth={4} radius={R.m} innerStyle={styles.recipe}>
      <View style={styles.recipeHead}>
        <Text style={styles.recipeTitle} numberOfLines={1}>
          📜 {dish.name}
        </Text>
        <Text style={[styles.recipeCount, { color: shade(color, 0.1) }]}>
          {got}/{signature.length}
        </Text>
      </View>
      <View style={styles.recipeRow}>
        {signature.map((id) => {
          const done = collected.includes(id);
          return (
            <View key={id} style={[styles.slot, done ? { backgroundColor: tint(color, 0.75), borderColor: C.ink } : null]}>
              <Text style={[styles.slotEmoji, !done && { opacity: 0.28 }]}>{ing(id).emoji}</Text>
              {done && (
                <View style={styles.tick}>
                  <Text style={styles.tickText}>✓</Text>
                </View>
              )}
            </View>
          );
        })}
      </View>
    </Chunky>
  );
};

/* ---------- Fact toast ---------- */
export const FactToast: React.FC<{ factKey?: number; ingredientId?: string }> = ({ factKey, ingredientId }) => {
  const y = useRef(new Animated.Value(-160)).current;
  const [shown, setShown] = useState<string | undefined>(ingredientId);
  useEffect(() => {
    if (!factKey || !ingredientId) return;
    setShown(ingredientId);
    y.setValue(-160);
    const a = Animated.sequence([
      Animated.spring(y, { toValue: 0, friction: 7, useNativeDriver: true }),
      Animated.delay(2600),
      Animated.timing(y, { toValue: -160, duration: 250, useNativeDriver: true }),
    ]);
    a.start();
    return () => a.stop();
  }, [factKey, ingredientId, y]);
  if (!shown) return null;
  const i = ing(shown);
  return (
    <Animated.View pointerEvents="none" style={[styles.toastWrap, { transform: [{ translateY: y }] }]}>
      <Chunky color={C.paper} depth={4} radius={R.m} innerStyle={styles.toast}>
        <View style={styles.toastEmoji}>
          <Text style={{ fontSize: 26 }}>{i.emoji}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.toastKicker}>FACT UNLOCKED · {i.label.toUpperCase()}</Text>
          <Text style={styles.toastBody}>{factFor(i.id, i.label, i.nativeName)}</Text>
        </View>
      </Chunky>
    </Animated.View>
  );
};

/* ---------- Banner (spice rush / signature) ---------- */
export const BonusBanner: React.FC<{ bannerKey?: number; text?: string; color?: string }> = ({ bannerKey, text, color }) => {
  const s = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!bannerKey) return;
    s.setValue(0);
    Animated.sequence([
      Animated.spring(s, { toValue: 1, friction: 4, useNativeDriver: true }),
      Animated.delay(900),
      Animated.timing(s, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start();
  }, [bannerKey, s]);
  if (!text) return null;
  return (
    <Animated.View pointerEvents="none" style={[styles.bannerWrap, { opacity: s, transform: [{ scale: s }, { rotate: '-4deg' }] }]}>
      <Chunky color={color} depth={5} radius={R.m} innerStyle={{ paddingHorizontal: 18, paddingVertical: 10 }}>
        <Text style={styles.bannerText}>{text}</Text>
      </Chunky>
    </Animated.View>
  );
};

/* ---------- Combo meter ---------- */
export const ComboBadge: React.FC<{ combo: number; rush: boolean }> = ({ combo, rush }) => {
  const s = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (combo < 2) return;
    s.setValue(1.4);
    Animated.spring(s, { toValue: 1, friction: 3, useNativeDriver: true }).start();
  }, [combo, s]);
  const hot = combo >= 3;
  return (
    <View style={{ alignItems: 'center', gap: 6 }}>
      <Animated.View style={{ transform: [{ scale: s }, { rotate: '-6deg' }] }}>
        <Chunky color={hot ? C.chili : C.paper} depth={4} radius={R.m} innerStyle={styles.combo}>
          <Text style={[styles.comboNum, hot && { color: C.white }]}>x{Math.max(0, combo)}</Text>
          <Text style={[styles.comboLbl, hot && { color: C.white }]}>{hot ? 'ON FIRE' : 'COMBO'}</Text>
        </Chunky>
      </Animated.View>
      {rush && (
        <Chunky color={C.palm} depth={3} radius={R.pill} innerStyle={{ paddingHorizontal: 8, paddingVertical: 2 }}>
          <Text style={styles.rushText}>🌶️ x1.5</Text>
        </Chunky>
      )}
    </View>
  );
};

/* ---------- Rival ---------- */
export const RivalCard: React.FC<{ fill: number; name: string; emoji: string; color: string; rushing?: boolean }> = ({
  fill,
  name,
  emoji,
  color,
  rushing,
}) => (
  <View style={{ alignItems: 'center', width: 104 }}>
    {rushing && (
      <View style={styles.rushTag}>
        <Text style={styles.rushTagText}>🔥 FRENZY</Text>
      </View>
    )}
    <Pot size={84} fill={fill} color={color} fire steam={!!rushing} shake={rushing} metal="enamel" enamelColor={rushing ? C.chili : C.sky} />
    <Chunky color={C.paper} depth={3} radius={R.s} style={{ marginTop: -4 }} innerStyle={styles.rival}>
      <Text style={styles.rivalName} numberOfLines={1}>
        {emoji} {name}
      </Text>
      <View style={styles.bar}>
        <View style={[styles.barFill, { width: `${Math.round(fill)}%`, backgroundColor: C.chili }]} />
      </View>
      <Text style={styles.rivalPct}>{Math.round(fill)}%</Text>
    </Chunky>
  </View>
);

/* ---------- Intro / order ticket ---------- */
export const IntroCard: React.FC<{
  country: Country;
  dish: Dish;
  signature: string[];
  rival: { name: string; emoji: string; taunt: string };
  onStart: () => void;
}> = ({ country, dish, signature, rival, onStart }) => {
  const [count, setCount] = useState<number | null>(null);
  const pop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(pop, { toValue: 1, friction: 6, useNativeDriver: true }).start();
  }, [pop]);
  useEffect(() => {
    if (count === null) return;
    if (count === 0) {
      onStart();
      return;
    }
    const t = setTimeout(() => setCount(count - 1), 650);
    return () => clearTimeout(t);
  }, [count, onStart]);

  if (count !== null) {
    return (
      <View style={styles.overlay}>
        <Text key={count} style={styles.countdown}>
          {count}
        </Text>
      </View>
    );
  }
  return (
    <View style={styles.overlay}>
      <Animated.View style={{ width: '100%', maxWidth: 380, transform: [{ scale: pop }] }}>
        <Chunky color={C.paper} depth={7} radius={R.xl} innerStyle={{ padding: 18 }}>
          <View style={[styles.ticketTop, { backgroundColor: country.palette.primary }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Flag id={country.id} size={14} radius={3} />
              <Text style={styles.ticketKicker}>TODAY’S ORDER · {country.name.toUpperCase()}</Text>
            </View>
            <Text style={styles.ticketDish}>{dish.name}</Text>
            {dish.nativeName ? <Text style={styles.ticketNative}>“{dish.nativeName}”</Text> : null}
          </View>
          <Text style={styles.ticketLabel}>SIGNATURE INGREDIENTS</Text>
          <View style={styles.ticketIngs}>
            {signature.map((id) => (
              <View key={id} style={styles.ticketIng}>
                <Text style={{ fontSize: 22 }}>{ing(id).emoji}</Text>
                <Text style={styles.ticketIngText} numberOfLines={2}>
                  {ing(id).label}
                </Text>
              </View>
            ))}
          </View>
          <View style={styles.rules}>
            <Text style={styles.rule}>👆 Tap the ingredients that belong in the pot</Text>
            <Text style={styles.rule}>🚫 Impostors cost −5% and feed your rival</Text>
            <Text style={styles.rule}>⬇️ Let a real ingredient drop? The rival grabs it</Text>
            <Text style={styles.rule}>🌶️ Golden pepper = SPICE RUSH (x1.5 fill)</Text>
            <Text style={styles.rule}>🧠 Answer the Kitchen Quiz mid-round for a boost</Text>
          </View>
          <View style={styles.vsRow}>
            <Text style={{ fontSize: 30 }}>{rival.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.vsName}>VS {rival.name}</Text>
              <Text style={styles.vsTaunt}>“{rival.taunt}”</Text>
            </View>
          </View>
          <ChunkyButton label="LIGHT THE FIRE" icon={<Text style={{ fontSize: 20 }}>🔥</Text>} color={C.leaf} size="lg" onPress={() => setCount(3)} />
        </Chunky>
      </Animated.View>
    </View>
  );
};

/* ---------- Kitchen Quiz ---------- */
export const TriviaCard: React.FC<{
  q: TriviaQuestion;
  onAnswer: (i: number) => boolean;
  onDone: () => void;
}> = ({ q, onAnswer, onDone }) => {
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(false);
  const pop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(pop, { toValue: 1, friction: 6, useNativeDriver: true }).start();
  }, [pop]);
  return (
    <View style={styles.overlay}>
      <Animated.View style={{ width: '100%', maxWidth: 380, transform: [{ scale: pop }] }}>
        <View style={styles.quizTag}>
          <Chunky color={C.plum} depth={4} radius={R.pill} innerStyle={{ paddingHorizontal: 14, paddingVertical: 5 }}>
            <Text style={styles.quizTagText}>🧠 KITCHEN QUIZ · +10% IF RIGHT</Text>
          </Chunky>
        </View>
        <Chunky color={C.paper} depth={7} radius={R.xl} innerStyle={{ padding: 18, paddingTop: 26 }}>
          <Text style={styles.quizQ}>{q.prompt}</Text>
          <View style={{ gap: 10, marginTop: 14 }}>
            {q.options.map((o, i) => {
              const isAns = i === q.answer;
              const bg =
                picked === null ? C.white : isAns ? C.leaf : i === picked ? C.chili : C.white;
              return (
                <Pressable
                  key={i}
                  disabled={picked !== null}
                  onPress={() => {
                    setPicked(i);
                    setRight(onAnswer(i));
                  }}
                >
                  {({ pressed }) => (
                    <Chunky color={bg} depth={4} radius={R.m} pressed={pressed} innerStyle={styles.opt}>
                      {o.flagId ? <Flag id={o.flagId} size={20} /> : <Text style={{ fontSize: 22 }}>{o.emoji}</Text>}
                      <Text style={[styles.optText, picked !== null && (isAns || i === picked) && { color: C.white }]}>{o.label}</Text>
                    </Chunky>
                  )}
                </Pressable>
              );
            })}
          </View>
          {picked !== null && (
            <View style={{ marginTop: 14, gap: 12 }}>
              <Text style={[styles.verdict, { color: right ? C.leafDark : C.chiliDark }]}>
                {right ? '✅ Correct! Pot +10%' : '❌ Not quite. Rival gains ground!'}
              </Text>
              <Text style={styles.explain}>{q.explain}</Text>
              <ChunkyButton label="BACK TO THE POT" color={C.jollof} onPress={onDone} />
            </View>
          )}
        </Chunky>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 5 },
  pillIcon: { fontSize: 15 },
  pillNum: { fontFamily: F.display, fontSize: 19, color: C.ink, fontVariant: ['tabular-nums'] },

  recipe: { paddingHorizontal: 10, paddingVertical: 7 },
  recipeHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
  recipeTitle: { fontFamily: F.black, fontSize: 13, color: C.ink, flex: 1 },
  recipeCount: { fontFamily: F.display, fontSize: 15 },
  recipeRow: { flexDirection: 'row', justifyContent: 'space-between' },
  slot: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.cream,
  },
  slotEmoji: { fontSize: 22 },
  tick: {
    position: 'absolute',
    right: -4,
    bottom: -3,
    width: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: C.leaf,
    borderWidth: 2,
    borderColor: C.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tickText: { color: C.white, fontSize: 9, fontFamily: F.black, lineHeight: 11 },

  toastWrap: { position: 'absolute', top: 8, left: 12, right: 12, zIndex: 80 },
  toast: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10 },
  toastEmoji: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: C.cream,
    borderWidth: 2,
    borderColor: C.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toastKicker: { fontFamily: F.black, fontSize: 10, color: C.jollofDark, letterSpacing: 0.6 },
  toastBody: { fontFamily: F.bold, fontSize: 13, color: C.ink, lineHeight: 17, marginTop: 1 },

  bannerWrap: { position: 'absolute', top: '38%', alignSelf: 'center', zIndex: 90 },
  bannerText: { fontFamily: F.display, fontSize: 24, color: C.ink },

  combo: { alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, minWidth: 64 },
  comboNum: { fontFamily: F.display, fontSize: 24, color: C.ink, lineHeight: 28 },
  comboLbl: { fontFamily: F.black, fontSize: 9, color: C.inkSoft, letterSpacing: 0.8 },
  rushText: { fontFamily: F.display, fontSize: 13, color: C.ink },

  rushTag: {
    position: 'absolute',
    top: -14,
    zIndex: 5,
    backgroundColor: C.chili,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: C.ink,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  rushTagText: { fontFamily: F.black, fontSize: 10, color: C.white },
  rival: { paddingHorizontal: 7, paddingVertical: 4, width: 104, alignItems: 'center' },
  rivalName: { fontFamily: F.black, fontSize: 10, color: C.ink },
  bar: { width: '100%', height: 7, borderRadius: 4, backgroundColor: C.creamDeep, marginTop: 3, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  rivalPct: { fontFamily: F.display, fontSize: 12, color: C.chiliDark, marginTop: 1 },

  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(42,26,16,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    zIndex: 200,
  },
  countdown: {
    fontFamily: F.display,
    fontSize: 150,
    color: C.palm,
    textShadowColor: C.ink,
    textShadowOffset: { width: 0, height: 8 },
    textShadowRadius: 0,
  },
  ticketTop: { borderRadius: R.m, borderWidth: 2.5, borderColor: C.ink, padding: 12, alignItems: 'center' },
  ticketKicker: { fontFamily: F.black, fontSize: 11, color: 'rgba(255,255,255,0.92)', letterSpacing: 0.8 },
  ticketDish: {
    fontFamily: F.display,
    fontSize: 28,
    color: C.white,
    textAlign: 'center',
    textShadowColor: C.ink,
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 0,
  },
  ticketNative: { fontFamily: F.heavy, fontSize: 13, color: 'rgba(255,255,255,0.9)' },
  ticketLabel: { fontFamily: F.black, fontSize: 11, color: C.muted, letterSpacing: 1, marginTop: 14, marginBottom: 6 },
  ticketIngs: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  ticketIng: {
    width: '31.5%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: C.cream,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: C.line,
    paddingHorizontal: 6,
    paddingVertical: 5,
  },
  ticketIngText: { fontFamily: F.heavy, fontSize: 10.5, color: C.ink, flex: 1, lineHeight: 12 },
  rules: { marginTop: 12, gap: 3 },
  rule: { fontFamily: F.bold, fontSize: 13, color: C.inkSoft },
  vsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 14,
    backgroundColor: tint(C.chili, 0.85),
    borderRadius: R.m,
    padding: 10,
    borderWidth: 2,
    borderColor: C.ink,
  },
  vsName: { fontFamily: F.display, fontSize: 18, color: C.chiliDark },
  vsTaunt: { fontFamily: F.bold, fontSize: 12.5, color: C.ink, fontStyle: 'italic' },

  quizTag: { alignItems: 'center', marginBottom: -16, zIndex: 2 },
  quizTagText: { fontFamily: F.display, fontSize: 14, color: C.white, letterSpacing: 0.4 },
  quizQ: { fontFamily: F.display, fontSize: 22, color: C.ink, textAlign: 'center', lineHeight: 27 },
  opt: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 11 },
  optText: { fontFamily: F.black, fontSize: 16, color: C.ink, flex: 1 },
  verdict: { fontFamily: F.display, fontSize: 19, textAlign: 'center' },
  explain: { fontFamily: F.bold, fontSize: 14, color: C.inkSoft, textAlign: 'center', lineHeight: 19 },
});
