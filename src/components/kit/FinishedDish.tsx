import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import Svg, { Ellipse, Path, G, Defs, RadialGradient, LinearGradient, Stop, Circle } from 'react-native-svg';
import { Dish } from '../../types/Country';
import { FoodIcon } from '../art/FoodIcon';
import { C, tint, shade } from '../../theme';

type Style = 'rice' | 'grain' | 'swallow' | 'stew' | 'grill';

export const plateStyleFor = (dish: Dish): Style => {
  const n = dish.name.toLowerCase();
  const ing = dish.correctIngredients;
  if (/méchoui|mechoui|kilishi|suya|dibi|bicyclette|capitaine|wagasi|alloco|pastel/.test(n)) return 'grill';
  if (/fufu|pounded|tô|akume|amiwo|banku|fura|ablo/.test(n)) return 'swallow';
  if (/attiéké|xerém|dambou|cachupa|couscous/.test(n)) return 'grain';
  if (/jollof|rice|riz|benachin|waakye|thi[eé]b|arroz|yassa/.test(n) || ing.some((i) => /rice/.test(i))) return 'rice';
  return 'stew';
};

// what visibly sits on top of a finished plate, in priority order
const TOPPINGS = [
  'chicken', 'guinea-fowl', 'capitaine', 'tuna', 'wagasi-cheese', 'alloco-plantain', 'potato-greens', 'grouper-fish', 'grilled-tilapia', 'fried-fish', 'smoked-fish', 'dried-fish',
  'lamb', 'whole-lamb', 'beef-strips', 'crab', 'smoked-crab', 'snails', 'dried-shrimp', 'smoked-shrimp',
  'boiled-egg', 'plantain', 'carrot', 'cabbage', 'eggplant', 'okra', 'cassava',
  'sweet-potato', 'leafy-greens', 'spinach', 'cassava-leaf', 'onion', 'red-pepper', 'habanero', 'tomato', 'lime',
];

const SWALLOW_COLOR: Record<string, string> = { fura: '#E9DCB5', ablo: '#FFF6DC', akume: '#F4E3A1', amiwo: '#E99B5C', tô: '#EFE6C9', fufu: '#FBF4E2', pounded: '#FFF8E7' };

