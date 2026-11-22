import React, { useEffect, useRef } from 'react';
import { View, Animated, Easing, StyleSheet, Text } from 'react-native';
import Svg, { Path, Ellipse, Defs, LinearGradient, RadialGradient, Stop, G, Rect, Circle } from 'react-native-svg';
import { C, F, tint, shade } from '../../theme';

interface PotProps {
  size?: number;           // rendered width
  fill?: number;           // 0-100
  color?: string;          // stew colour
  fire?: boolean;
  steam?: boolean;
  showPercent?: boolean;
  shake?: boolean;
  crown?: boolean;
  metal?: 'iron' | 'enamel';
  enamelColor?: string;
}

/** 2.5D cast-iron cooking pot on a wood fire. Pure SVG, animated with RN Animated. */
export const Pot: React.FC<PotProps> = ({
  size = 200,
  fill = 0,
  color = '#D9481C',
  fire = true,
  steam = true,
  showPercent = false,
  shake = false,
  crown = false,
  metal = 'iron',
  enamelColor = C.leaf,
}) => {
  const h = size * 0.92;
  const flicker = useRef(new Animated.Value(0)).current;
  const steamT = useRef(new Animated.Value(0)).current;
  const shakeX = useRef(new Animated.Value(0)).current;
  const level = useRef(new Animated.Value(fill)).current;

  useEffect(() => {
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(flicker, { toValue: 1, duration: 180, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(flicker, { toValue: 0.3, duration: 140, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(flicker, { toValue: 0.8, duration: 200, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(flicker, { toValue: 0, duration: 160, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    );
    const s = Animated.loop(Animated.timing(steamT, { toValue: 1, duration: 2600, easing: Easing.linear, useNativeDriver: true }));
    a.start();
    s.start();
    return () => { a.stop(); s.stop(); };
  }, [flicker, steamT]);

  useEffect(() => {
    Animated.spring(level, { toValue: fill, friction: 6, useNativeDriver: false }).start();
  }, [fill, level]);

  useEffect(() => {
    if (!shake) return;
    Animated.sequence([
      Animated.timing(shakeX, { toValue: 7, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: -7, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: 4, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  }, [shake, shakeX]);

  const f = Math.max(0, Math.min(100, fill)) / 100;
  const body = metal === 'iron' ? ['#5A4336', '#2B1D15'] : [tint(enamelColor, 0.15), shade(enamelColor, 0.35)];
  const rim = metal === 'iron' ? '#6B5142' : tint(enamelColor, 0.3);
  // stew surface grows as level rises
  const srx = 18 + 48 * f;
  const sry = 3 + 9 * f;
  const scy = 66 - 2 * f;
  const flameScale = flicker.interpolate({ inputRange: [0, 1], outputRange: [0.88, 1.08] });

  return (
    <Animated.View style={{ width: size, height: h, transform: [{ translateX: shakeX }] }}>
      {/* fire */}
      {fire && (
        <Animated.View style={[styles.abs, { left: size * 0.22, width: size * 0.56, bottom: 0, height: h * 0.3, transform: [{ scaleY: flameScale }] }]}>
          <Svg width="100%" height="100%" viewBox="0 0 112 50" preserveAspectRatio="none">
            <Path d="M10 50 C4 36 18 30 16 14 C26 24 30 30 30 50Z" fill={C.chili} stroke={C.ink} strokeWidth={2} />
            <Path d="M30 50 C24 30 40 22 38 2 C54 18 58 30 56 50Z" fill={C.jollof} stroke={C.ink} strokeWidth={2} />
            <Path d="M56 50 C52 32 66 26 70 6 C82 22 86 34 82 50Z" fill={C.chili} stroke={C.ink} strokeWidth={2} />
            <Path d="M80 50 C76 38 88 32 94 16 C102 28 106 38 102 50Z" fill={C.jollof} stroke={C.ink} strokeWidth={2} />
            <Path d="M40 50 C38 40 46 34 47 24 C54 32 58 40 56 50Z" fill={C.palm} />
            <Path d="M66 50 C64 42 70 38 72 30 C78 38 80 44 78 50Z" fill={C.palm} />
          </Svg>
        </Animated.View>
      )}
      <Svg width={size} height={h} viewBox="0 0 200 184" style={styles.abs}>
        <Defs>
          <LinearGradient id="potBody" x1="0" y1="0" x2="1" y2="0.3">
            <Stop offset="0" stopColor={body[0]} />
            <Stop offset="1" stopColor={body[1]} />
          </LinearGradient>
          <RadialGradient id="stew" cx="0.45" cy="0.4" r="0.7">
            <Stop offset="0" stopColor={tint(color, 0.45)} />
            <Stop offset="0.6" stopColor={tint(color, 0.15)} />
            <Stop offset="1" stopColor={shade(color, 0.15)} />
          </RadialGradient>
        </Defs>
        {/* logs */}
        {fire && (
          <G>
            <Rect x="44" y="164" width="112" height="14" rx="7" fill="#8A5A3B" stroke={C.ink} strokeWidth={3} transform="rotate(-8 100 171)" />
            <Rect x="44" y="164" width="112" height="14" rx="7" fill="#A56C46" stroke={C.ink} strokeWidth={3} transform="rotate(8 100 171)" />
          </G>
        )}
        {/* handles */}
        <Path d="M22 74 C4 72 4 98 24 98" stroke={C.ink} strokeWidth={11} fill="none" strokeLinecap="round" />
        <Path d="M22 74 C4 72 4 98 24 98" stroke={rim} strokeWidth={5} fill="none" strokeLinecap="round" />
        <Path d="M178 74 C196 72 196 98 176 98" stroke={C.ink} strokeWidth={11} fill="none" strokeLinecap="round" />
        <Path d="M178 74 C196 72 196 98 176 98" stroke={rim} strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* body */}
        <Path d="M20 64 C18 120 46 156 100 158 C154 156 182 120 180 64 Z" fill="url(#potBody)" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
        {/* body highlight */}
        <Path d="M36 82 C36 112 50 134 72 144" stroke="rgba(255,255,255,0.28)" strokeWidth={7} fill="none" strokeLinecap="round" />
        <Path d="M44 78 C44 86 45 92 47 98" stroke="rgba(255,255,255,0.5)" strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* rim */}
        <Ellipse cx="100" cy="64" rx="84" ry="22" fill={rim} stroke={C.ink} strokeWidth={4} />
        <Ellipse cx="100" cy="66" rx="70" ry="15" fill="#140C08" />
        {/* stew */}
        {f > 0 && (
          <G>
            <Ellipse cx="100" cy={scy} rx={srx} ry={sry} fill="url(#stew)" />
            {f > 0.25 && (
              <G fill={tint(color, 0.5)}>
                <Circle cx={100 - srx * 0.45} cy={scy - sry * 0.1} r={2.4} />
                <Circle cx={100 + srx * 0.3} cy={scy + sry * 0.3} r={3} />
                <Circle cx={100 + srx * 0.05} cy={scy - sry * 0.35} r={1.8} />
                <Circle cx={100 - srx * 0.15} cy={scy + sry * 0.45} r={2} />
              </G>
            )}
            {f > 0.5 && (
              <G fill={C.leaf}>
                <Rect x={100 + srx * 0.5} y={scy - 3} width={6} height={3} rx={1.5} transform={`rotate(25 ${100 + srx * 0.5} ${scy})`} />
                <Rect x={100 - srx * 0.65} y={scy + 1} width={6} height={3} rx={1.5} transform={`rotate(-20 ${100 - srx * 0.65} ${scy})`} />
              </G>
            )}
          </G>
        )}
        {/* rim front lip for depth */}
        <Path d="M16 64 C20 84 58 88 100 88 C142 88 180 84 184 64" stroke={C.ink} strokeWidth={4} fill="none" />
        <Path d="M30 72 C60 82 140 82 170 72" stroke="rgba(255,255,255,0.18)" strokeWidth={4} fill="none" strokeLinecap="round" />
      </Svg>

      {/* steam puffs */}
      {steam && f > 0.05 && [0, 1, 2].map((i) => {
        const t = Animated.modulo(Animated.add(steamT, i / 3), 1);
        return (
          <Animated.View
            key={i}
            pointerEvents="none"
            style={[
              styles.puff,
              {
                width: size * 0.13,
                height: size * 0.13,
                borderRadius: size,
                left: size * (0.36 + i * 0.12),
                top: h * 0.12,
                opacity: t.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.85, 0] }),
                transform: [
                  { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.45] }) },
                  { translateX: t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, (i - 1) * 8 + 6, (i - 1) * 4] }) },
                  { scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.6] }) },
                ],
              },
            ]}
          />
        );
      })}

      {crown && (
        <View style={[styles.abs, { top: -size * 0.2, left: 0, right: 0, alignItems: 'center' }]}>
          <Svg width={size * 0.42} height={size * 0.3} viewBox="0 0 84 60">
            <Path d="M6 50 L4 14 L24 30 L42 4 L60 30 L80 14 L78 50 Z" fill={C.palm} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
            <Rect x="4" y="46" width="76" height="11" rx="4" fill={C.palmDark} stroke={C.ink} strokeWidth={4} />
            <Circle cx="42" cy="30" r="5" fill={C.chili} stroke={C.ink} strokeWidth={2.5} />
            <Circle cx="22" cy="40" r="3.5" fill={C.leaf} stroke={C.ink} strokeWidth={2} />
            <Circle cx="62" cy="40" r="3.5" fill={C.leaf} stroke={C.ink} strokeWidth={2} />
            <Path d="M14 22 L16 40" stroke="rgba(255,255,255,0.6)" strokeWidth={3} strokeLinecap="round" />
          </Svg>
        </View>
      )}

      {showPercent && (
        <View style={[styles.abs, { left: 0, right: 0, top: h * 0.56, alignItems: 'center' }]} pointerEvents="none">
          <Text style={[styles.pct, { fontSize: size * 0.17 }]}>{Math.round(fill)}%</Text>
        </View>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  puff: { position: 'absolute', backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: 'rgba(42,26,16,0.15)' },
  pct: {
    fontFamily: F.display,
    color: '#FFFFFF',
    textShadowColor: C.ink,
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 0,
  },
});
