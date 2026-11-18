import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Timer, Hourglass } from 'iconoir-react-native';
import { TYPOGRAPHY } from '../../constants/typography';
import { LAYOUT } from '../../constants/layout';

interface GameTimerProps {
  secondsRemaining: number;
}

export const GameTimer: React.FC<GameTimerProps> = ({ secondsRemaining }) => {
  const isUrgent = secondsRemaining <= 15;
  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const formattedTime = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

  const iconColor = isUrgent ? '#FF6B6B' : '#F5F5F0';

  return (
    <View
      style={[
        styles.container,
        isUrgent && styles.urgentContainer,
      ]}
    >
      <View style={styles.iconWrapper}>
        {isUrgent ? (
          <Hourglass width={15} height={15} color={iconColor} strokeWidth={2.2} />
        ) : (
          <Timer width={15} height={15} color={iconColor} strokeWidth={2.2} />
        )}
      </View>
      <Text style={[styles.timeText, isUrgent && styles.urgentText]}>
        {formattedTime}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    paddingHorizontal: LAYOUT.spacingM,
    paddingVertical: LAYOUT.spacingXS + 2,
    borderRadius: LAYOUT.radiusPill,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  urgentContainer: {
    backgroundColor: 'rgba(231, 76, 60, 0.4)',
    borderColor: '#E74C3C',
  },
  iconWrapper: {
    marginRight: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timeText: {
    ...TYPOGRAPHY.score,
    fontSize: 16,
    color: '#F5F5F0',
  },
  urgentText: {
    color: '#FF6B6B',
    fontWeight: '800',
  },
});
