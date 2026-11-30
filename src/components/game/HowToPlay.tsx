import React from 'react';
import { Modal, Pressable, View, Text, StyleSheet } from 'react-native';
import { Chunky, ChunkyButton } from '../kit/Chunky';
import { FoodIcon } from '../art/FoodIcon';
import { UiIcon } from '../art/UiIcon';
import { C, F, R } from '../../theme';

const STEPS: { art: React.ReactNode; title: string; body: string }[] = [
  {
    art: <FoodIcon id="tomato" size={44} />,
    title: 'Tap what belongs',
    body: 'Ingredients fall into the kitchen. Tap the ones that belong in the dish on your order ticket to fill your pot.',
  },
  {
    art: <UiIcon name="ban" size={44} />,
    title: 'Skip the impostors',
    body: 'Some ingredients come from other kitchens. Tapping one costs 5% of your pot and helps your rival.',
  },
  {
    art: <UiIcon name="pot" size={44} />,
    title: 'Beat the rival chef',
    body: 'Fill your pot to 100% before the rival does, or have the fuller pot when the 60-second clock runs out.',
  },
  {
    art: <FoodIcon id="golden-pepper" size={44} />,
    title: 'Boosts & quiz',
    body: 'Golden pepper = Spice Rush. Collect the 6 signature ingredients for +10%. Answer the Kitchen Quiz for another +10%.',
  },
  {
    art: <UiIcon name="map" size={44} />,
    title: 'Win to travel',
    body: 'Each win unlocks the next of 16 West African kitchens and adds a recipe card to your cookbook.',
  },
];

export const HowToPlay: React.FC<{ visible: boolean; onClose: () => void }> = ({ visible, onClose }) => (
  <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
    <Pressable style={styles.backdrop} onPress={onClose}>
      <Pressable onPress={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 400 }}>
        <Chunky color={C.paper} depth={7} radius={R.xl} innerStyle={{ padding: 18 }}>
          <Text style={styles.title}>How to play</Text>
          <Text style={styles.sub}>A 60-second cook-off. Here's everything you need:</Text>
          <View style={{ gap: 10, marginTop: 12 }}>
            {STEPS.map((s, i) => (
              <View key={s.title} style={styles.step}>
                <View style={styles.art}>{s.art}</View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.stepTitle}>
                    {i + 1}. {s.title}
                  </Text>
                  <Text style={styles.stepBody}>{s.body}</Text>
                </View>
              </View>
            ))}
          </View>
          <ChunkyButton label="GOT IT" color={C.leaf} onPress={onClose} style={{ marginTop: 16 }} />
        </Chunky>
      </Pressable>
    </Pressable>
  </Modal>
);

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(42,26,16,0.55)', alignItems: 'center', justifyContent: 'center', padding: 16 },
  title: { fontFamily: F.display, fontSize: 30, color: C.ink, textAlign: 'center' },
  sub: { fontFamily: F.bold, fontSize: 13, color: C.inkSoft, textAlign: 'center' },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: C.cream,
    borderRadius: R.m,
    borderWidth: 2,
    borderColor: C.line,
    padding: 8,
  },
  art: { width: 50, height: 50, alignItems: 'center', justifyContent: 'center' },
  stepTitle: { fontFamily: F.display, fontSize: 16, color: C.ink },
  stepBody: { fontFamily: F.bold, fontSize: 12.5, color: C.inkSoft, lineHeight: 17 },
});
