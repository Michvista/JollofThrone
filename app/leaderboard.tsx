import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeScreen } from '../src/components/layout/SafeScreen';
import { Sunburst } from '../src/components/kit/Backdrops';
import { Chunky, ChunkyButton, IconBubble } from '../src/components/kit/Chunky';
import { Flag } from '../src/components/kit/Flag';
import { useBestScores } from '../src/hooks/storage/useBestScores';
import { useStars, useDaily, useRushBest } from '../src/hooks/storage/useProgress';
import { COUNTRIES_MAP, ALL_COUNTRIES } from '../src/data/countries';
import { C, F, R, tint } from '../src/theme';
import { FoodIcon } from '../src/components/art/FoodIcon';
import { UiIcon, ChefAvatar } from '../src/components/art/UiIcon';
import { TOTAL_STARS } from '../src/data/stats';

const RANKS = [
  { at: 0, title: 'Kitchen Apprentice', icon: 'spoon' },
  { at: 2, title: 'Pepper Grinder', icon: 'chili' },
  { at: 4, title: 'Street Food Sensation', icon: 'skewer' },
  { at: 8, title: 'Party Jollof Maestro', icon: 'party' },
  { at: 12, title: 'Grand Chef of West Africa', icon: 'chefhat' },
  { at: 16, title: 'Ruler of the Jollof Throne', icon: 'crown' },
];

