import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Lock } from 'iconoir-react-native';
import { TYPOGRAPHY } from '../../constants/typography';

interface LockedOverlayProps {
  difficulty?: number;
}

export const LockedOverlay: React.FC<LockedOverlayProps> = ({ difficulty }) => {
  return (
    <View style={styles.overlay}>
      <View style={styles.iconContainer}>
        <Lock width={26} height={26} color="#FFFFFF" strokeWidth={2} />
      </View>
      <Text style={styles.lockedText}>LOCKED</Text>
      {difficulty ? (
        <Text style={styles.subText}>Beat previous country to unlock</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(13, 13, 13, 0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
    zIndex: 10,
    padding: 12,
  },
  iconContainer: {
    marginBottom: 6,
  },
  lockedText: {
    ...TYPOGRAPHY.labelUpper,
    color: '#F5F5F0',
    fontSize: 12,
    letterSpacing: 1.5,
  },
  subText: {
    ...TYPOGRAPHY.label,
    color: '#9B9B8F',
    fontSize: 10,
    marginTop: 4,
    textAlign: 'center',
  },
});
