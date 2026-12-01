import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeScreen } from '../src/components/layout/SafeScreen';
import { DottedPaper } from '../src/components/kit/Backdrops';
import { Chunky, ChunkyButton, IconBubble } from '../src/components/kit/Chunky';
import { UiIcon } from '../src/components/art/UiIcon';
import { HowToPlay } from '../src/components/game/HowToPlay';
import { useSettings } from '../src/hooks/useSettings';
import { MUSIC_TRACKS } from '../src/data/musicTracks';
import { STORAGE_KEYS } from '../src/utils/storage/storageKeys';
import { C, F, R } from '../src/theme';

const Toggle: React.FC<{ on: boolean; onPress: () => void; label: string }> = ({ on, onPress, label }) => (
  <Pressable onPress={onPress} accessibilityRole="switch" accessibilityState={{ checked: on }} aria-checked={on} accessibilityLabel={label} hitSlop={8}>
    <View style={[styles.track, { backgroundColor: on ? C.leaf : '#D8CBB4' }]}>
      <View style={[styles.knob, { transform: [{ translateX: on ? 24 : 0 }] }]} />
    </View>
  </Pressable>
);

type BoolKey = 'music' | 'sfx' | 'vibration';
const ROWS: { key: BoolKey; label: string; sub: string; icon: string }[] = [
  { key: 'music', label: 'Music', sub: '5 original tracks', icon: 'music' },
  { key: 'sfx', label: 'Sound effects', sub: 'Catches, combos, wins', icon: 'speaker' },
  { key: 'vibration', label: 'Vibration', sub: 'Buzz on catches and mistakes', icon: 'vibrate' },
];