export default function LeaderboardScreen() {
  const router = useRouter();
  const { scores, bestScoresByCountry } = useBestScores();
  const conquered = new Set(scores.filter((s) => s.won).map((s) => s.countryId));
  const total = Object.values(bestScoresByCountry).reduce((a, b) => a + b, 0);
  const { total: starTotal } = useStars();
  const daily = useDaily();
  const { best: rush } = useRushBest();
  const rankIdx = RANKS.reduce((acc, r, i) => (conquered.size >= r.at ? i : acc), 0);
  const rank = RANKS[rankIdx];
  const nextRank = RANKS[rankIdx + 1];
  const wins = scores.filter((s) => s.won).length;

  return (
    <SafeScreen backgroundColor={C.plum}>
      <Sunburst color={C.plum} cy={0.15} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <IconBubble label="Back" size={42} onPress={() => router.back()}>
            <Text style={styles.icon}>←</Text>
          </IconBubble>
          <Text style={styles.title}>Hall of Chefs</Text>
        </View>

        <Chunky color={C.palm} depth={6} radius={R.xl} innerStyle={styles.rankCard}>
          <View style={styles.rankMedal}>
            {rank.icon === 'chili' ? <FoodIcon id="habanero" size={56} /> : <UiIcon name={rank.icon} size={56} />}
          </View>
          <Text style={styles.rankKicker}>YOUR TITLE</Text>
          <Text style={styles.rankTitle}>{rank.title}</Text>
          {nextRank && (
            <>
              <View style={styles.track}>
                <View
                  style={[
                    styles.fill,
                    { width: `${Math.min(100, ((conquered.size - rank.at) / (nextRank.at - rank.at)) * 100)}%` },
                  ]}
                />
              </View>
              <Text style={styles.nextText}>
                {nextRank.at - conquered.size} more kitchen{nextRank.at - conquered.size === 1 ? '' : 's'} to become{' '}
                {nextRank.title}
              </Text>
            </>
          )}
        </Chunky>

        <View style={styles.statsRow}>
          {[
            { n: `${starTotal}/${TOTAL_STARS}`, l: 'STARS', e: 'star' },
            { n: `${conquered.size}/16`, l: 'KITCHENS', e: 'crown' },
            { n: wins, l: 'WINS', e: 'trophy' },
            { n: daily.streak, l: 'DAY STREAK', e: 'flame' },
            { n: rush.orders, l: 'RUSH BEST', e: 'pot' },
          ].map((s) => (
            <Chunky key={s.l} color={C.paper} depth={4} radius={R.m} style={{ flexBasis: '30%', flexGrow: 1 }} innerStyle={styles.stat}>
              <UiIcon name={s.e} size={22} />
              <Text style={styles.statNum}>{s.n}</Text>
              <Text style={styles.statLbl}>{s.l}</Text>
            </Chunky>
          ))}
        </View>

        <ChunkyButton label="FRIENDS RECORD" sublabel="Your head-to-head wins" color={C.sky} icon={<UiIcon name="trophy" size={20} />} style={{ marginTop: 16 }} onPress={() => router.push('/friends')} />

        <Chunky color={C.paper} depth={6} radius={R.xl} style={{ marginTop: 16 }} innerStyle={{ padding: 14 }}>
          <Text style={styles.section}>BEST SCORE BY KITCHEN</Text>
          {ALL_COUNTRIES.map((c, i) => {
            const best = bestScoresByCountry[c.id] || 0;
            const won = conquered.has(c.id);
            return (
              <View key={c.id} style={[styles.row, i % 2 === 0 && { backgroundColor: C.cream }]}>
                <Text style={styles.pos}>{i + 1}</Text>
                <Flag id={c.id} size={16} radius={3} />
                <Text style={styles.rowName}>{c.name}</Text>
                {won && <UiIcon name="crown" size={16} />}
                <View style={[styles.scoreChip, { backgroundColor: best ? tint(C.leaf, 0.75) : C.creamDeep }]}>
                  <Text style={styles.scoreText}>{best || '—'}</Text>
                </View>
              </View>
            );
          })}
        </Chunky>

        <Chunky color={C.paper} depth={6} radius={R.xl} style={{ marginTop: 16 }} innerStyle={{ padding: 14 }}>
          <Text style={styles.section}>RECENT BATTLES</Text>
          {scores.length === 0 ? (
            <Text style={styles.empty}>No battles yet. Light a fire on the map!</Text>
          ) : (
            scores.slice(0, 10).map((s, i) => {
              const c = COUNTRIES_MAP[s.countryId];
              return (
                <View key={i} style={styles.row}>
                  <UiIcon name={s.won ? 'trophy' : 'puff'} size={24} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowName}>{s.dishName}</Text>
                    <Text style={styles.rowSub}>
                      {c?.name} · {new Date(s.date).toLocaleDateString()}
                    </Text>
                  </View>
                  <Text style={[styles.result, { color: s.won ? C.leafDark : C.chiliDark }]}>{s.won ? 'WON' : 'BURNT'}</Text>
                  <Text style={styles.scoreText}>{s.value}</Text>
                </View>
              );
            })
          )}
        </Chunky>
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 14, paddingBottom: 40, maxWidth: 520, width: '100%', alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  icon: { fontFamily: F.black, fontSize: 20, color: C.ink },
  title: {
    fontFamily: F.display,
    fontSize: 34,
    color: C.white,
    textShadowColor: C.ink,
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 0,
  },
  rankCard: { alignItems: 'center', padding: 18 },
  rankMedal: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: C.white,
    borderWidth: 3,
    borderColor: C.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankKicker: { fontFamily: F.black, fontSize: 11, color: C.inkSoft, letterSpacing: 1, marginTop: 10 },
  rankTitle: { fontFamily: F.display, fontSize: 28, color: C.ink, textAlign: 'center' },
  track: {
    alignSelf: 'stretch',
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: C.ink,
    backgroundColor: C.paper,
    overflow: 'hidden',
    marginTop: 12,
  },
  fill: { height: '100%', backgroundColor: C.chili },
  nextText: { fontFamily: F.heavy, fontSize: 12.5, color: C.ink, marginTop: 6, textAlign: 'center' },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 16 },
  stat: { alignItems: 'center', paddingVertical: 8 },
  statNum: { fontFamily: F.display, fontSize: 22, color: C.ink },
  statLbl: { fontFamily: F.black, fontSize: 9.5, color: C.muted, letterSpacing: 0.6 },
  section: { fontFamily: F.black, fontSize: 11, color: C.muted, letterSpacing: 1, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 7, paddingHorizontal: 8, borderRadius: 12 },
  pos: { fontFamily: F.display, fontSize: 14, color: C.muted, width: 20, textAlign: 'center' },
  rowName: { flex: 1, fontFamily: F.black, fontSize: 14, color: C.ink },
  rowSub: { fontFamily: F.bold, fontSize: 11.5, color: C.muted },
  scoreChip: { borderRadius: R.pill, borderWidth: 1.5, borderColor: C.ink, paddingHorizontal: 10, paddingVertical: 2, minWidth: 50, alignItems: 'center' },
  scoreText: { fontFamily: F.display, fontSize: 14, color: C.ink },
  result: { fontFamily: F.black, fontSize: 11, letterSpacing: 0.6 },
  empty: { fontFamily: F.bold, fontSize: 14, color: C.inkSoft, textAlign: 'center', paddingVertical: 10 },
});
