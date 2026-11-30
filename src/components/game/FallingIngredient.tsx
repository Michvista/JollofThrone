import React, { useEffect } from 'react';
import { StyleSheet, Text, Pressable, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withRepeat,
  withSequence,
  runOnJS,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';
import { Ingredient } from '../../types/Ingredient';
import { C, F } from '../../theme';
import { FoodIcon } from '../art/FoodIcon';
import { UiIcon } from '../art/UiIcon';

export const TOKEN = 64;

interface FallingIngredientProps {
  id: string;
  ingredient: Ingredient;
  isCorrect: boolean;
  isGolden?: boolean;
  xNormalized: number;
  fallDuration: number;
  fallDistance: number;
  fieldWidth: number;
  ringColor: string;
  /** first-round coaching: label tokens TAP / SKIP */
  coach?: boolean;
  /** fired the instant the finger touches down (score, sound, haptics) */
  onTap: (id: string, ingredientId: string, isCorrect: boolean, isGolden?: boolean) => void;
  /** fired after the pop/shake animation, to unmount the token */
  onRemove: (id: string) => void;
  onMiss: (id: string) => void;
}

const FallingIngredientComponent: React.FC<FallingIngredientProps> = ({
  id,
  ingredient,
  isCorrect,
  isGolden,
  xNormalized,
  fallDuration,
  fallDistance,
  fieldWidth,
  ringColor,
  coach,
  onTap,
  onRemove,
  onMiss,
}) => {
  const translateY = useSharedValue(-TOKEN - 10);
  const scale = useSharedValue(0.4);
  const rot = useSharedValue(0);
  const shakeX = useSharedValue(0);
  const flash = useSharedValue(0);
  const tapped = useSharedValue(false);

  const startX = Math.max(8, Math.min(fieldWidth - TOKEN - 8, xNormalized * fieldWidth));
  const spinDir = xNormalized > 0.5 ? -1 : 1;

  useEffect(() => {
    scale.value = withSpring(1, { damping: 9, stiffness: 180 });
    rot.value = withRepeat(
      withSequence(
        withTiming(8 * spinDir, { duration: 520, easing: Easing.inOut(Easing.quad) }),
        withTiming(-8 * spinDir, { duration: 520, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      true
    );
    translateY.value = withTiming(
      fallDistance,
      { duration: isGolden ? fallDuration * 0.8 : fallDuration, easing: Easing.in(Easing.quad) },
      (finished) => {
        if (finished && !tapped.value) runOnJS(onMiss)(id);
      }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePress = () => {
    if (tapped.value) return;
    tapped.value = true;
    // respond immediately: the falling token must not wait for its own animation
    onTap(id, ingredient.id, isCorrect, isGolden);
    cancelAnimation(translateY); // freeze the fall where it was touched
    if (isCorrect) {
      flash.value = 1;
      scale.value = withSequence(
        withTiming(1.35, { duration: 90 }),
        withTiming(0, { duration: 140 }, () => runOnJS(onRemove)(id))
      );
    } else {
      flash.value = -1;
      shakeX.value = withSequence(
        withTiming(10, { duration: 50 }),
        withTiming(-10, { duration: 50 }),
        withTiming(6, { duration: 50 }),
        withTiming(0, { duration: 80 }, () => runOnJS(onRemove)(id))
      );
    }
  };

  const anim = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { translateX: shakeX.value },
      { scale: scale.value },
      { rotate: `${rot.value}deg` },
    ],
  }));
  const faceAnim = useAnimatedStyle(() => ({
    backgroundColor: flash.value === 1 ? C.leaf : flash.value === -1 ? C.chili : isGolden ? C.palm : C.white,
  }));

  return (
    <Animated.View style={[styles.wrap, { left: startX }, anim]}>
      <Pressable onPressIn={handlePress} hitSlop={18} accessibilityLabel={ingredient.label} accessibilityRole="button">
        {coach && (
          <View style={[styles.coach, { backgroundColor: isGolden ? C.palmDark : isCorrect ? C.leaf : C.chili }]}>
            <UiIcon name={isCorrect ? 'tap' : 'ban'} size={12} />
            <Text style={styles.coachText}>{isGolden ? 'BONUS!' : isCorrect ? 'TAP!' : 'SKIP'}</Text>
          </View>
        )}
        <View style={styles.shadow} />
        <Animated.View style={[styles.face, { borderColor: C.ink }, faceAnim]}>
          <View style={[styles.ring, { borderColor: isGolden ? C.palmDark : ringColor }]} />
          <View style={styles.gloss} />
          <FoodIcon id={ingredient.id} size={46} />
        </Animated.View>
        <View style={[styles.label, isGolden && { backgroundColor: C.palmDark }]}>
          <Text style={styles.labelText} numberOfLines={1}>
            {ingredient.label}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
};

export const FallingIngredient = React.memo(FallingIngredientComponent);

const styles = StyleSheet.create({
  wrap: { position: 'absolute', top: 0, width: TOKEN, alignItems: 'center', zIndex: 50 },
  shadow: {
    position: 'absolute',
    top: 5,
    width: TOKEN,
    height: TOKEN,
    borderRadius: TOKEN / 2,
    backgroundColor: C.ink,
  },
  face: {
    width: TOKEN,
    height: TOKEN,
    borderRadius: TOKEN / 2,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  ring: {
    position: 'absolute',
    top: 3,
    left: 3,
    right: 3,
    bottom: 3,
    borderRadius: TOKEN,
    borderWidth: 3,
    opacity: 0.55,
  },
  gloss: {
    position: 'absolute',
    top: 6,
    left: 13,
    width: 18,
    height: 9,
    borderRadius: 9,
    backgroundColor: 'rgba(255,255,255,0.85)',
    transform: [{ rotate: '-25deg' }],
  },
  emoji: { fontSize: 32, textAlign: 'center' },
  sparkle: { position: 'absolute', top: 0, right: 2, fontSize: 14 },
  label: {
    marginTop: 4,
    backgroundColor: C.ink,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    maxWidth: 104,
  },
  coach: {
    position: 'absolute',
    top: -24,
    alignSelf: 'center',
    zIndex: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: C.ink,
    paddingHorizontal: 7,
    paddingVertical: 1,
  },
  coachText: { fontFamily: F.display, fontSize: 12, color: C.white },
  labelText: { fontFamily: F.heavy, fontSize: 10, color: C.white },
});