export default function SettingsScreen() {
  const router = useRouter();
  const { settings, set } = useSettings();
  const [help, setHelp] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const reset = async () => {
    if (!confirm) {
      setConfirm(true);
      return;
    }
    // keep settings and the device id (Mavuly asks for an id that stays the same)
    const keys = Object.values(STORAGE_KEYS).filter((k) => k !== STORAGE_KEYS.SETTINGS && k !== STORAGE_KEYS.DEVICE_ID);
    await AsyncStorage.multiRemove(keys).catch(() => {});
    if (Platform.OS === 'web' && typeof window !== 'undefined') window.location.replace('/');
    else router.replace('/');
  };

  return (
    <SafeScreen backgroundColor={C.cream}>
      <DottedPaper />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <IconBubble label="Back" size={42} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
            <UiIcon name="back" size={18} />
          </IconBubble>
          <Text style={styles.title}>Settings</Text>
        </View>

        <Chunky color={C.paper} depth={5} radius={R.xl} innerStyle={{ padding: 6 }}>
          {ROWS.map((r, i) => (
            <View key={r.key} style={[styles.row, i < ROWS.length - 1 && styles.divider]}>
              <UiIcon name={settings[r.key] ? r.icon : r.key === 'sfx' ? 'muted' : r.icon} size={30} />
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{r.label}</Text>
                <Text style={styles.rowSub}>{r.sub}</Text>
              </View>
              <Toggle on={settings[r.key]} label={r.label} onPress={() => set(r.key, !settings[r.key])} />
            </View>
          ))}
        </Chunky>
        {settings.music && (
          <Chunky color={C.paper} depth={5} radius={R.xl} style={{ marginTop: 14 }} innerStyle={{ padding: 12 }}>
            <Text style={[styles.section, { marginTop: 0 }]}>SOUNDTRACK</Text>
            <View style={styles.tracks}>
              {[{ id: 'auto', title: 'Auto', mood: 'changes with each screen' }, ...Object.entries(MUSIC_TRACKS).map(([id, t]) => ({ id, title: t.title, mood: t.mood }))].map(
                (t) => {
                  const sel = settings.track === t.id;
                  return (
                    <Pressable
                      key={t.id}
                      onPress={() => set('track', t.id)}
                      accessibilityRole="radio"
                      aria-checked={sel}
                      accessibilityLabel={`Track ${t.title}`}
                      style={[styles.trackChip, sel && styles.trackChipOn]}
                    >
                      <Text style={[styles.trackTitle, sel && { color: C.white }]}>{t.title}</Text>
                      <Text style={[styles.trackMood, sel && { color: 'rgba(255,255,255,0.85)' }]}>{t.mood}</Text>
                    </Pressable>
                  );
                }
              )}
            </View>
          </Chunky>
        )}
        {Platform.OS === 'web' && (
          <Text style={styles.hint}>Music starts after your first tap. iPhone: if the ringer switch is on silent, sound may be muted on iOS 16 and older.</Text>
        )}

        <View style={{ gap: 12, marginTop: 18 }}>
          <ChunkyButton label="How to play" color={C.sky} icon={<UiIcon name="quiz" size={20} />} onPress={() => setHelp(true)} />
          <ChunkyButton
            label={confirm ? 'Tap again to erase everything' : 'Reset progress'}
            color={confirm ? C.chili : C.paper}
            size="sm"
            icon={<UiIcon name="repeat" size={18} />}
            onPress={reset}
          />
        </View>

        <Chunky color={C.paper} depth={5} radius={R.xl} style={{ marginTop: 18 }} innerStyle={{ padding: 16 }}>
          <Text style={styles.section}>ABOUT</Text>
          <Text style={styles.body}>
            <Text style={styles.strong}>Jollof Throne</Text> · West Africa Kitchen Wars.{'\n'}Built by Michvista, with AI-assisted
            development (Claude).
          </Text>
          <Text style={styles.section}>CREDITS & LICENCES</Text>
          <Text style={styles.body}>
            • Art, icons and chef portraits: original vector art made for this game.{'\n'}• Music: five original loops (Market Day, Harmattan Road,
            Party Smoke, Daily Special, Kitchen Rush) synthesised in code for this game.{'\n'}• Map outlines: Natural Earth (public domain).{'\n'}• Fonts: Lilita One and Nunito (SIL
            Open Font Licence).{'\n'}• Rival chefs are fictional characters.
          </Text>
          <Text style={styles.section}>PRIVACY</Text>
          <Text style={styles.body}>
            No account, no sign-in. Your progress stays on this device. The web version counts anonymous visits (no cookies).
          </Text>
        </Chunky>
      </ScrollView>
      <HowToPlay visible={help} onClose={() => setHelp(false)} />
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 14, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  title: { fontFamily: F.display, fontSize: 32, color: C.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  divider: { borderBottomWidth: 2, borderBottomColor: C.line },
  rowTitle: { fontFamily: F.display, fontSize: 18, color: C.ink },
  rowSub: { fontFamily: F.bold, fontSize: 12.5, color: C.inkSoft },
  track: { width: 56, height: 32, borderRadius: 16, borderWidth: 2.5, borderColor: C.ink, padding: 2 },
  knob: { width: 23, height: 23, borderRadius: 12, backgroundColor: C.white, borderWidth: 2.5, borderColor: C.ink },
  tracks: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  trackChip: {
    flexBasis: '47%',
    flexGrow: 1,
    borderRadius: R.m,
    borderWidth: 2,
    borderColor: C.ink,
    backgroundColor: C.cream,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  trackChipOn: { backgroundColor: C.plum },
  trackTitle: { fontFamily: F.display, fontSize: 15, color: C.ink },
  trackMood: { fontFamily: F.bold, fontSize: 11.5, color: C.inkSoft },
  hint: { fontFamily: F.bold, fontSize: 12, color: C.muted, marginTop: 10, textAlign: 'center' },
  section: { fontFamily: F.black, fontSize: 11, color: C.muted, letterSpacing: 1, marginTop: 10, marginBottom: 4 },
  body: { fontFamily: F.bold, fontSize: 13.5, color: C.inkSoft, lineHeight: 20 },
  strong: { fontFamily: F.black, color: C.ink },
});
