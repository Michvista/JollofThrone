import React from 'react';
import { View } from 'react-native';
import Svg, { Rect, Polygon, Circle, Path, G } from 'react-native-svg';
import { C } from '../../theme';

const star = (cx: number, cy: number, r: number) => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.4;
    pts.push(`${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`);
  }
  return pts.join(' ');
};

const V3 = (a: string, b: string, c: string) => (
  <G>
    <Rect x={0} y={0} width={10} height={20} fill={a} />
    <Rect x={10} y={0} width={10} height={20} fill={b} />
    <Rect x={20} y={0} width={10} height={20} fill={c} />
  </G>
);
const H3 = (a: string, b: string, c: string) => (
  <G>
    <Rect x={0} y={0} width={30} height={6.67} fill={a} />
    <Rect x={0} y={6.67} width={30} height={6.67} fill={b} />
    <Rect x={0} y={13.33} width={30} height={6.67} fill={c} />
  </G>
);

const FLAGS: Record<string, React.ReactNode> = {
  nigeria: V3('#008751', '#FFFFFF', '#008751'),
  ghana: (
    <G>
      {H3('#CE1126', '#FCD116', '#006B3F')}
      <Polygon points={star(15, 10, 3.4)} fill="#000" />
    </G>
  ),
  senegal: (
    <G>
      {V3('#00853F', '#FDEF42', '#E31B23')}
      <Polygon points={star(15, 10, 3.2)} fill="#00853F" />
    </G>
  ),
  'ivory-coast': V3('#F77F00', '#FFFFFF', '#009E60'),
  gambia: (
    <G>
      <Rect width={30} height={20} fill="#FFFFFF" />
      <Rect width={30} height={6.5} fill="#CE1126" />
      <Rect y={7.5} width={30} height={5} fill="#0C1C8C" />
      <Rect y={13.5} width={30} height={6.5} fill="#3A7728" />
    </G>
  ),
  guinea: V3('#CE1126', '#FCD116', '#009460'),
  'guinea-bissau': (
    <G>
      <Rect width={30} height={10} fill="#FCD116" />
      <Rect y={10} width={30} height={10} fill="#009E49" />
      <Rect width={10} height={20} fill="#CE1126" />
      <Polygon points={star(5, 10, 3)} fill="#000" />
    </G>
  ),
  liberia: (
    <G>
      {Array.from({ length: 11 }).map((_, i) => (
        <Rect key={i} y={(i * 20) / 11} width={30} height={20 / 11} fill={i % 2 ? '#FFFFFF' : '#BF0A30'} />
      ))}
      <Rect width={10} height={9.1} fill="#002868" />
      <Polygon points={star(5, 4.6, 3)} fill="#FFFFFF" />
    </G>
  ),
  mali: V3('#14B53A', '#FCD116', '#CE1126'),
  mauritania: (
    <G>
      <Rect width={30} height={20} fill="#00A95C" />
      <Rect width={30} height={3} fill="#D01C1F" />
      <Rect y={17} width={30} height={3} fill="#D01C1F" />
      <Path d="M9.5 8 A5.5 5.5 0 0 0 20.5 8 A5.5 4.2 0 0 1 9.5 8Z" fill="#FFD700" />
      <Polygon points={star(15, 7.2, 2)} fill="#FFD700" />
    </G>
  ),
  niger: (
    <G>
      {H3('#E05206', '#FFFFFF', '#0DB02B')}
      <Circle cx={15} cy={10} r={2.3} fill="#E05206" />
    </G>
  ),
  'sierra-leone': H3('#1EB53A', '#FFFFFF', '#0072C6'),
  togo: (
    <G>
      {Array.from({ length: 5 }).map((_, i) => (
        <Rect key={i} y={i * 4} width={30} height={4} fill={i % 2 ? '#FFCE00' : '#006A4E'} />
      ))}
      <Rect width={12} height={12} fill="#D21034" />
      <Polygon points={star(6, 6, 3.6)} fill="#FFFFFF" />
    </G>
  ),
  benin: (
    <G>
      <Rect width={30} height={10} fill="#FCD116" />
      <Rect y={10} width={30} height={10} fill="#E8112D" />
      <Rect width={12} height={20} fill="#008751" />
    </G>
  ),
  'burkina-faso': (
    <G>
      <Rect width={30} height={10} fill="#EF2B2D" />
      <Rect y={10} width={30} height={10} fill="#009E49" />
      <Polygon points={star(15, 10, 3.4)} fill="#FCD116" />
    </G>
  ),
  'cape-verde': (
    <G>
      <Rect width={30} height={20} fill="#003893" />
      <Rect y={10} width={30} height={1.2} fill="#FFFFFF" />
      <Rect y={11.2} width={30} height={1.2} fill="#CF2027" />
      <Rect y={12.4} width={30} height={1.2} fill="#FFFFFF" />
      {Array.from({ length: 10 }).map((_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return <Polygon key={i} points={star(11 + 5 * Math.cos(a), 12 + 5 * Math.sin(a), 1)} fill="#F7D116" />;
      })}
    </G>
  ),
};

/** Vector flag with ink outline (consistent on every platform, unlike emoji flags). */
export const Flag: React.FC<{ id: string; size?: number; radius?: number }> = ({ id, size = 24, radius = 4 }) => {
  const w = size * 1.5;
  return (
    <View style={{ width: w, height: size, borderRadius: radius, borderWidth: 2, borderColor: C.ink, overflow: 'hidden', backgroundColor: '#fff' }}>
      <Svg width="100%" height="100%" viewBox="0 0 30 20" preserveAspectRatio="none">
        {FLAGS[id] ?? <Rect width={30} height={20} fill="#ccc" />}
      </Svg>
    </View>
  );
};
