import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TYPOGRAPHY } from '../../constants/typography';
import { LAYOUT } from '../../constants/layout';

interface DishBadgeProps {
  name: string;
  nativeName?: string;
  color?: string;
}

export const DishBadge: React.FC<DishBadgeProps> = ({
  name,
  nativeName,
  color = '#F5D142',
}) => {
  return (
    <View style={[styles.badge, { borderColor: color }]}>
      <Text style={[styles.text, { color }]}>
        {name}
        {nativeName ? ` (${nativeName})` : ''}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: LAYOUT.spacingM,
    paddingVertical: LAYOUT.spacingXS + 2,
    borderRadius: LAYOUT.radiusPill,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderWidth: 1,
    alignSelf: 'center',
    marginVertical: LAYOUT.spacingXS,
  },
  text: {
    ...TYPOGRAPHY.labelUpper,
    fontSize: 11,
  },
});
