import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeScreen } from '../src/components/layout/SafeScreen';
import { DottedPaper } from '../src/components/kit/Backdrops';
import { Chunky, ChunkyButton, IconBubble } from '../src/components/kit/Chunky';
import { FinishedDish } from '../src/components/kit/FinishedDish';
import { Flag } from '../src/components/kit/Flag';
import { UiIcon, ChefAvatar } from '../src/components/art/UiIcon';
import { usePersistent } from '../src/hooks/storage/usePersistent';
import { STORAGE_KEYS } from '../src/utils/storage/storageKeys';
import { randomDuel, duelDish, Duel } from '../src/data/versus';
import { C, F, R } from '../src/theme';

type How = 'local' | 'link';

const NameInput: React.FC<{ value: string; onChange: (v: string) => void; label: string; color: string; look: { skin: string; wrap: string } }> = ({
  value,
  onChange,
  label,
  color,
  look,
}) => (
  <View style={styles.nameRow}>
    <ChefAvatar look={look} size={44} />
    <View style={{ flex: 1 }}>
      <Text style={[styles.nameLbl, { color }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={(t) => onChange(t.slice(0, 16))}
        placeholder="Your name"
        placeholderTextColor={C.muted}
        style={styles.input}
        accessibilityLabel={`${label} name`}
        maxLength={16}
        autoCapitalize="words"
        returnKeyType="done"
      />
    </View>
  </View>
);

export default function VersusScreen() {
  const router = useRouter();
  const [names, setNames] = usePersistent<{ p1: string; p2: string }>(STORAGE_KEYS.PLAYER_NAMES, { p1: '', p2: '' });
  const [how, setHow] = useState<How>('local');
  const [duel, setDuel] = useState<Duel>(() => randomDuel());
  const { country, dish } = duelDish(duel);

  const p1 = names.p1.trim() || 'Player 1';
  const p2 = names.p2.trim() || 'Player 2';

  const start = () => {
    const base = { mode: 'versus', cid: duel.cid, d: String(duel.d), seed: String(duel.seed), p1 };
    router.push({ pathname: '/game', params: how === 'local' ? { ...base, turn: '1', p2 } : { ...base, turn: 'host' } });
  };

  return (
    <SafeScreen backgroundColor={C.cream}>
      <DottedPaper />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <IconBubble label="Back" size={42} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
            <UiIcon name="back" size={18} />
          </IconBubble>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Play a Friend</Text>
            <Text style={styles.sub}>Same dish, same ingredients, same order. Highest score wins.</Text>
          </View>
        </View>

        {/* Live Match: the headline mode */}
        <Pressable onPress={() => router.push('/live')} accessibilityRole="button" accessibilityLabel="Live Match">
          {({ pressed }) => (
            <Chunky color={C.chili} depth={6} radius={R.xl} pressed={pressed} innerStyle={styles.liveCard}>
              <View style={{ flexDirection: 'row' }}>
                <ChefAvatar look={{ skin: '#8D5A3B', wrap: C.leaf }} size={48} />
                <View style={{ marginLeft: -12 }}>
                  <ChefAvatar look={{ skin: '#6B4128', wrap: C.palm }} size={48} />
                </View>
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.liveTag}>
                  <View style={styles.liveDot} />
                  <Text style={styles.liveTagText}>LIVE · NEW</Text>
                </View>
                <Text style={styles.liveTitle}>Live Match</Text>
                <Text style={styles.liveSub}>Race a friend in real time, each on your own phone. Join with a code or link.</Text>
              </View>
              <UiIcon name="play" size={22} />
            </Chunky>
          )}
        </Pressable>
        <Text style={styles.orLine}>or play turn by turn</Text>

        {/* how */}
        <View style={styles.tabs}>
          {(
            [
              ['local', 'Same phone', 'Pass & play'],
              ['link', 'Send a link', 'WhatsApp challenge'],
            ] as const
          ).map(([k, t, s]) => (
            <Pressable key={k} style={{ flex: 1 }} onPress={() => setHow(k)} accessibilityRole="tab" aria-selected={how === k} accessibilityLabel={t}>
              {({ pressed }) => (
                <Chunky color={how === k ? C.plum : C.paper} depth={4} radius={R.l} pressed={pressed} innerStyle={styles.tab}>
                  <UiIcon name={k === 'local' ? 'vibrate' : 'party'} size={28} />
                  <Text style={[styles.tabTitle, how === k && { color: C.white }]}>{t}</Text>
                  <Text style={[styles.tabSub, how === k && { color: 'rgba(255,255,255,0.85)' }]}>{s}</Text>
                </Chunky>
              )}
            </Pressable>
          ))}
        </View>

        {/* players */}
        <Chunky color={C.paper} depth={5} radius={R.xl} style={{ marginTop: 14 }} innerStyle={{ padding: 14, gap: 10 }}>
          <NameInput label={how === 'local' ? 'PLAYER 1' : 'YOU'} value={names.p1} onChange={(v) => setNames((n) => ({ ...n, p1: v }))} color={C.leafDark} look={{ skin: '#8D5A3B', wrap: C.leaf }} />
          {how === 'local' && (
            <NameInput label="PLAYER 2" value={names.p2} onChange={(v) => setNames((n) => ({ ...n, p2: v }))} color={C.chiliDark} look={{ skin: '#6B4128', wrap: C.chili }} />
          )}
          <Text style={styles.how}>
            {how === 'local'
              ? `${p1} cooks first, then passes the phone. ${p2} gets the exact same round.`
              : 'You cook first. Then send the link: your friend plays the exact same round on their phone and tries to beat your score.'}
          </Text>
        </Chunky>

        {/* dish */}
        <Chunky color={C.paper} depth={5} radius={R.xl} style={{ marginTop: 14 }} innerStyle={styles.dishCard}>
          <FinishedDish dish={dish} color={country.palette.potFill} size={110} still />
          <View style={{ flex: 1 }}>
            <Text style={styles.nameLbl}>THE DISH</Text>
            <Text style={styles.dishName}>{dish.name}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Flag id={country.id} size={13} radius={3} />
              <Text style={styles.tabSub}>{country.name}</Text>
            </View>
            <ChunkyButton label="Shuffle" size="sm" color={C.palm} icon={<UiIcon name="repeat" size={14} />} style={{ marginTop: 8, alignSelf: 'flex-start' }} onPress={() => setDuel(randomDuel())} />
          </View>
        </Chunky>

        <ChunkyButton label={how === 'local' ? `START: ${p1.toUpperCase()} FIRST` : 'COOK, THEN SEND'} color={C.leaf} size="lg" icon={<UiIcon name="flame" size={26} />} style={{ marginTop: 18 }} onPress={start} />
        <Text style={styles.foot}>Pot full before the bell? You earn 15 bonus points for every second left.</Text>
        <Pressable onPress={() => router.push('/friends')} style={styles.lbLink} accessibilityRole="link">
          <UiIcon name="trophy" size={18} />
          <Text style={styles.lbText}>Your record against friends</Text>
        </Pressable>
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 14, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  title: { fontFamily: F.display, fontSize: 30, color: C.ink, lineHeight: 34 },
  sub: { fontFamily: F.bold, fontSize: 13, color: C.inkSoft },
  tabs: { flexDirection: 'row', gap: 10 },
  liveCard: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14 },
  liveTag: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', backgroundColor: C.ink, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 1 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#FF6B5A' },
  liveTagText: { fontFamily: F.black, fontSize: 10, color: C.white, letterSpacing: 0.8 },
  liveTitle: { fontFamily: F.display, fontSize: 24, color: C.white, textShadowColor: C.ink, textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 0 },
  liveSub: { fontFamily: F.bold, fontSize: 12.5, color: 'rgba(255,255,255,0.95)', lineHeight: 17 },
  orLine: { fontFamily: F.black, fontSize: 12, color: C.muted, textAlign: 'center', marginVertical: 10, letterSpacing: 0.5 },
  lbLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 16 },
  lbText: { fontFamily: F.black, fontSize: 14, color: C.ink, textDecorationLine: 'underline' },
  tab: { alignItems: 'center', paddingVertical: 12, gap: 2 },
  tabTitle: { fontFamily: F.display, fontSize: 17, color: C.ink },
  tabSub: { fontFamily: F.bold, fontSize: 12, color: C.inkSoft },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nameLbl: { fontFamily: F.black, fontSize: 11, letterSpacing: 1, color: C.muted },
  input: {
    fontFamily: F.heavy,
    fontSize: 17,
    color: C.ink,
    backgroundColor: C.cream,
    borderWidth: 2,
    borderColor: C.ink,
    borderRadius: R.m,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 3,
  },
  how: { fontFamily: F.bold, fontSize: 13, color: C.inkSoft, lineHeight: 18 },
  dishCard: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  dishName: { fontFamily: F.display, fontSize: 21, color: C.ink, lineHeight: 24, marginVertical: 2 },
  foot: { fontFamily: F.bold, fontSize: 12, color: C.muted, textAlign: 'center', marginTop: 12 },
});
