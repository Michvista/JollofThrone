import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing, Pressable } from 'react-native';
import Svg, { Path, G, Defs, Pattern, Line, Rect, Polyline, Circle } from 'react-native-svg';
import { COUNTRY_SHAPES, CONTEXT_SHAPES, MAP_VIEWBOX } from '../../data/map/westAfricaShapes';
import { Country } from '../../types/Country';
import { C, tint } from '../../theme';
import { UiIcon } from '../art/UiIcon';

interface Props {
  width: number;
  countries: Country[];
  isUnlocked: (id: string) => boolean;
  isConquered: (id: string) => boolean;
  selectedId: string;
  nextId?: string;
  night?: boolean;
  onSelect: (id: string) => void;
}

const Pulse: React.FC<{ color: string }> = ({ color }) => {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(Animated.timing(t, { toValue: 1, duration: 1600, easing: Easing.out(Easing.quad), useNativeDriver: true }));
    a.start();
    return () => a.stop();
  }, [t]);
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.pulse,
        {
          borderColor: color,
          opacity: t.interpolate({ inputRange: [0, 1], outputRange: [0.9, 0] }),
          transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.6, 2.4] }) }],
        },
      ]}
    />
  );
};

const Steam: React.FC<{ delay: number }> = ({ delay }) => {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(t, { toValue: 1, duration: 2200, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(t, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    );
    a.start();
    return () => a.stop();
  }, [t, delay]);
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.steam,
        {
          opacity: t.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.9, 0] }),
          transform: [
            { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -22] }) },
            { scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1.4] }) },
          ],
        },
      ]}
    />
  );
};

/** Illustrated, tappable map of the 16 arenas, built from real country outlines. */
export const WestAfricaMap: React.FC<Props> = ({
  width,
  countries,
  isUnlocked,
  isConquered,
  selectedId,
  nextId,
  night,
  onSelect,
}) => {
  const k = width / MAP_VIEWBOX.width;
  const height = MAP_VIEWBOX.height * k;
  const route = countries
    .filter((c) => isUnlocked(c.id) && COUNTRY_SHAPES[c.id])
    .map((c) => `${COUNTRY_SHAPES[c.id].px},${COUNTRY_SHAPES[c.id].py}`)
    .join(' ');
  const sel = COUNTRY_SHAPES[selectedId];
  const selCountry = countries.find((c) => c.id === selectedId);

  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height} viewBox={`0 0 ${MAP_VIEWBOX.width} ${MAP_VIEWBOX.height}`}>
        <Defs>
          <Pattern id="waves" width="24" height="12" patternUnits="userSpaceOnUse">
            <Path d="M0 8 Q6 3 12 8 T24 8" stroke={tint(C.skyDeep, 0.55)} strokeWidth={1.2} fill="none" />
          </Pattern>
          <Pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <Line x1="0" y1="0" x2="0" y2="6" stroke="#CDB894" strokeWidth={2} />
          </Pattern>
        </Defs>
        <Rect width={MAP_VIEWBOX.width} height={MAP_VIEWBOX.height} fill={C.ocean} />
        <Rect width={MAP_VIEWBOX.width} height={MAP_VIEWBOX.height} fill="url(#waves)" />
        <G fill="#F3E6CC" stroke="#D9C59F" strokeWidth={0.8}>
          {CONTEXT_SHAPES.map((d, i) => (
            <Path key={i} d={d} />
          ))}
        </G>
        {countries.map((c) => {
          const s = COUNTRY_SHAPES[c.id];
          if (!s || c.id === selectedId) return null;
          const open = isUnlocked(c.id);
          const won = isConquered(c.id);
          return (
            <G key={c.id} onPress={() => onSelect(c.id)}>
              <Path
                d={s.d}
                fill={open ? (won ? c.palette.primary : tint(c.palette.primary, 0.45)) : '#EADBBE'}
                stroke={C.ink}
                strokeWidth={1.1}
                strokeLinejoin="round"
              />
              {!open && <Path d={s.d} fill="url(#hatch)" opacity={0.9} />}
            </G>
          );
        })}
        {sel && selCountry && (
          <G onPress={() => onSelect(selectedId)}>
            <Path d={sel.d} fill={C.ink} transform="translate(0,3)" />
            <Path
              d={sel.d}
              fill={isUnlocked(selectedId) ? selCountry.palette.primary : '#DCC9A4'}
              stroke={C.ink}
              strokeWidth={2}
              strokeLinejoin="round"
              transform="translate(0,-1.5)"
            />
          </G>
        )}
        <Polyline points={route} fill="none" stroke={C.ink} strokeWidth={2.4} strokeDasharray="1 5" strokeLinecap="round" opacity={0.75} />
        {night && <Rect width={MAP_VIEWBOX.width} height={MAP_VIEWBOX.height} fill="#1B2A5C" opacity={0.16} />}
        {night ? (
          <G>
            <Circle cx={372} cy={26} r={11} fill="#FFF6CF" stroke={C.ink} strokeWidth={1.5} />
            <Circle cx={377} cy={22} r={9} fill="#B6C2E0" />
          </G>
        ) : (
          <Circle cx={372} cy={26} r={11} fill={C.palm} stroke={C.ink} strokeWidth={1.5} />
        )}
      </Svg>

      {countries.map((c, i) => {
        const s = COUNTRY_SHAPES[c.id];
        if (!s) return null;
        const open = isUnlocked(c.id);
        const isSel = c.id === selectedId;
        const size = isSel ? 30 : 22;
        return (
          <Pressable
            key={c.id}
            onPress={() => onSelect(c.id)}
            hitSlop={8}
            accessibilityLabel={c.name}
            style={[styles.pinWrap, { left: s.px * k - size / 2, top: s.py * k - size / 2, width: size, height: size, zIndex: isSel ? 5 : 1 }]}
          >
            {c.id === nextId && <Pulse color={C.chili} />}
            {open && <Steam delay={i * 300} />}
            <View
              style={[
                styles.pin,
                {
                  width: size,
                  height: size,
                  borderRadius: size / 2,
                  backgroundColor: open ? (isSel ? C.palm : C.white) : '#D8C7A6',
                },
              ]}
            >
              <UiIcon name={open ? 'pot' : 'lock'} size={isSel ? 20 : 14} />
            </View>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  pinWrap: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  pin: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: C.ink,
    shadowColor: C.ink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  pulse: { position: 'absolute', width: 26, height: 26, borderRadius: 13, borderWidth: 3 },
  steam: {
    position: 'absolute',
    top: -6,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(42,26,16,0.25)',
  },
});
