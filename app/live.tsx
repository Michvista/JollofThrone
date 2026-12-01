import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable, Animated, Easing } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeScreen } from '../src/components/layout/SafeScreen';
import { DottedPaper } from '../src/components/kit/Backdrops';
import { Chunky, ChunkyButton, IconBubble } from '../src/components/kit/Chunky';
import { FinishedDish } from '../src/components/kit/FinishedDish';
import { Flag } from '../src/components/kit/Flag';
import { UiIcon, ChefAvatar } from '../src/components/art/UiIcon';
import { usePersistent } from '../src/hooks/storage/usePersistent';
import { STORAGE_KEYS } from '../src/utils/storage/storageKeys';
import { useLive } from '../src/hooks/useLive';
import { hostMatch, joinMatch, leaveMatch, startRound, normalizeCode } from '../src/services/liveMatch';
import { randomDuel, duelDish, Duel } from '../src/data/versus';
import { shareText, gameUrl } from '../src/utils/share';
import { C, F, R } from '../src/theme';

const ME_LOOK = { skin: '#8D5A3B', wrap: C.leaf };
const THEM_LOOK = { skin: '#6B4128', wrap: C.chili };

const Pulse: React.FC = () => {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(Animated.timing(t, { toValue: 1, duration: 1400, easing: Easing.out(Easing.quad), useNativeDriver: true }));
    a.start();
    return () => a.stop();
  }, [t]);
  return (
    <View style={styles.pulseWrap}>
      <Animated.View
        style={[
          styles.pulse,
          { opacity: t.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] }), transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.8] }) }] },
        ]}
      />
      <ChefAvatar look={THEM_LOOK} size={54} />
    </View>
  );
};

