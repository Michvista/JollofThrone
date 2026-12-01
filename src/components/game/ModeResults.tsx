import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Chunky, ChunkyButton } from '../kit/Chunky';
import { FinishedDish } from '../kit/FinishedDish';
import { UiIcon, ChefAvatar, ChefLook } from '../art/UiIcon';
import { Dish } from '../../types/Country';
import { C, F, R, tint } from '../../theme';
import { timeToNext } from '../../data/daily';
import { shareText } from '../../utils/share';

const usePop = () => {
  const pop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(pop, { toValue: 1, friction: 6, useNativeDriver: true }).start();
  }, [pop]);
  return pop;
};

const Stat: React.FC<{ n: string | number; l: string; icon: string }> = ({ n, l, icon }) => (
  <View style={styles.stat}>
    <UiIcon name={icon} size={20} />
    <Text style={styles.statNum}>{n}</Text>
    <Text style={styles.statLbl}>{l}</Text>
  </View>
);

/* ---------- Daily Challenge result ---------- */
export const DailyResult: React.FC<{
  number: number;
  dish: Dish;
  color: string;
  won: boolean;
  score: number;
  stars: number;
  streak: number;
  official: { score: number; stars: number; won: boolean } | undefined;
  isFirstTry: boolean;
  share: string;
  rival: { name: string; look: ChefLook };
  onRetry: () => void;
  onHome: () => void;
}> = (p) => {
  const pop = usePop();
  const [clock, setClock] = useState(timeToNext());
  useEffect(() => {
    const t = setInterval(() => setClock(timeToNext()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <View style={styles.overlay}>
      <Animated.View style={{ width: '100%', maxWidth: 380, transform: [{ scale: pop }] }}>
        <View style={styles.tag}>
          <Chunky color={C.chili} depth={4} radius={R.pill} innerStyle={styles.tagInner}>
            <Text style={styles.tagText}>DAILY CHALLENGE #{p.number}</Text>
          </Chunky>
        </View>
        <Chunky color={C.paper} depth={7} radius={R.xl} innerStyle={{ padding: 16, paddingTop: 24, alignItems: 'center' }}>
          {p.won ? (
            <FinishedDish dish={p.dish} color={p.color} size={190} still />
          ) : (
            <ChefAvatar look={p.rival.look} size={90} />
          )}
          <Text style={[styles.title, { color: p.won ? C.leafDark : C.chili }]}>{p.won ? 'SERVED!' : 'POT BURNT!'}</Text>
          <Text style={styles.sub}>
            {p.won ? `${p.dish.name}, done right.` : `${p.rival.name} served ${p.dish.name} first.`}
          </Text>
          <View style={styles.starsRow}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={i >= p.stars && { opacity: 0.22 }}>
                <UiIcon name="star" size={i === 1 ? 40 : 32} />
              </View>
            ))}
          </View>
          <View style={styles.stats}>
            <Stat n={p.score.toLocaleString()} l="SCORE" icon="star" />
            <Stat n={p.streak} l="DAY STREAK" icon="flame" />
          </View>
          {!p.isFirstTry && p.official && (
            <Text style={styles.note}>
              Practice round. Your official Daily score is still {p.official.score.toLocaleString()} pts.
            </Text>
          )}
          <View style={styles.cardPreview}>
            <Text style={styles.cardText}>{p.share}</Text>
          </View>
          <View style={{ width: '100%', gap: 10 }}>
            <ChunkyButton label="SHARE RESULT" color={C.leaf} icon={<UiIcon name="party" size={20} />} onPress={() => shareText(p.share)} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <ChunkyButton label="Practice" size="sm" color={C.paper} style={{ flex: 1 }} icon={<UiIcon name="repeat" size={16} />} onPress={p.onRetry} />
              <ChunkyButton label="Home" size="sm" color={C.palm} style={{ flex: 1 }} icon={<UiIcon name="back" size={14} />} onPress={p.onHome} />
            </View>
          </View>
          <Text style={styles.next}>Next dish in {clock}</Text>
        </Chunky>
      </Animated.View>
    </View>
  );
};

