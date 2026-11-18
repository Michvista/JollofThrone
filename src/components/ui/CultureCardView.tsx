import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CultureCard } from '../../types/CultureCard';
import { TYPOGRAPHY } from '../../constants/typography';
import { LAYOUT } from '../../constants/layout';

interface CultureCardViewProps {
  card: CultureCard;
  accentColor?: string;
}

export const CultureCardView: React.FC<CultureCardViewProps> = ({
  card,
  accentColor = '#008751',
}) => {
  return (
    <View style={styles.card}>
      <Text style={[styles.title, { color: accentColor }]}>{card.title}</Text>
      <Text style={styles.body}>{card.body}</Text>

      <View style={styles.divider} />

      <View style={styles.didYouKnowSection}>
        <Text style={[styles.didYouKnowLabel, { color: accentColor }]}>
          DID YOU KNOW?
        </Text>
        <Text style={styles.didYouKnowText}>{card.didYouKnow}</Text>
      </View>

      <View style={styles.emojiContainer}>
        <Text style={styles.emoji}>{card.emoji}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: LAYOUT.radiusLarge,
    padding: LAYOUT.spacingL,
    ...LAYOUT.shadowCard,
  },
  title: {
    ...TYPOGRAPHY.titleMedium,
    fontSize: 24,
    marginBottom: LAYOUT.spacingM,
  },
  body: {
    ...TYPOGRAPHY.body,
    fontSize: 16,
    lineHeight: 26,
    color: '#2C3E50',
    marginBottom: LAYOUT.spacingM,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.08)',
    marginVertical: LAYOUT.spacingM,
  },
  didYouKnowSection: {
    backgroundColor: 'rgba(0, 0, 0, 0.03)',
    borderRadius: LAYOUT.radiusSmall,
    padding: LAYOUT.spacingM,
    marginBottom: LAYOUT.spacingM,
  },
  didYouKnowLabel: {
    ...TYPOGRAPHY.labelUpper,
    fontSize: 12,
    marginBottom: LAYOUT.spacingXS,
  },
  didYouKnowText: {
    ...TYPOGRAPHY.body,
    fontSize: 14,
    lineHeight: 20,
    color: '#4A5568',
  },
  emojiContainer: {
    alignItems: 'center',
    marginTop: LAYOUT.spacingS,
  },
  emoji: {
    fontSize: 48,
    textAlign: 'center',
  },
});
