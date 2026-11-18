import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, Animated, View } from 'react-native';
import { FireFlame } from 'iconoir-react-native';
import { TYPOGRAPHY } from '../../constants/typography';
import { LAYOUT } from '../../constants/layout';

interface ComboFlashProps {
  combo: number;
}

export const ComboFlash: React.FC<ComboFlashProps> = ({ combo }) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (combo >= 3) {
      scaleAnim.setValue(0.5);
      opacityAnim.setValue(1);

      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1.2,
          friction: 4,
          tension: 100,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.delay(400),
          Animated.timing(opacityAnim, {
            toValue: 0,
            duration: 350,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    }
  }, [combo]);

  if (combo < 3) return null;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.container,
        {
          opacity: opacityAnim,
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      <View style={styles.badge}>
        <View style={styles.titleRow}>
          <Text style={styles.comboText}>COMBO x{combo}</Text>
          <View style={styles.iconWrapper}>
            <FireFlame width={22} height={22} color="#FFFFFF" strokeWidth={2.5} />
          </View>
        </View>
        <Text style={styles.subText}>POT ACCELERATION ACTIVE!</Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: '35%',
    alignSelf: 'center',
    zIndex: 90,
  },
  badge: {
    backgroundColor: '#F39C12',
    paddingHorizontal: LAYOUT.spacingL,
    paddingVertical: LAYOUT.spacingS + 2,
    borderRadius: LAYOUT.radiusPill,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    shadowColor: '#F39C12',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconWrapper: {
    marginLeft: 6,
  },
  comboText: {
    ...TYPOGRAPHY.titleMedium,
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
  },
  subText: {
    ...TYPOGRAPHY.labelUpper,
    color: '#FFFFFF',
    fontSize: 9,
    marginTop: 2,
  },
});
