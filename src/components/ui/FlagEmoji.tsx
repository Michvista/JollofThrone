import React from 'react';
import { Text, StyleSheet, StyleProp, TextStyle } from 'react-native';

interface FlagEmojiProps {
  flag: string;
  size?: number;
  accessibilityLabel?: string;
  style?: StyleProp<TextStyle>;
}

export const FlagEmoji: React.FC<FlagEmojiProps> = ({
  flag,
  size = 40,
  accessibilityLabel,
  style,
}) => {
  return (
    <Text
      accessible={true}
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel || `Flag of ${flag}`}
      style={[styles.emoji, { fontSize: size, lineHeight: size * 1.2 }, style]}
    >
      {flag}
    </Text>
  );
};

const styles = StyleSheet.create({
  emoji: {
    textAlign: 'center',
    includeFontPadding: false,
  },
});