/* ---------- Kitchen Rush result ---------- */
export const RushResult: React.FC<{
  orders: number;
  score: number;
  elapsed: number;
  best: number;
  isNewBest: boolean;
  onRetry: () => void;
  onHome: () => void;
}> = (p) => {
  const pop = usePop();
  const msg = `I served ${p.orders} order${p.orders === 1 ? '' : 's'} (${p.score.toLocaleString()} pts) in Jollof Throne's Kitchen Rush. How long can you last?`;
  return (
    <View style={styles.overlay}>
      <Animated.View style={{ width: '100%', maxWidth: 380, transform: [{ scale: pop }] }}>
        <View style={styles.tag}>
          <Chunky color={C.plum} depth={4} radius={R.pill} innerStyle={styles.tagInner}>
            <Text style={styles.tagText}>KITCHEN RUSH</Text>
          </Chunky>
        </View>
        <Chunky color={C.paper} depth={7} radius={R.xl} innerStyle={{ padding: 18, paddingTop: 26, alignItems: 'center' }}>
          <UiIcon name="pot" size={80} />
          <Text style={[styles.title, { color: C.ink }]}>KITCHEN CLOSED</Text>
          {p.isNewBest && (
            <Chunky color={C.palm} depth={3} radius={R.pill} innerStyle={{ paddingHorizontal: 12, paddingVertical: 3 }}>
              <Text style={styles.newBest}>NEW PERSONAL BEST!</Text>
            </Chunky>
          )}
          <View style={[styles.stats, { marginTop: 12 }]}>
            <Stat n={p.orders} l="ORDERS" icon="pot" />
            <Stat n={p.score.toLocaleString()} l="SCORE" icon="star" />
            <Stat n={`${Math.floor(p.elapsed / 60)}:${String(p.elapsed % 60).padStart(2, '0')}`} l="TIME" icon="timer" />
          </View>
          <Text style={styles.note}>Best: {p.best.toLocaleString()} pts</Text>
          <View style={{ width: '100%', gap: 10, marginTop: 6 }}>
            <ChunkyButton label="GO AGAIN" color={C.jollof} icon={<UiIcon name="repeat" size={20} />} onPress={p.onRetry} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <ChunkyButton label="Share" size="sm" color={C.leaf} style={{ flex: 1 }} icon={<UiIcon name="party" size={16} />} onPress={() => shareText(msg)} />
              <ChunkyButton label="Home" size="sm" color={C.paper} style={{ flex: 1 }} icon={<UiIcon name="back" size={14} />} onPress={p.onHome} />
            </View>
          </View>
        </Chunky>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(42,26,16,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    zIndex: 300,
  },
  tag: { alignItems: 'center', marginBottom: -16, zIndex: 2 },
  tagInner: { paddingHorizontal: 14, paddingVertical: 5 },
  tagText: { fontFamily: F.display, fontSize: 15, color: C.white, letterSpacing: 0.5 },
  title: { fontFamily: F.display, fontSize: 32, marginTop: 4 },
  sub: { fontFamily: F.bold, fontSize: 13.5, color: C.inkSoft, textAlign: 'center' },
  starsRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, marginVertical: 8 },
  stats: { flexDirection: 'row', gap: 8, alignSelf: 'stretch' },
  stat: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: C.cream,
    borderRadius: R.m,
    borderWidth: 2,
    borderColor: C.line,
    paddingVertical: 6,
  },
  statNum: { fontFamily: F.display, fontSize: 22, color: C.ink },
  statLbl: { fontFamily: F.black, fontSize: 9.5, color: C.muted, letterSpacing: 0.6 },
  note: { fontFamily: F.bold, fontSize: 12.5, color: C.inkSoft, textAlign: 'center', marginTop: 8 },
  cardPreview: {
    alignSelf: 'stretch',
    marginVertical: 12,
    backgroundColor: tint(C.leaf, 0.85),
    borderRadius: R.m,
    borderWidth: 2,
    borderColor: C.ink,
    borderStyle: 'dashed',
    padding: 10,
  },
  cardText: { fontFamily: F.heavy, fontSize: 13, color: C.ink, lineHeight: 19 },
  next: { fontFamily: F.black, fontSize: 12, color: C.muted, marginTop: 12, letterSpacing: 0.5 },
  newBest: { fontFamily: F.display, fontSize: 14, color: C.ink },
  series: { fontFamily: F.display, fontSize: 17, color: C.plum, marginTop: 10 },
  bigScore: { fontFamily: F.display, fontSize: 56, color: C.jollofDark, marginTop: 4 },
  winner: { backgroundColor: tint(C.palm, 0.55), borderColor: C.ink },
});

