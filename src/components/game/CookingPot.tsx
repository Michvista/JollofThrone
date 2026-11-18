import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FireFlame } from 'iconoir-react-native';
import { TYPOGRAPHY } from '../../constants/typography';
import { LAYOUT } from '../../constants/layout';

interface CookingPotProps {
  fillPercentage: number; // 0 to 100
  fillColor: string;
  isHitWrong?: boolean;
}

const CookingPotComponent: React.FC<CookingPotProps> = ({
  fillPercentage,
  fillColor,
  isHitWrong = false,
}) => {
  const clampedFill = Math.max(0, Math.min(100, fillPercentage));

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>YOUR POT</Text>
        <View style={styles.iconWrapper}>
          <FireFlame width={13} height={13} color="#F5D142" strokeWidth={2} />
        </View>
      </View>

      {/* Pot Frame */}
      <View
        style={[
          styles.potOuter,
          isHitWrong && styles.potOuterWrong,
        ]}
      >
        {/* Pot Rim */}
        <View style={styles.potRim} />

        {/* Pot Body / Cauldron */}
        <View style={styles.potInterior}>
          {/* Animated Stew Fill */}
          <View
            style={[
              styles.fillLevel,
              {
                height: `${clampedFill}%`,
                backgroundColor: isHitWrong ? '#E74C3C' : fillColor,
              },
            ]}
          />

          {/* Bubbling stew surface line */}
          {clampedFill > 0 && (
            <View
              style={[
                styles.stewSurface,
                { bottom: `${Math.min(96, clampedFill)}%` },
              ]}
            />
          )}

          {/* Percentage Indicator */}
          <View style={styles.percentContainer}>
            <Text style={styles.percentText}>{Math.round(clampedFill)}%</Text>
          </View>
        </View>

        {/* Pot handles */}
        <View style={styles.leftHandle} />
        <View style={styles.rightHandle} />
      </View>
    </View>
  );
};

export const CookingPot = React.memo(CookingPotComponent);

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width: 140,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  iconWrapper: {
    marginLeft: 4,
  },
  label: {
    ...TYPOGRAPHY.labelUpper,
    color: '#F5D142',
    fontSize: 11,
    letterSpacing: 0.8,
  },
  potOuter: {
    width: 110,
    height: 80,
    position: 'relative',
    alignItems: 'center',
  },
  potOuterWrong: {
    transform: [{ scale: 1.05 }],
  },
  potRim: {
    width: 120,
    height: 10,
    backgroundColor: '#3A3A3C',
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#555555',
    zIndex: 5,
  },
  potInterior: {
    width: 100,
    height: 70,
    backgroundColor: '#1C1C1E',
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    borderWidth: 2,
    borderColor: '#48484A',
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'flex-end',
  },
  fillLevel: {
    width: '100%',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    opacity: 0.9,
  },
  stewSurface: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: '#FFE082',
    opacity: 0.8,
  },
  percentContainer: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  percentText: {
    ...TYPOGRAPHY.score,
    fontSize: 18,
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  leftHandle: {
    position: 'absolute',
    left: -10,
    top: 20,
    width: 12,
    height: 18,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#555555',
    backgroundColor: 'transparent',
  },
  rightHandle: {
    position: 'absolute',
    right: -10,
    top: 20,
    width: 12,
    height: 18,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#555555',
    backgroundColor: 'transparent',
  },
});
