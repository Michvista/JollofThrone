import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeScreen } from '../src/components/layout/SafeScreen';
import { Sunburst } from '../src/components/kit/Backdrops';
import { Chunky, ChunkyButton, IconBubble } from '../src/components/kit/Chunky';
import { UiIcon, ChefAvatar } from '../src/components/art/UiIcon';
import { useFriends, MatchKind } from '../src/hooks/storage/useFriends';
import { C, F, R, tint } from '../src/theme';

const KIND: Record<MatchKind, string> = { live: 'Live', pass: 'Same phone', link: 'Challenge' };
const WRAPS = [C.chili, C.sky, C.plum, C.leaf, C.jollof, C.palmDark];

export default function FriendsScreen() {
  const router = useRouter();
  const { friends, history, totals } = useFriends();
  const played = history.length;

  return (
    <SafeScreen backgroundColor={C.sky}>
      <Sunburst color={C.sky} cy={0.12} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <IconBubble label="Back" size={42} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
            <UiIcon name="back" size={18} />
          </IconBubble>
          <Text style={styles.title}>Friends Record</Text>
        </View>

        <View style={styles.statsRow}>
          {[
            { n: totals.win, l: 'WINS', icon: 'crown' },
            { n: totals.lose, l: 'LOSSES', icon: 'puff' },
            { n: totals.draw, l: 'DRAWS', icon: 'pot' },
          ].map((s) => (
            <Chunky key={s.l} color={C.paper} depth={4} radius={R.m} style={{ flex: 1 }} innerStyle={styles.stat}>
              <UiIcon name={s.icon} size={22} />
              <Text style={styles.statNum}>{s.n}</Text>
              <Text style={styles.statLbl}>{s.l}</Text>
            </Chunky>
          ))}
        </View>

        {played === 0 ? (
          <Chunky color={C.paper} depth={6} radius={R.xl} style={{ marginTop: 16 }} innerStyle={{ padding: 18, alignItems: 'center', gap: 10 }}>
            <UiIcon name="trophy" size={56} />
            <Text style={styles.emptyTitle}>No friend matches yet</Text>
            <Text style={styles.emptyBody}>Play a live match, pass the phone, or send a challenge link. Every result lands here.</Text>
            <ChunkyButton label="PLAY A FRIEND" color={C.leaf} icon={<UiIcon name="flame" size={20} />} onPress={() => router.push('/versus')} style={{ alignSelf: 'stretch' }} />
          </Chunky>
        ) : (
          <>
            <Chunky color={C.paper} depth={6} radius={R.xl} style={{ marginTop: 16 }} innerStyle={{ padding: 14 }}>
              <Text style={styles.section}>HEAD TO HEAD</Text>
              {friends.map((f, i) => {
                const total = f.wins + f.losses + f.draws;
                const ahead = f.wins > f.losses;
                return (
                  <View key={f.name + i} style={[styles.row, i % 2 === 0 && { backgroundColor: C.cream }]}>
                    <Text style={styles.pos}>{i + 1}</Text>
                    <ChefAvatar look={{ skin: i % 2 ? '#6B4128' : '#8D5A3B', wrap: WRAPS[i % WRAPS.length] }} size={34} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.name} numberOfLines={1}>
                        {f.name}
                      </Text>
                      <Text style={styles.sub}>
                        {total} match{total === 1 ? '' : 'es'} · last {new Date(f.last).toLocaleDateString()}
                      </Text>
                    </View>
                    <View style={[styles.record, { backgroundColor: ahead ? tint(C.leaf, 0.7) : f.wins === f.losses ? C.creamDeep : tint(C.chili, 0.78) }]}>
                      <Text style={styles.recordText}>
                        {f.wins}–{f.losses}
                        {f.draws ? `–${f.draws}` : ''}
                      </Text>
                    </View>
                  </View>
                );
              })}
              <Text style={styles.legend}>Wins–losses(–draws), from your side.</Text>
            </Chunky>

            <Chunky color={C.paper} depth={6} radius={R.xl} style={{ marginTop: 16 }} innerStyle={{ padding: 14 }}>
              <Text style={styles.section}>RECENT MATCHES</Text>
              {history.slice(0, 20).map((m, i) => (
                <View key={m.at + i} style={styles.row}>
                  <UiIcon name={m.result === 'win' ? 'crown' : m.result === 'lose' ? 'puff' : 'pot'} size={24} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name} numberOfLines={1}>
                      {m.me} vs {m.friend}
                    </Text>
                    <Text style={styles.sub} numberOfLines={1}>
                      {KIND[m.kind]} · {m.dish} · {new Date(m.at).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[styles.result, { color: m.result === 'win' ? C.leafDark : m.result === 'lose' ? C.chiliDark : C.inkSoft }]}>
                      {m.result === 'win' ? 'WON' : m.result === 'lose' ? 'LOST' : 'DRAW'}
                    </Text>
                    <Text style={styles.score}>
                      {m.myScore.toLocaleString()} – {m.theirScore.toLocaleString()}
                    </Text>
                  </View>
                </View>
              ))}
            </Chunky>
            <ChunkyButton label="PLAY A FRIEND" color={C.leaf} icon={<UiIcon name="flame" size={20} />} onPress={() => router.push('/versus')} style={{ marginTop: 16 }} />
          </>
        )}
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 14, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  title: { fontFamily: F.display, fontSize: 32, color: C.white, textShadowColor: C.ink, textShadowOffset: { width: 0, height: 3 }, textShadowRadius: 0 },
  statsRow: { flexDirection: 'row', gap: 10 },
  stat: { alignItems: 'center', paddingVertical: 8 },
  statNum: { fontFamily: F.display, fontSize: 24, color: C.ink },
  statLbl: { fontFamily: F.black, fontSize: 10, color: C.muted, letterSpacing: 0.6 },
  section: { fontFamily: F.black, fontSize: 11, color: C.muted, letterSpacing: 1, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, paddingHorizontal: 8, borderRadius: 12 },
  pos: { fontFamily: F.display, fontSize: 15, color: C.muted, width: 18, textAlign: 'center' },
  name: { fontFamily: F.black, fontSize: 14.5, color: C.ink },
  sub: { fontFamily: F.bold, fontSize: 11.5, color: C.muted },
  record: { borderRadius: R.pill, borderWidth: 1.5, borderColor: C.ink, paddingHorizontal: 10, paddingVertical: 3, minWidth: 54, alignItems: 'center' },
  recordText: { fontFamily: F.display, fontSize: 16, color: C.ink },
  legend: { fontFamily: F.bold, fontSize: 11, color: C.muted, marginTop: 6, textAlign: 'center' },
  result: { fontFamily: F.black, fontSize: 11, letterSpacing: 0.6 },
  score: { fontFamily: F.display, fontSize: 14, color: C.ink },
  emptyTitle: { fontFamily: F.display, fontSize: 22, color: C.ink },
  emptyBody: { fontFamily: F.bold, fontSize: 14, color: C.inkSoft, textAlign: 'center', lineHeight: 19 },
});
