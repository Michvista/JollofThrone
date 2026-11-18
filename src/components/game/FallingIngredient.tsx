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
  Easing,
} from 'react-native-reanimated';
import { Ingredient } from '../../types/Ingredient';
import { TYPOGRAPHY } from '../../constants/typography';
import { GAME_CONFIG } from '../../constants/gameConfig';
import { ANIMATIONS } from '../../constants/animations';

interface FallingIngredientProps {
  id: string;
  ingredient: Ingredient;
  isCorrect: boolean;
  xNormalized: number;
  fallDuration: number;
  screenHeight: number;
  screenWidth: number;
  primaryColor: string;
  accentColor: string;
  onTap: (id: string, isCorrect: boolean, x: number, y: number) => void;
  onMiss: (id: string) => void;
}

const FallingIngredientComponent: React.FC<FallingIngredientProps> = ({
  id,
  ingredient,
  isCorrect,
  xNormalized,
  fallDuration,
  screenHeight,
  screenWidth,
  primaryColor,
  accentColor,
  onTap,
  onMiss,
}) => {
  const translateY = useSharedValue(-60);
  const scale = useSharedValue(0.6);
  const wobbleRotation = useSharedValue(0);
  const shakeX = useSharedValue(0);
  const tapFlash = useSharedValue(0); // 0: normal, 1: correct, -1: wrong
  const isTapped = useSharedValue(false);

  const startX = Math.max(10, Math.min(screenWidth - GAME_CONFIG.INGREDIENT_SIZE - 10, xNormalized * screenWidth));
  const targetY = screenHeight - 150;

  useEffect(() => {
    // Mount spring scale
    scale.value = withSpring(1.0, ANIMATIONS.springConfig);

    // Subtle sinusoidal wobble while falling (max 2 deg)
    wobbleRotation.value = withRepeat(
      withSequence(
        withTiming(2, { duration: 450, easing: Easing.inOut(Easing.quad) }),
        withTiming(-2, { duration: 450, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      true
    );

    // Continuous smooth Y fall without setState
    translateY.value = withTiming(
      targetY,
      {
        duration: fallDuration,
        easing: Easing.linear,
      },
      (finished) => {
        if (finished && !isTapped.value) {
          runOnJS(onMiss)(id);
        }
      }
    );
  }, []);

  const handlePress = () => {
    if (isTapped.value) return;
    isTapped.value = true;

    if (isCorrect) {
      tapFlash.value = 1;
      scale.value = withSequence(
        withTiming(1.3, { duration: 120 }),
        withTiming(0, { duration: 130 }, () => {
          runOnJS(onTap)(id, isCorrect, startX, translateY.value);
        })
      );
    } else {
      tapFlash.value = -1;
      shakeX.value = withSequence(
        withTiming(8, { duration: 60 }),
        withTiming(-8, { duration: 60 }),
        withTiming(4, { duration: 60 }),
        withTiming(0, { duration: 120 }, () => {
          runOnJS(onTap)(id, isCorrect, startX, translateY.value);
        })
      );
    }
  };

  const animatedStyle = useAnimatedStyle(() => {
    let backgroundColor = 'rgba(255, 255, 255, 0.12)';
    if (tapFlash.value === 1) {
      backgroundColor = accentColor;
    } else if (tapFlash.value === -1) {
      backgroundColor = '#E74C3C';
    } else {
      backgroundColor = primaryColor ? `${primaryColor}33` : 'rgba(255, 255, 255, 0.15)';
    }

    return {
      transform: [
        { translateY: translateY.value },
        { translateX: shakeX.value },
        { scale: scale.value },
        { rotate: `${wobbleRotation.value}deg` },
      ],
      backgroundColor,
    };
  });

  return (
    <Animated.View
      style={[
        styles.container,
        { left: startX },
        animatedStyle,
      ]}
    >
      <Pressable
        onPress={handlePress}
        style={styles.pressable}
        hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
      >
        <Text style={styles.emoji}>{ingredient.emoji}</Text>
        <View style={styles.labelContainer}>
          <Text style={styles.label} numberOfLines={1}>
            {ingredient.label}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
};

export const FallingIngredient = React.memo(FallingIngredientComponent);

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: GAME_CONFIG.INGREDIENT_SIZE,
    height: GAME_CONFIG.INGREDIENT_SIZE,
    borderRadius: GAME_CONFIG.INGREDIENT_SIZE / 2,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 50,
  },
  pressable: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 28,
    textAlign: 'center',
  },
  labelContainer: {
    position: 'absolute',
    bottom: -16,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
  },
  label: {
    ...TYPOGRAPHY.label,
    fontSize: 9,
    color: '#F5F5F0',
    textAlign: 'center',
  },
});
