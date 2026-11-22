import React from 'react';
import { View, Pressable, Text, StyleSheet, StyleProp, ViewStyle, TextStyle } from 'react-native';
import { C, F, OUTLINE, R, shade, onColor } from '../../theme';

interface ChunkyProps {
  children?: React.ReactNode;
  color?: string;
  depth?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  innerStyle?: StyleProp<ViewStyle>;
  shadowColor?: string;
  pressed?: boolean;
}

/** A surface with an ink outline and a solid offset shadow — the "sticker" look. */
export const Chunky: React.FC<ChunkyProps> = ({
  children,
  color = C.paper,
  depth = 5,
  radius = R.l,
  style,
  innerStyle,
  shadowColor = C.ink,
  pressed = false,
}) => (
  <View style={[{ paddingBottom: depth }, style]}>
    <View
      style={[
        StyleSheet.absoluteFill,
        { top: depth, borderRadius: radius, backgroundColor: shadowColor },
      ]}
    />
    <View
      style={[
        {
          backgroundColor: color,
          borderRadius: radius,
          borderWidth: OUTLINE,
          borderColor: C.ink,
          overflow: 'hidden',
          transform: [{ translateY: pressed ? depth - 1 : 0 }],
        },
        innerStyle,
      ]}
    >
      {children}
    </View>
  </View>
);

interface ChunkyButtonProps {
  label: string;
  onPress?: () => void;
  color?: string;
  textColor?: string;
  icon?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  disabled?: boolean;
  sublabel?: string;
}

export const ChunkyButton: React.FC<ChunkyButtonProps> = ({
  label,
  onPress,
  color = C.jollof,
  textColor,
  icon,
  size = 'md',
  style,
  textStyle,
  disabled,
  sublabel,
}) => {
  const pad = size === 'lg' ? 18 : size === 'md' ? 13 : 9;
  const fs = size === 'lg' ? 24 : size === 'md' ? 19 : 15;
  const depth = size === 'sm' ? 4 : 6;
  const tc = textColor || onColor(color);
  return (
    <Pressable onPress={disabled ? undefined : onPress} style={style} accessibilityRole="button" accessibilityLabel={label}>
      {({ pressed }) => (
        <Chunky
          color={disabled ? '#D9CBB5' : color}
          depth={depth}
          radius={R.pill}
          pressed={pressed && !disabled}
          shadowColor={C.ink}
          innerStyle={{ paddingVertical: pad, paddingHorizontal: pad + 10 }}
        >
          {/* glossy top highlight for a toy-like finish */}
          <View style={[styles.gloss, { backgroundColor: 'rgba(255,255,255,0.28)' }]} />
          <View style={styles.row}>
            {icon}
            <View style={{ alignItems: 'center' }}>
              <Text style={[{ fontFamily: F.display, fontSize: fs, color: disabled ? C.muted : tc, letterSpacing: 0.5 }, textStyle]}>
                {label}
              </Text>
              {sublabel ? (
                <Text style={{ fontFamily: F.heavy, fontSize: 11, color: disabled ? C.muted : tc, opacity: 0.85, marginTop: -2 }}>
                  {sublabel}
                </Text>
              ) : null}
            </View>
          </View>
        </Chunky>
      )}
    </Pressable>
  );
};

interface IconBubbleProps {
  onPress?: () => void;
  color?: string;
  size?: number;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  label: string;
}

export const IconBubble: React.FC<IconBubbleProps> = ({ onPress, color = C.paper, size = 46, children, style, label }) => (
  <Pressable onPress={onPress} style={style} accessibilityRole="button" accessibilityLabel={label} hitSlop={6}>
    {({ pressed }) => (
      <Chunky
        color={color}
        depth={4}
        radius={size / 2}
        pressed={pressed}
        innerStyle={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
      >
        {children}
      </Chunky>
    )}
  </Pressable>
);

export const Pill: React.FC<{ color?: string; children: React.ReactNode; style?: StyleProp<ViewStyle> }> = ({
  color = C.paper,
  children,
  style,
}) => (
  <Chunky color={color} depth={3} radius={R.pill} style={style} innerStyle={styles.pill}>
    {children}
  </Chunky>
);

export const darker = (c: string) => shade(c, 0.25);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  gloss: { position: 'absolute', left: 14, right: 14, top: 4, height: '38%', borderRadius: 999 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6 },
});
