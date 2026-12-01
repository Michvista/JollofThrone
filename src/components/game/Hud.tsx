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
import { FoodIcon } from '../art/FoodIcon';
import { UiIcon, ChefAvatar, ChefLook } from '../art/UiIcon';
import { FinishedDish } from '../kit/FinishedDish';

const ing = (id: string) => MASTER_INGREDIENTS[id] ?? { id, emoji: '', label: id };

/* ---------- Timer + score ---------- */
export const TimerPill: React.FC<{ seconds: number }> = ({ seconds }) => {
  const urgent = seconds <= 10;
  return (
    <Chunky color={urgent ? C.chili : C.paper} depth={3} radius={R.pill} innerStyle={styles.pill}>
      <UiIcon name="timer" size={20} />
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
        <UiIcon name="star" size={20} />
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
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, flex: 1 }}>
          <UiIcon name="scroll" size={16} />
          <Text style={styles.recipeTitle} numberOfLines={1}>
            {dish.name}
          </Text>
        </View>
        <Text style={[styles.recipeCount, { color: shade(color, 0.1) }]}>
          {got}/{signature.length}
        </Text>
      </View>
      <View style={styles.recipeRow}>
        {signature.map((id) => {
          const done = collected.includes(id);
          return (
            <View key={id} style={[styles.slot, done ? { backgroundColor: tint(color, 0.75), borderColor: C.ink } : null]}>
              <View style={!done && { opacity: 0.3 }}>
                <FoodIcon id={id} size={32} />
              </View>
              {done && (
                <View style={styles.tick}>
                  <UiIcon name="check" size={10} />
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
          <FoodIcon id={i.id} size={38} />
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
export const BonusBanner: React.FC<{ bannerKey?: number; text?: string; color?: string; icon?: string }> = ({ bannerKey, text, color, icon }) => {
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
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {icon === 'golden-pepper' ? <FoodIcon id="golden-pepper" size={30} /> : icon ? <UiIcon name={icon} size={28} /> : null}
          <Text style={[styles.bannerText, color === '#E5432D' || color === '#22A06B' ? { color: C.white } : null]}>{text}</Text>
        </View>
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
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
            <FoodIcon id="golden-pepper" size={16} />
            <Text style={styles.rushText}>x1.5</Text>
          </View>
        </Chunky>
      )}
    </View>
  );
};

/* ---------- Rival ---------- */
export const RivalCard: React.FC<{ fill: number; name: string; look: ChefLook; color: string; rushing?: boolean }> = ({
  fill,
  name,
  look,
  color,
  rushing,
}) => (
  <View style={{ alignItems: 'center', width: 104 }}>
    {rushing && (
      <View style={styles.rushTag}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
          <UiIcon name="flame" size={11} color={C.palm} />
          <Text style={styles.rushTagText}>FRENZY</Text>
        </View>
      </View>
    )}
    <Pot size={84} fill={fill} color={color} fire steam={!!rushing} shake={rushing} metal="enamel" enamelColor={rushing ? C.chili : C.sky} />
    <Chunky color={C.paper} depth={3} radius={R.s} style={{ marginTop: -4 }} innerStyle={styles.rival}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
        <ChefAvatar look={look} size={18} />
        <Text style={styles.rivalName} numberOfLines={1}>
          {name}
        </Text>
      </View>
      <View style={styles.bar}>
        <View style={[styles.barFill, { width: `${Math.round(fill)}%`, backgroundColor: C.chili }]} />
      </View>
      <Text style={styles.rivalPct}>{Math.round(fill)}%</Text>
    </Chunky>
  </View>
);

/* ---------- Kitchen Rush: lives + orders ---------- */
export const LivesPill: React.FC<{ lives: number; max?: number }> = ({ lives, max = 3 }) => (
  <Chunky color={C.paper} depth={3} radius={R.pill} innerStyle={styles.pill}>
    {Array.from({ length: max }).map((_, i) => (
      <View key={i} style={i >= lives && { opacity: 0.2 }}>
        <UiIcon name="heart" size={18} />
      </View>
    ))}
  </Chunky>
);

export const OrderCard: React.FC<{ orders: number; elapsed: number; lives: number }> = ({ orders, elapsed, lives }) => (
  <View style={{ alignItems: 'center', width: 104 }}>
    <Chunky color={C.palm} depth={4} radius={R.m} innerStyle={{ alignItems: 'center', paddingVertical: 8, width: 100 }}>
      <View style={{ flexDirection: 'row', gap: 2, marginBottom: 2 }}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={i >= lives && { opacity: 0.2 }}>
            <UiIcon name="heart" size={18} />
          </View>
        ))}
      </View>
      <Text style={styles.comboLbl}>ORDERS SERVED</Text>
      <Text style={[styles.comboNum, { fontSize: 30, lineHeight: 34 }]}>{orders}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
        <UiIcon name="timer" size={12} />
        <Text style={styles.comboLbl}>
          {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}
        </Text>
      </View>
    </Chunky>
  </View>
);

