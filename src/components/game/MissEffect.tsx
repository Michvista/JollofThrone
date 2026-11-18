import React, { useEffect, useRef } from 'react';
import { StyleSheet, Animated, Text, View } from 'react-native';
import { TYPOGRAPHY } from '../../constants/typography';

interface MissEffectProps {
  triggerKey: number; // Increment whenever a wrong ingredient is tapped
}

export const MissEffect: React.FC<MissEffectProps> = ({ triggerKey }) => {
  const flashAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (triggerKey > 0) {
      flashAnim.setValue(0.6);
      Animated.timing(flashAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [triggerKey]);

  if (triggerKey === 0) return null;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.overlay,
        {
          opacity: flashAnim,
        },
      ]}
    >
      <View style={styles.banner}>
        <Text style={styles.text}>WRONG INGREDIENT! -2% ❌</Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(231, 76, 60, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 85,
  },
  banner: {
    backgroundColor: '#E74C3C',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  text: {
    ...TYPOGRAPHY.labelUpper,
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
