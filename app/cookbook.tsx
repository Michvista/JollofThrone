import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeScreen } from '../src/components/layout/SafeScreen';
import { DottedPaper } from '../src/components/kit/Backdrops';
import { Chunky, ChunkyButton, IconBubble } from '../src/components/kit/Chunky';
import { Flag } from '../src/components/kit/Flag';
import { useCookbook } from '../src/hooks/storage/useCookbook';
import { ALL_COUNTRIES } from '../src/data/countries';
import { Country, Dish } from '../src/types/Country';
import { C, F, R, tint } from '../src/theme';
import { FoodIcon } from '../src/components/art/FoodIcon';
import { UiIcon, ChefAvatar } from '../src/components/art/UiIcon';
import { FinishedDish } from '../src/components/kit/FinishedDish';

export default function CookbookScreen() {
  const router = useRouter();
  const { recipes, isRecipeCollected } = useCookbook();
  const [open, setOpen] = useState<{ c: Country; d: Dish } | null>(null);
  const all = ALL_COUNTRIES.flatMap((c) => c.dishes.map((d) => ({ c, d })));
  const pct = Math.round((recipes.length / all.length) * 100);

  return (
    <SafeScreen backgroundColor={C.cream}>
      <DottedPaper />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <IconBubble label="Back" size={42} onPress={() => router.back()}>
            <Text style={styles.icon}>←</Text>
          </IconBubble>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Cookbook</Text>
            <Text style={styles.sub}>Collect every recipe card in West Africa</Text>
          </View>
        </View>

        <Chunky color={C.palm} depth={5} radius={R.l} innerStyle={styles.summary}>
          <UiIcon name="book" size={50} />
          <View style={{ flex: 1 }}>
            <Text style={styles.sumNum}>
              {recipes.length}
              <Text style={styles.sumOf}> / {all.length} cards</Text>
            </Text>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${pct}%` }]} />
            </View>
          </View>
        </Chunky>

        <View style={styles.grid}>
          {all.map(({ c, d }, i) => {
            const got = isRecipeCollected(c.id, d.name);
            return (
              <Pressable key={`${c.id}-${i}`} style={styles.cell} onPress={() => got && setOpen({ c, d })}>
                {({ pressed }) => (
                  <Chunky
                    color={got ? tint(c.palette.primary, 0.78) : '#EFE2C8'}
                    depth={4}
                    radius={R.l}
                    pressed={pressed && got}
                    innerStyle={styles.card}
                  >
                    <View style={styles.cardTop}>
                      <Flag id={c.id} size={13} radius={3} />
                      <Text style={styles.cardNo}>#{String(i + 1).padStart(2, '0')}</Text>
                    </View>
                    <View style={got ? styles.dishArt : styles.medal}>
                      {got ? <FinishedDish dish={d} color={c.palette.potFill} size={96} still /> : <UiIcon name="mystery" size={34} />}
                    </View>
                    <Text style={[styles.cardName, !got && { color: C.muted }]} numberOfLines={2}>
                      {got ? d.name : '???'}
                    </Text>
                    <Text style={styles.cardCountry}>{c.name}</Text>
                  </Chunky>
                )}
              </Pressable>
            );
          })}
        </View>

        {recipes.length === 0 && (
          <ChunkyButton label="START COOKING" color={C.leaf} icon={<UiIcon name="flame" size={22} />} onPress={() => router.push('/world-map')} style={{ marginTop: 16 }} />
        )}
      </ScrollView>

      {open && (
        <Modal transparent animationType="fade" onRequestClose={() => setOpen(null)}>
          <Pressable style={styles.backdrop} onPress={() => setOpen(null)}>
            <Pressable onPress={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 380 }}>
              <Chunky color={C.paper} depth={7} radius={R.xl} innerStyle={{ padding: 18 }}>
                <View style={[styles.mHead, { backgroundColor: open.c.palette.primary }]}>
                  <FinishedDish dish={open.d} color={open.c.palette.potFill} size={170} />
                  <Text style={styles.mName}>{open.d.name}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Flag id={open.c.id} size={14} radius={3} />
                    <Text style={styles.mCountry}>{open.c.name}</Text>
                  </View>
                </View>
                <Text style={styles.mTitle}>{open.d.cultureCard.title}</Text>
                <Text style={styles.mBody}>{open.d.cultureCard.body}</Text>
                <View style={styles.mDyk}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <UiIcon name="bulb" size={16} />
                    <Text style={styles.mDykLbl}>DID YOU KNOW?</Text>
                  </View>
                  <Text style={styles.mDykText}>{open.d.cultureCard.didYouKnow}</Text>
                </View>
                <ChunkyButton label="CLOSE" color={C.jollof} size="sm" onPress={() => setOpen(null)} style={{ marginTop: 14 }} />
              </Chunky>
            </Pressable>
          </Pressable>
        </Modal>
      )}
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 14, paddingBottom: 40, maxWidth: 560, width: '100%', alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  icon: { fontFamily: F.black, fontSize: 20, color: C.ink },
  title: { fontFamily: F.display, fontSize: 32, color: C.ink, lineHeight: 36 },
  sub: { fontFamily: F.bold, fontSize: 13, color: C.inkSoft },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  sumNum: { fontFamily: F.display, fontSize: 30, color: C.ink },
  sumOf: { fontFamily: F.heavy, fontSize: 15, color: C.inkSoft },
  track: { height: 14, borderRadius: 7, borderWidth: 2, borderColor: C.ink, backgroundColor: C.paper, overflow: 'hidden', marginTop: 4 },
  fill: { height: '100%', backgroundColor: C.leaf },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 16, rowGap: 12 },
  cell: { width: '48.5%' },
  card: { padding: 10, alignItems: 'center', minHeight: 168 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', alignSelf: 'stretch' },
  cardNo: { fontFamily: F.display, fontSize: 13, color: 'rgba(42,26,16,0.5)' },
  medal: {
    width: 64,
    height: 64,
    marginVertical: 8,
    borderRadius: 32,
    backgroundColor: '#E2D2B2',
    borderStyle: 'dashed',
    borderWidth: 2.5,
    borderColor: C.ink,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  dishArt: { height: 80, justifyContent: 'center', alignItems: 'center', marginTop: 2 },
  cardName: { fontFamily: F.display, fontSize: 15, color: C.ink, textAlign: 'center', marginTop: 8, lineHeight: 18 },
  cardCountry: { fontFamily: F.heavy, fontSize: 11, color: C.inkSoft, marginTop: 2 },
  backdrop: { flex: 1, backgroundColor: 'rgba(42,26,16,0.55)', alignItems: 'center', justifyContent: 'center', padding: 18 },
  mHead: { borderRadius: R.l, borderWidth: 2.5, borderColor: C.ink, alignItems: 'center', padding: 14, gap: 2 },
  mName: {
    fontFamily: F.display,
    fontSize: 26,
    color: C.white,
    textAlign: 'center',
    textShadowColor: C.ink,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 0,
  },
  mCountry: { fontFamily: F.black, fontSize: 13, color: C.white },
  mTitle: { fontFamily: F.display, fontSize: 21, color: C.ink, marginTop: 14 },
  mBody: { fontFamily: F.bold, fontSize: 14.5, color: C.inkSoft, lineHeight: 20, marginTop: 4 },
  mDyk: { marginTop: 12, borderRadius: R.m, borderWidth: 2, borderColor: C.ink, padding: 12, backgroundColor: tint(C.palm, 0.7) },
  mDykLbl: { fontFamily: F.black, fontSize: 11, color: C.ink, letterSpacing: 0.8 },
  mDykText: { fontFamily: F.heavy, fontSize: 14, color: C.ink, lineHeight: 19, marginTop: 3 },
});