/* ---------- Versus: the score to beat ---------- */
export const TargetCard: React.FC<{ name: string; target?: number; score: number }> = ({ name, target, score }) => (
  <View style={{ alignItems: 'center', width: 104 }}>
    <Chunky color={target !== undefined && score > target ? C.leaf : C.paper} depth={4} radius={R.m} innerStyle={{ alignItems: 'center', paddingVertical: 8, width: 100 }}>
      <Text style={[styles.comboLbl, target !== undefined && score > target && { color: C.white }]} numberOfLines={1}>
        {target !== undefined ? `BEAT ${name.toUpperCase()}` : 'SET THE SCORE'}
      </Text>
      <Text style={[styles.comboNum, { fontSize: 24 }, target !== undefined && score > target && { color: C.white }]}>
        {target !== undefined ? target.toLocaleString() : '—'}
      </Text>
      {target !== undefined && (
        <View style={[styles.bar, { width: 84 }]}>
          <View style={[styles.barFill, { width: `${Math.min(100, (score / Math.max(1, target)) * 100)}%`, backgroundColor: C.leaf }]} />
        </View>
      )}
    </Chunky>
  </View>
);

/* ---------- Intro / order ticket ---------- */
export const IntroCard: React.FC<{
  country: Country;
  dish: Dish;
  signature: string[];
  rival: { name: string; look: ChefLook; taunt: string };
  onStart: () => void;
  mode?: 'campaign' | 'daily' | 'rush' | 'versus';
  dailyNo?: number;
  /** versus: custom ticket heading + who you're up against */
  kicker?: string;
  opponent?: { title: string; subtitle: string };
}> = ({ country, dish, signature, rival, onStart, mode = 'campaign', dailyNo, kicker, opponent }) => {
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
              <Text style={styles.ticketKicker}>
                {kicker ?? (mode === 'daily' ? `DAILY CHALLENGE #${dailyNo}` : mode === 'rush' ? 'KITCHEN RUSH · FIRST ORDER' : 'TODAY’S ORDER')} ·{' '}
                {country.name.toUpperCase()}
              </Text>
            </View>
            <Text style={styles.ticketDish}>{dish.name}</Text>
            {dish.nativeName ? <Text style={styles.ticketNative}>“{dish.nativeName}”</Text> : null}
          </View>
          <Text style={styles.ticketLabel}>SIGNATURE INGREDIENTS</Text>
          <View style={styles.ticketIngs}>
            {signature.map((id) => (
              <View key={id} style={styles.ticketIng}>
                <FoodIcon id={id} size={28} />
                <Text style={styles.ticketIngText} numberOfLines={2}>
                  {ing(id).label}
                </Text>
              </View>
            ))}
          </View>
          <View style={styles.rules}>
            {(mode === 'versus'
              ? [
                  ['tap', 'Same dish, same ingredients, same order for both players'],
                  ['ban', 'Impostors cost −5% of your pot'],
                  ['timer', 'Fill the pot before the bell: +15 pts per second left'],
                  ['quiz', 'Answer the Kitchen Quiz for +10%'],
                ]
              : mode === 'rush'
              ? [
                  ['tap', 'Fill the pot to serve the order, then a new one arrives'],
                  ['heart', 'You have 3 lives. Each impostor tapped costs one'],
                  ['timer', 'Each order has a time limit. Too slow costs a life'],
                  ['flame', 'Every order served makes the kitchen faster'],
                  ['golden', 'Golden pepper = SPICE RUSH (x1.5 fill)'],
                ]
              : [
                  ['tap', 'Tap the ingredients that belong in the pot'],
                  ['ban', 'Impostors cost −5% and feed your rival'],
                  ['down', 'Let a real ingredient drop? The rival grabs it'],
                  ['golden', 'Golden pepper = SPICE RUSH (x1.5 fill)'],
                  [
                    'quiz',
                    mode === 'daily'
                      ? 'Same dish & ingredients for everyone today. Your first try counts!'
                      : 'Answer the Kitchen Quiz mid-round for a boost',
                  ],
                ]
            ).map(([icon, text]) => (
              <View key={icon} style={styles.ruleRow}>
                {icon === 'golden' ? <FoodIcon id="golden-pepper" size={18} /> : <UiIcon name={icon} size={18} />}
                <Text style={styles.rule}>{text}</Text>
              </View>
            ))}
          </View>
          {opponent ? (
            <View style={[styles.vsRow, { backgroundColor: tint(C.plum, 0.82) }]}>
              <UiIcon name="trophy" size={44} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.vsName, { color: C.plum }]}>{opponent.title}</Text>
                <Text style={styles.vsTaunt}>{opponent.subtitle}</Text>
              </View>
            </View>
          ) : mode === 'rush' ? (
            <View style={[styles.vsRow, { backgroundColor: tint(C.palm, 0.7) }]}>
              <UiIcon name="trophy" size={44} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.vsName, { color: C.ink }]}>How long can you last?</Text>
                <Text style={styles.vsTaunt}>Orders come from all 16 kitchens.</Text>
              </View>
            </View>
          ) : (
            <View style={styles.vsRow}>
              <ChefAvatar look={rival.look} size={50} />
              <View style={{ flex: 1 }}>
                <Text style={styles.vsName}>VS {rival.name}</Text>
                <Text style={styles.vsTaunt}>“{rival.taunt}”</Text>
              </View>
            </View>
          )}
          <ChunkyButton label="LIGHT THE FIRE" icon={<UiIcon name="flame" size={24} />} color={C.leaf} size="lg" onPress={() => setCount(3)} />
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
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <UiIcon name="quiz" size={18} />
              <Text style={styles.quizTagText}>KITCHEN QUIZ · +10% IF RIGHT</Text>
            </View>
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
                  accessibilityRole="button"
                  accessibilityLabel={`Answer: ${o.label}`}
                  onPress={() => {
                    setPicked(i);
                    setRight(onAnswer(i));
                  }}
                >
                  {({ pressed }) => (
                    <Chunky color={bg} depth={4} radius={R.m} pressed={pressed} innerStyle={styles.opt}>
                      {o.flagId ? (
                        <Flag id={o.flagId} size={20} />
                      ) : o.ingredientId ? (
                        <FoodIcon id={o.ingredientId} size={30} />
                      ) : o.dish ? (
                        <FinishedDish dish={o.dish} color={o.color ?? C.jollof} size={46} still />
                      ) : null}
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
                {right ? 'Correct! Pot +10%' : 'Not quite. Rival gains ground!'}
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
  bannerText: { fontFamily: F.display, fontSize: 20, color: C.ink, flexShrink: 1, maxWidth: 260 },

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
  rule: { fontFamily: F.bold, fontSize: 13, color: C.inkSoft, flex: 1 },
  ruleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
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

/* ---------- Live Match: your friend's pot, live ---------- */
export const LiveOpponentCard: React.FC<{
  name: string;
  fill: number;
  score: number;
  combo: number;
  online: boolean;
  color: string;
}> = ({ name, fill, score, combo, online, color }) => (
  <View style={{ alignItems: 'center', width: 104 }}>
    {combo >= 3 && (
      <View style={styles.rushTag}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
          <UiIcon name="flame" size={11} color={C.palm} />
          <Text style={styles.rushTagText}>x{combo}</Text>
        </View>
      </View>
    )}
    <Pot size={84} fill={fill} color={color} fire steam={fill > 5} metal="enamel" enamelColor={C.chili} />
    <Chunky color={C.paper} depth={3} radius={R.s} style={{ marginTop: -4 }} innerStyle={styles.rival}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: online ? C.leaf : C.muted, borderWidth: 1, borderColor: C.ink }} />
        <Text style={styles.rivalName} numberOfLines={1}>
          {name}
        </Text>
      </View>
      <View style={styles.bar}>
        <View style={[styles.barFill, { width: `${Math.round(fill)}%`, backgroundColor: C.chili }]} />
      </View>
      <Text style={styles.rivalPct}>
        {Math.round(fill)}% · {score}
      </Text>
    </Chunky>
  </View>
);