/* ---------- Play a Friend result ---------- */
export type VersusTurn = '1' | '2' | 'host' | 'link';

export const VersusResult: React.FC<{
  turn: VersusTurn;
  me: string;
  opponent: string;
  myScore: number;
  target?: number;
  dishName: string;
  potFull: boolean;
  onPass: () => void;
  onShare: () => void;
  onRematch: () => void;
  onHome: () => void;
}> = (p) => {
  const pop = usePop();
  const decided = p.target !== undefined;
  const iWin = decided && p.myScore > (p.target ?? 0);
  const tie = decided && p.myScore === p.target;
  const headline =
    p.turn === '1'
      ? `${p.me} scored`
      : p.turn === 'host'
      ? 'Your score to beat'
      : tie
      ? 'It’s a tie!'
      : p.turn === '2'
      ? `${iWin ? p.me : p.opponent} wins!`
      : iWin
      ? `You beat ${p.opponent}!`
      : `${p.opponent} wins this one`;
  return (
    <View style={styles.overlay}>
      <Animated.View style={{ width: '100%', maxWidth: 380, transform: [{ scale: pop }] }}>
        <View style={styles.tag}>
          <Chunky color={C.plum} depth={4} radius={R.pill} innerStyle={styles.tagInner}>
            <Text style={styles.tagText}>{p.turn === '1' || p.turn === '2' ? 'PASS & PLAY' : 'FRIEND CHALLENGE'}</Text>
          </Chunky>
        </View>
        <Chunky color={C.paper} depth={7} radius={R.xl} innerStyle={{ padding: 18, paddingTop: 26, alignItems: 'center' }}>
          <UiIcon name={decided ? (iWin || tie ? 'crown' : 'trophy') : 'star'} size={64} />
          <Text style={[styles.title, { color: C.ink, textAlign: 'center', fontSize: 28 }]}>{headline}</Text>
          {!decided && <Text style={styles.bigScore}>{p.myScore.toLocaleString()}</Text>}
          {decided && (
            <View style={[styles.stats, { marginTop: 12 }]}>
              <View style={[styles.stat, iWin && styles.winner]}>
                <Text style={styles.statLbl}>{p.me.toUpperCase()}</Text>
                <Text style={styles.statNum}>{p.myScore.toLocaleString()}</Text>
              </View>
              <View style={[styles.stat, !iWin && !tie && styles.winner]}>
                <Text style={styles.statLbl}>{p.opponent.toUpperCase()}</Text>
                <Text style={styles.statNum}>{(p.target ?? 0).toLocaleString()}</Text>
              </View>
            </View>
          )}
          <Text style={styles.note}>
            {p.dishName}
            {p.potFull ? ' · pot full before the bell (+time bonus)' : ''}
          </Text>
          <View style={{ width: '100%', gap: 10, marginTop: 12 }}>
            {p.turn === '1' && (
              <ChunkyButton label={`PASS TO ${p.opponent.toUpperCase()}`} color={C.leaf} size="lg" icon={<UiIcon name="vibrate" size={22} />} onPress={p.onPass} />
            )}
            {p.turn === 'host' && (
              <ChunkyButton label="SEND CHALLENGE" sublabel="WhatsApp or any app" color={C.leaf} size="lg" icon={<UiIcon name="party" size={22} />} onPress={p.onShare} />
            )}
            {p.turn === 'link' && (
              <ChunkyButton label="CHALLENGE BACK" color={C.leaf} size="lg" icon={<UiIcon name="party" size={22} />} onPress={p.onShare} />
            )}
            {p.turn === '2' && <ChunkyButton label="REMATCH (NEW DISH)" color={C.jollof} icon={<UiIcon name="repeat" size={20} />} onPress={p.onRematch} />}
            <ChunkyButton label="Home" size="sm" color={C.paper} icon={<UiIcon name="back" size={14} />} onPress={p.onHome} />
          </View>
          {p.turn === '1' && <Text style={styles.next}>No peeking at the ingredients, {p.opponent}!</Text>}
        </Chunky>
      </Animated.View>
    </View>
  );
};