/** The completed dish, plated: built from the recipe so every one of the 48 dishes looks different. */
export const FinishedDish: React.FC<{ dish: Dish; color: string; size?: number; still?: boolean }> = ({ dish, color, size = 230, still }) => {
  const style = plateStyleFor(dish);
  const n = dish.name.toLowerCase();
  const toppings = TOPPINGS.filter((t) => dish.correctIngredients.includes(t)).slice(0, 4);
  
  const h = size * 0.8;

  const steam = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(Animated.timing(steam, { toValue: 1, duration: 2400, easing: Easing.linear, useNativeDriver: true }));
    a.start();
    Animated.stagger(120, [Animated.spring(pop, { toValue: 1, friction: 5, useNativeDriver: true })]).start();
    return () => a.stop();
  }, [steam, pop]);

  const swallowColor = Object.entries(SWALLOW_COLOR).find(([k]) => n.includes(k))?.[1] ?? '#FBF4E2';
  const grainColor = /cachupa/.test(n) ? '#E8C25A' : /dambou/.test(n) ? '#B9C98A' : /couscous/.test(n) ? '#F1DB97' : '#FAF3DC';
  const riceColor = /waakye/.test(n) ? '#9A6450' : /yassa|cabidela/.test(n) ? '#FAF3DC' : /jollof|benachin|thi[eé]b|riz gras/.test(n) ? '#E8662A' : '#FAF3DC';
  const whiteRice = riceColor === '#FAF3DC';

  // topping positions on the dish (as fractions of size)
  const spots =
    style === 'swallow'
      ? [ [0.68, 0.32], [0.8, 0.42], [0.6, 0.45], [0.72, 0.52] ]
      : style === 'stew'
      ? [ [0.36, 0.38], [0.6, 0.34], [0.48, 0.5], [0.66, 0.5] ]
      : [ [0.3, 0.42], [0.62, 0.3], [0.68, 0.52], [0.42, 0.24] ];

  return (
    <View style={{ width: size, height: h }}>
      <Svg width={size} height={h} viewBox="0 0 200 160">
        <Defs>
          <RadialGradient id="mound" cx="0.4" cy="0.3" r="0.8">
            <Stop offset="0" stopColor={tint(style === 'grain' ? grainColor : riceColor, 0.35)} />
            <Stop offset="1" stopColor={shade(style === 'grain' ? grainColor : riceColor, 0.15)} />
          </RadialGradient>
          <RadialGradient id="soup" cx="0.4" cy="0.35" r="0.8">
            <Stop offset="0" stopColor={tint(color, 0.35)} />
            <Stop offset="1" stopColor={shade(color, 0.1)} />
          </RadialGradient>
          <LinearGradient id="ball" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#FFFFFF" />
            <Stop offset="1" stopColor={shade(swallowColor, 0.12)} />
          </LinearGradient>
        </Defs>
        {/* plate */}
        <Ellipse cx="100" cy="112" rx="94" ry="38" fill={C.ink} />
        <Ellipse cx="100" cy="106" rx="94" ry="38" fill={C.white} stroke={C.ink} strokeWidth={3.5} />
        <Ellipse cx="100" cy="106" rx="72" ry="27" fill="#F3ECDD" />
        <Path d="M22 98 C30 84 60 74 92 72" stroke="rgba(255,255,255,0.9)" strokeWidth={4} fill="none" strokeLinecap="round" />

        {(style === 'rice' || style === 'grain') && (
          <G>
            {/* sauce pool */}
            {style === 'grain' && <Ellipse cx="140" cy="108" rx="34" ry="12" fill="url(#soup)" stroke={C.ink} strokeWidth={2} />}
            <Path d="M38 108 C40 64 72 44 100 44 C128 44 160 64 162 108 C140 120 60 120 38 108Z" fill="url(#mound)" stroke={C.ink} strokeWidth={3} />
            <G fill="rgba(255,255,255,0.75)">
              {Array.from({ length: 26 }).map((_, i) => {
                const x = 52 + ((i * 37) % 96);
                const y = 62 + ((i * 23) % 44);
                return <Ellipse key={i} cx={x} cy={y} rx={2.6} ry={1.2} transform={`rotate(${(i * 47) % 180} ${x} ${y})`} />;
              })}
            </G>
            <Path d="M60 66 C70 54 84 50 96 50" stroke="rgba(255,255,255,0.6)" strokeWidth={4} fill="none" strokeLinecap="round" />
            {whiteRice && style === 'rice' && (
              <G>
                <Path d="M128 106 C128 92 168 88 180 100 C186 112 160 122 140 120 C132 118 128 112 128 106Z" fill="url(#soup)" stroke={C.ink} strokeWidth={2.5} />
                <Circle cx="150" cy="104" r="2.5" fill={tint(color, 0.6)} />
                <Circle cx="164" cy="108" r="2" fill={tint(color, 0.6)} />
              </G>
            )}
            <G fill={C.leaf}>
              <Circle cx="80" cy="56" r="2.5" />
              <Circle cx="122" cy="70" r="2.5" />
              <Circle cx="98" cy="88" r="2" />
            </G>
          </G>
        )}

        {style === 'swallow' && (
          <G>
            <Path d="M30 108 C28 72 50 58 72 58 C94 58 114 72 112 108 C96 118 46 118 30 108Z" fill="url(#ball)" stroke={C.ink} strokeWidth={3} />
            <Path d="M46 76 C52 68 62 64 70 64" stroke="rgba(255,255,255,0.95)" strokeWidth={4} fill="none" strokeLinecap="round" />
            {/* soup bowl */}
            <Path d="M108 84 C108 112 126 122 148 122 C170 122 188 112 188 84Z" fill={C.chili} stroke={C.ink} strokeWidth={3} />
            <Ellipse cx="148" cy="84" rx="40" ry="12" fill="url(#soup)" stroke={C.ink} strokeWidth={3} />
            <G fill={C.leaf}>
              <Circle cx="134" cy="82" r="3" />
              <Circle cx="160" cy="86" r="2.5" />
              <Circle cx="148" cy="80" r="2" />
            </G>
          </G>
        )}

        {style === 'stew' && (
          <G>
            <Path d="M34 74 C34 116 66 130 100 130 C134 130 166 116 166 74Z" fill={C.jollof} stroke={C.ink} strokeWidth={3} />
            <Path d="M44 96 C56 110 74 116 92 118" stroke="rgba(255,255,255,0.35)" strokeWidth={5} fill="none" strokeLinecap="round" />
            <Ellipse cx="100" cy="74" rx="66" ry="20" fill="url(#soup)" stroke={C.ink} strokeWidth={3} />
            <G fill={tint(color, 0.55)}>
              <Circle cx="70" cy="72" r="3" />
              <Circle cx="130" cy="78" r="3.5" />
              <Circle cx="104" cy="68" r="2" />
            </G>
          </G>
        )}

        {style === 'grill' && (
          <G>
            <Ellipse cx="100" cy="100" rx="58" ry="18" fill="url(#soup)" opacity={0.5} />
            <Path d="M40 104 L160 70" stroke="#8A5A3B" strokeWidth={4} strokeLinecap="round" />
            <Path d="M44 112 L164 82" stroke="#8A5A3B" strokeWidth={4} strokeLinecap="round" />
          </G>
        )}
      </Svg>

      {/* toppings as stickers */}
      {toppings.map((t, i) => {
        const ts = size * (style === 'grill' ? 0.26 : 0.21);
        return (
          <Animated.View
            key={t}
            pointerEvents="none"
            style={[
              styles.topping,
              {
                left: size * spots[i][0] - ts / 2,
                top: h * spots[i][1] - ts * 0.25,
                transform: [{ scale: still ? 1 : pop }, { rotate: `${(i % 2 ? 1 : -1) * 14}deg` }],
              },
            ]}
          >
            <FoodIcon id={t} size={ts} />
          </Animated.View>
        );
      })}

      {/* steam */}
      {!still && [0, 1, 2].map((i) => {
        const t = Animated.modulo(Animated.add(steam, i / 3), 1);
        return (
          <Animated.View
            key={i}
            pointerEvents="none"
            style={[
              styles.puff,
              {
                left: size * (0.38 + i * 0.1),
                top: h * 0.12,
                opacity: t.interpolate({ inputRange: [0, 0.25, 1], outputRange: [0, 0.8, 0] }),
                transform: [
                  { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.22] }) },
                  { scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1.5] }) },
                ],
              },
            ]}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  topping: { position: 'absolute' },
  puff: {
    position: 'absolute',
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: 'rgba(42,26,16,0.15)',
  },
});
