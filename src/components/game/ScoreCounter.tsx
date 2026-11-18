import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { TYPOGRAPHY } from '../../constants/typography';
import { LAYOUT } from '../../constants/layout';

interface ScoreCounterProps {
  score: number;
}

export const ScoreCounter: React.FC<ScoreCounterProps> = ({ score }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.25,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 120,
        useNativeDriver: true,
      }),
    ]).start();
  }, [score]);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>SCORE</Text>
      <Animated.Text
        style={[
          styles.scoreNumber,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        {score}
      </Animated.Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    paddingHorizontal: LAYOUT.spacingM,
    paddingVertical: LAYOUT.spacingXS,
    borderRadius: LAYOUT.radiusPill,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    minWidth: 80,
  },
  label: {
    ...TYPOGRAPHY.labelUpper,
    fontSize: 9,
    color: '#9B9B8F',
    letterSpacing: 1,
  },
  scoreNumber: {
    ...TYPOGRAPHY.score,
    fontSize: 18,
    color: '#F5D142',
  },
});
