import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import Svg, { Path, G, Circle, Polygon, Rect, Line } from 'react-native-svg';
import { C, tint, shade } from '../../theme';
import { useScreen } from '../../hooks/useScreen';

/** Slowly spinning sunburst — classic arcade title-screen energy. */
export const Sunburst: React.FC<{ color?: string; rays?: number; spin?: boolean; cy?: number }> = ({
  color = C.jollof,
  rays = 18,
  spin = true,
  cy = 0.36,
}) => {
  const { width, height } = useScreen();
  const rot = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!spin) return;
    const a = Animated.loop(Animated.timing(rot, { toValue: 1, duration: 60000, easing: Easing.linear, useNativeDriver: true }));
    a.start();
    return () => a.stop();
  }, [spin, rot]);
  const size = Math.max(width, height) * 2.2;
  const r = size / 2;
  const paths: string[] = [];
  for (let i = 0; i < rays; i++) {
    const a0 = (i / rays) * Math.PI * 2;
    const a1 = a0 + Math.PI / rays;
    paths.push(`M${r},${r} L${r + r * Math.cos(a0)},${r + r * Math.sin(a0)} L${r + r * Math.cos(a1)},${r + r * Math.sin(a1)} Z`);
  }
  const spinStyle = { transform: [{ rotate: rot.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] };
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: color, overflow: 'hidden' }]}>
      <Animated.View style={[{ position: 'absolute', width: size, height: size, left: width / 2 - r, top: height * cy - r }, spinStyle]}>
        <Svg width={size} height={size}>
          <G fill={tint(color, 0.16)}>{paths.map((d, i) => <Path key={i} d={d} />)}</G>
        </Svg>
      </Animated.View>
    </View>
  );
};

/** Paper texture with scattered confetti dots. */
export const DottedPaper: React.FC<{ color?: string; dot?: string }> = ({ color = C.cream, dot = C.creamDeep }) => {
  const { width, height } = useScreen();
  const dots = [] as React.ReactNode[];
  const step = 26;
  for (let y = 0; y < height + step; y += step) {
    for (let x = ((y / step) % 2) * (step / 2); x < width + step; x += step) {
      dots.push(<Circle key={`${x}-${y}`} cx={x} cy={y} r={2.2} />);
    }
  }
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: color }]}>
      <Svg width={width} height={height}>
        <G fill={dot}>{dots}</G>
      </Svg>
    </View>
  );
};

/** Party bunting garland in the country's colours. */
export const Bunting: React.FC<{ colors: string[]; width: number; sag?: number }> = ({ colors, width, sag = 14 }) => {
  const flags = Math.max(7, Math.round(width / 34));
  const items = [] as React.ReactNode[];
  for (let i = 0; i < flags; i++) {
    const t = (i + 0.5) / flags;
    const x = t * width;
    const y = 4 + Math.sin(t * Math.PI) * sag;
    const w = width / flags - 4;
    items.push(
      <Polygon
        key={i}
        points={`${x - w / 2},${y} ${x + w / 2},${y} ${x},${y + 22}`}
        fill={colors[i % colors.length]}
        stroke={C.ink}
        strokeWidth={2}
        strokeLinejoin="round"
      />
    );
  }
  return (
    <Svg width={width} height={sag + 34} pointerEvents="none">
      <Path d={`M0,4 Q${width / 2},${4 + sag * 2} ${width},4`} stroke={C.ink} strokeWidth={2} fill="none" />
      {items}
    </Svg>
  );
};

/** Tiled kitchen wall for the playfield. */
export const KitchenWall: React.FC<{ color: string; width: number; height: number }> = ({ color, width, height }) => {
  const tile = 44;
  const lines = [] as React.ReactNode[];
  for (let x = 0; x <= width; x += tile) lines.push(<Line key={`v${x}`} x1={x} y1={0} x2={x} y2={height} />);
  for (let y = 0; y <= height; y += tile) lines.push(<Line key={`h${y}`} x1={0} y1={y} x2={width} y2={y} />);
  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Rect x={0} y={0} width={width} height={height} fill={tint(color, 0.86)} />
      <G stroke={tint(color, 0.7)} strokeWidth={2}>{lines}</G>
      <Rect x={0} y={height * 0.62} width={width} height={height * 0.38} fill={shade(tint(color, 0.86), 0.04)} opacity={0.6} />
    </Svg>
  );
};
