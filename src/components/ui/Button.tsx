import React, { useRef } from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  Animated,
  ViewStyle,
  TextStyle,
  StyleProp,
  View,
} from 'react-native';
import { TYPOGRAPHY } from '../../constants/typography';
import { LAYOUT } from '../../constants/layout';
import { ANIMATIONS } from '../../constants/animations';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'ghost' | 'text';
  color?: string;
  textColor?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  color = '#008751',
  textColor,
  disabled = false,
  style,
  icon,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: ANIMATIONS.buttonPressScale,
      useNativeDriver: true,
      damping: ANIMATIONS.springConfig.damping,
      stiffness: ANIMATIONS.springConfig.stiffness,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      damping: ANIMATIONS.springConfig.damping,
      stiffness: ANIMATIONS.springConfig.stiffness,
    }).start();
  };

  const getContainerStyle = (): StyleProp<ViewStyle> => {
    if (variant === 'primary') {
      return [
        styles.primaryContainer,
        { backgroundColor: disabled ? 'rgba(255,255,255,0.2)' : color },
      ];
    }
    if (variant === 'ghost') {
      return [
        styles.ghostContainer,
        { borderColor: disabled ? 'rgba(255,255,255,0.2)' : color },
      ];
    }
    return styles.textContainer;
  };

  const getTextStyle = (): StyleProp<TextStyle> => {
    if (variant === 'primary') {
      return [
        styles.primaryText,
        textColor ? { color: textColor } : null,
        disabled ? { opacity: 0.5 } : null,
      ];
    }
    if (variant === 'ghost') {
      return [
        styles.ghostText,
        { color: textColor || color },
        disabled ? { opacity: 0.5 } : null,
      ];
    }
    return [
      styles.textOnly,
      { color: textColor || color },
      disabled ? { opacity: 0.5 } : null,
    ];
  };

  return (
    <Animated.View style={[{ transform: [{ scale: scaleAnim }] }, style]}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        accessibilityRole="button"
        style={getContainerStyle()}
      >
        <View style={styles.contentRow}>
          {icon && <View style={styles.iconWrapper}>{icon}</View>}
          <Text style={getTextStyle()}>{title}</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  primaryContainer: {
    height: 56,
    borderRadius: LAYOUT.radiusPill,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: LAYOUT.spacingL,
    ...LAYOUT.shadowCard,
  },
  ghostContainer: {
    height: 52,
    borderRadius: LAYOUT.radiusPill,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: LAYOUT.spacingL,
    borderWidth: 1.5,
    backgroundColor: 'transparent',
  },
  textContainer: {
    paddingVertical: LAYOUT.spacingS,
    paddingHorizontal: LAYOUT.spacingM,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapper: {
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: {
    ...TYPOGRAPHY.button,
    color: '#FFFFFF',
  },
  ghostText: {
    ...TYPOGRAPHY.button,
  },
  textOnly: {
    ...TYPOGRAPHY.button,
    textDecorationLine: 'underline',
  },
});