/* ---------- Live Match result ---------- */
export const LiveResult: React.FC<{
  me: string;
  opponent: string;
  outcome: 'win' | 'lose' | 'draw' | 'waiting' | 'forfeit';
  myScore: number;
  myFill: number;
  oppScore?: number;
  oppFill?: number;
  series: { me: number; opp: number };
  dishName: string;
  isHost: boolean;
  meReady: boolean;
  oppReady: boolean;
  opponentOnline: boolean;
  onRematch: () => void;
  onLeave: () => void;
  onRecord: () => void;
}> = (p) => {
  const pop = usePop();
  const head =
    p.outcome === 'waiting'
      ? `Waiting for ${p.opponent}…`
      : p.outcome === 'forfeit'
      ? `${p.opponent} left. You win!`
      : p.outcome === 'draw'
      ? 'It’s a draw!'
      : p.outcome === 'win'
      ? 'You win!'
      : `${p.opponent} wins!`;
  return (
    <View style={styles.overlay}>
      <Animated.View style={{ width: '100%', maxWidth: 380, transform: [{ scale: pop }] }}>
        <View style={styles.tag}>
          <Chunky color={C.chili} depth={4} radius={R.pill} innerStyle={styles.tagInner}>
            <Text style={styles.tagText}>LIVE MATCH</Text>
          </Chunky>
        </View>
        <Chunky color={C.paper} depth={7} radius={R.xl} innerStyle={{ padding: 18, paddingTop: 26, alignItems: 'center' }}>
          <UiIcon name={p.outcome === 'win' || p.outcome === 'forfeit' ? 'crown' : p.outcome === 'waiting' ? 'timer' : 'trophy'} size={60} />
          <Text style={[styles.title, { color: C.ink, textAlign: 'center', fontSize: 28 }]}>{head}</Text>
          <View style={[styles.stats, { marginTop: 12 }]}>
            <View style={[styles.stat, (p.outcome === 'win' || p.outcome === 'forfeit') && styles.winner]}>
              <Text style={styles.statLbl}>{p.me.toUpperCase()}</Text>
              <Text style={styles.statNum}>{p.myScore.toLocaleString()}</Text>
              <Text style={styles.statLbl}>POT {Math.round(p.myFill)}%</Text>
            </View>
            <View style={[styles.stat, p.outcome === 'lose' && styles.winner]}>
              <Text style={styles.statLbl}>{p.opponent.toUpperCase()}</Text>
              <Text style={styles.statNum}>{p.oppScore !== undefined ? p.oppScore.toLocaleString() : '…'}</Text>
              <Text style={styles.statLbl}>{p.oppFill !== undefined ? `POT ${Math.round(p.oppFill)}%` : 'STILL COOKING'}</Text>
            </View>
          </View>
          <Text style={styles.series}>
            Series: {p.me} {p.series.me} – {p.series.opp} {p.opponent}
          </Text>
          <Text style={styles.note}>{p.dishName}</Text>
          {p.outcome !== 'waiting' && (
            <View style={{ width: '100%', gap: 10, marginTop: 12 }}>
              {p.opponentOnline ? (
                <ChunkyButton
                  label={p.meReady ? (p.oppReady ? 'STARTING…' : `WAITING FOR ${p.opponent.toUpperCase()}`) : 'REMATCH'}
                  sublabel={p.meReady ? undefined : p.oppReady ? `${p.opponent} is ready!` : 'New dish, same friend'}
                  color={C.jollof}
                  size="lg"
                  disabled={p.meReady}
                  icon={<UiIcon name="repeat" size={22} />}
                  onPress={p.onRematch}
                />
              ) : (
                <Text style={styles.note}>{p.opponent} is offline.</Text>
              )}
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <ChunkyButton label="Record" size="sm" color={C.palm} style={{ flex: 1 }} icon={<UiIcon name="trophy" size={16} />} onPress={p.onRecord} />
                <ChunkyButton label="Leave" size="sm" color={C.paper} style={{ flex: 1 }} icon={<UiIcon name="back" size={14} />} onPress={p.onLeave} />
              </View>
            </View>
          )}
        </Chunky>
      </Animated.View>
    </View>
  );
};