export default function LiveLobby() {
  const router = useRouter();
  const { join } = useLocalSearchParams<{ join?: string }>();
  const live = useLive();
  const [names, setNames] = usePersistent<{ p1: string; p2: string }>(STORAGE_KEYS.PLAYER_NAMES, { p1: '', p2: '' });
  const [code, setCode] = useState(join ? normalizeCode(join) : '');
  const [duel, setDuel] = useState<Duel>(() => randomDuel());
  const went = useRef(0);

  const myName = names.p1.trim();

  // both phones go to the game as soon as a round starts
  useEffect(() => {
    if (live.status === 'in-round' && live.round && went.current !== live.round.round) {
      went.current = live.round.round;
      router.push({ pathname: '/game', params: { mode: 'live', round: String(live.round.round) } });
    }
  }, [live.status, live.round, router]);

  const share = () => {
    // tip for iPhone: switching to WhatsApp pauses the connection; it reconnects when you come back
    const link = `${gameUrl()}/live?join=${live.code}`;
    shareText(`🍲 ${myName || 'Your friend'} wants a LIVE cook-off on Jollof Throne! Same dish, same time, who fills their pot first?\n\nTap to join: ${link}\nor open the game → Play a Friend → Live Match → code ${live.code}`, { includeUrl: false });
  };

  const back = () => {
    leaveMatch();
    router.canGoBack() ? router.back() : router.replace('/');
  };

  const busy = live.status === 'connecting';
  const inRoom = live.status === 'waiting' || live.status === 'paired' || live.status === 'in-round';
  const { country, dish } = duelDish(duel);

  return (
    <SafeScreen backgroundColor={C.cream}>
      <DottedPaper />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <IconBubble label="Back" size={42} onPress={back}>
            <UiIcon name="back" size={18} />
          </IconBubble>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={styles.liveDot} />
              <Text style={styles.kicker}>LIVE MATCH</Text>
            </View>
            <Text style={styles.title}>Cook-off, live</Text>
            <Text style={styles.sub}>Same dish, same time, each on your own phone. First pot full wins.</Text>
          </View>
        </View>

        {/* your name */}
        <Chunky color={C.paper} depth={5} radius={R.xl} innerStyle={styles.nameCard}>
          <ChefAvatar look={ME_LOOK} size={44} />
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>YOUR NAME</Text>
            <TextInput
              value={names.p1}
              onChangeText={(t) => setNames((n) => ({ ...n, p1: t.slice(0, 16) }))}
              placeholder="So your friend knows it's you"
              placeholderTextColor={C.muted}
              style={styles.input}
              editable={!inRoom}
              maxLength={16}
              accessibilityLabel="Your name"
            />
          </View>
        </Chunky>

        {!inRoom && (
          <>
            <ChunkyButton
              label={busy && live.role === 'host' ? 'CREATING…' : 'CREATE A MATCH'}
              sublabel="Get a code to send your friend"
              color={C.leaf}
              size="lg"
              icon={<UiIcon name="flame" size={26} />}
              style={{ marginTop: 16 }}
              disabled={busy}
              onPress={() => hostMatch(myName || 'Player 1')}
            />
            <Text style={styles.or}>or</Text>
            <Chunky color={C.paper} depth={5} radius={R.xl} innerStyle={{ padding: 14, gap: 10 }}>
              <Text style={styles.label}>JOIN WITH A CODE</Text>
              <TextInput
                value={code}
                onChangeText={(t) => setCode(normalizeCode(t))}
                placeholder="K7Q2A"
                placeholderTextColor={C.muted}
                style={[styles.input, styles.codeInput]}
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={5}
                accessibilityLabel="Match code"
              />
              <ChunkyButton
                label={busy && live.role === 'guest' ? 'JOINING…' : 'JOIN MATCH'}
                color={C.sky}
                disabled={busy || code.length !== 5}
                icon={<UiIcon name="play" size={18} />}
                onPress={() => joinMatch(code, myName || 'Player 2')}
              />
            </Chunky>
            {live.status === 'error' && <Text style={styles.error}>{live.error}</Text>}
          </>
        )}

        {inRoom && (
          <Chunky color={C.paper} depth={6} radius={R.xl} style={{ marginTop: 16 }} innerStyle={{ padding: 16, alignItems: 'center' }}>
            <Text style={styles.label}>MATCH CODE</Text>
            {live.reconnecting && (
              <View style={styles.reconnect}>
                <UiIcon name="repeat" size={14} />
                <Text style={styles.reconnectText}>Reconnecting…</Text>
              </View>
            )}
            <Text style={styles.code} accessibilityLabel={`Match code ${live.code?.split('').join(' ')}`}>
              {live.code}
            </Text>

            {live.opponent && live.opponentOnline ? (
              <View style={styles.vsRow}>
                <View style={styles.player}>
                  <ChefAvatar look={ME_LOOK} size={56} />
                  <Text style={styles.pName}>{live.me?.name}</Text>
                </View>
                <Text style={styles.vs}>VS</Text>
                <View style={styles.player}>
                  <ChefAvatar look={THEM_LOOK} size={56} />
                  <Text style={styles.pName}>{live.opponent.name}</Text>
                </View>
              </View>
            ) : (
              <View style={{ alignItems: 'center', marginVertical: 12 }}>
                <Pulse />
                <Text style={styles.waiting}>{live.role === 'host' ? 'Waiting for your friend to join…' : 'Connecting to your friend…'}</Text>
              </View>
            )}

            {live.role === 'host' && !(live.opponent && live.opponentOnline) && (
              <ChunkyButton label="SEND INVITE" sublabel="WhatsApp or any app" color={C.leaf} icon={<UiIcon name="party" size={20} />} style={{ alignSelf: 'stretch' }} onPress={share} />
            )}

            {live.role === 'host' && live.opponent && live.opponentOnline && (
              <View style={{ alignSelf: 'stretch', gap: 12 }}>
                <View style={styles.dishRow}>
                  <FinishedDish dish={dish} color={country.palette.potFill} size={92} still />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>THE DISH</Text>
                    <Text style={styles.dishName}>{dish.name}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Flag id={country.id} size={13} radius={3} />
                      <Text style={styles.sub}>{country.name}</Text>
                    </View>
                  </View>
                  <IconBubble label="Shuffle dish" size={42} color={C.palm} onPress={() => setDuel(randomDuel())}>
                    <UiIcon name="repeat" size={18} />
                  </IconBubble>
                </View>
                <ChunkyButton label="START MATCH" color={C.chili} size="lg" icon={<UiIcon name="flame" size={26} />} onPress={() => startRound(duel)} />
              </View>
            )}

            {live.role === 'guest' && live.opponent && live.opponentOnline && (
              <Text style={styles.waiting}>{live.opponent.name} is picking the dish and will start the match…</Text>
            )}

            {live.opponent && !live.opponentOnline && live.role === 'host' && (
              <Text style={styles.hint}>{live.opponent.name} left. Send the invite again or wait for them to rejoin.</Text>
            )}
          </Chunky>
        )}

        {inRoom && <ChunkyButton label="Leave match" size="sm" color={C.paper} style={{ marginTop: 14 }} icon={<UiIcon name="close" size={14} />} onPress={back} />}

        <Pressable onPress={() => router.push('/friends')} style={styles.lbLink} accessibilityRole="link">
          <UiIcon name="trophy" size={18} />
          <Text style={styles.lbText}>Your record against friends</Text>
        </Pressable>

        <Text style={styles.small}>
          Both players need internet for a live match. Moves are relayed through a public live server; only your name, the
          dish and scores are sent.
        </Text>
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 14, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  liveDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.chili, borderWidth: 2, borderColor: C.ink },
  kicker: { fontFamily: F.black, fontSize: 11, color: C.chiliDark, letterSpacing: 1 },
  title: { fontFamily: F.display, fontSize: 30, color: C.ink, lineHeight: 34 },
  sub: { fontFamily: F.bold, fontSize: 13, color: C.inkSoft },
  nameCard: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14 },
  label: { fontFamily: F.black, fontSize: 11, letterSpacing: 1, color: C.muted },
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
  codeInput: { fontFamily: F.display, fontSize: 30, letterSpacing: 8, textAlign: 'center' },
  or: { fontFamily: F.black, fontSize: 13, color: C.muted, textAlign: 'center', marginVertical: 12 },
  reconnect: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: C.palm, borderRadius: 999, borderWidth: 2, borderColor: C.ink, paddingHorizontal: 10, paddingVertical: 2, marginTop: 4 },
  reconnectText: { fontFamily: F.black, fontSize: 12, color: C.ink },
  error: { fontFamily: F.black, fontSize: 13, color: C.chiliDark, textAlign: 'center', marginTop: 12 },
  code: { fontFamily: F.display, fontSize: 52, color: C.ink, letterSpacing: 10, marginVertical: 2 },
  waiting: { fontFamily: F.bold, fontSize: 14, color: C.inkSoft, textAlign: 'center', marginTop: 10, marginBottom: 6 },
  hint: { fontFamily: F.bold, fontSize: 12.5, color: C.chiliDark, textAlign: 'center', marginTop: 8 },
  pulseWrap: { width: 90, height: 90, alignItems: 'center', justifyContent: 'center' },
  pulse: { position: 'absolute', width: 70, height: 70, borderRadius: 35, borderWidth: 4, borderColor: C.leaf },
  vsRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginVertical: 14 },
  player: { alignItems: 'center', gap: 4, width: 100 },
  pName: { fontFamily: F.display, fontSize: 16, color: C.ink },
  vs: { fontFamily: F.display, fontSize: 26, color: C.chili },
  dishRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.cream, borderRadius: R.l, borderWidth: 2, borderColor: C.line, padding: 8 },
  dishName: { fontFamily: F.display, fontSize: 19, color: C.ink, lineHeight: 22 },
  lbLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 18 },
  lbText: { fontFamily: F.black, fontSize: 14, color: C.ink, textDecorationLine: 'underline' },
  small: { fontFamily: F.bold, fontSize: 11.5, color: C.muted, textAlign: 'center', marginTop: 12 },
});
