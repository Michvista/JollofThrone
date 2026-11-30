import React from 'react';
import Svg, { Path, Circle, Ellipse, Rect, Polygon, G } from 'react-native-svg';
import { C, shade } from '../../theme';

const K = C.ink;
const SW = 3.5;
const HI = 'rgba(255,255,255,0.6)';

const star = (cx: number, cy: number, r: number, inner = 0.45) => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * inner;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
};

const ICONS: Record<string, (c?: string) => React.ReactNode> = {
  timer: () => (
    <G>
      <Rect x="26" y="4" width="12" height="7" rx="2" fill={C.chili} stroke={K} strokeWidth={3} />
      <Path d="M48 14 L53 9" stroke={K} strokeWidth={5} strokeLinecap="round" />
      <Circle cx="32" cy="36" r="22" fill={C.paper} stroke={K} strokeWidth={SW} />
      <Path d="M32 36 L32 22 M32 36 L42 42" stroke={K} strokeWidth={4} strokeLinecap="round" />
      <Circle cx="32" cy="36" r="3" fill={C.chili} />
    </G>
  ),
  star: (c = C.palm) => (
    <G>
      <Polygon points={star(32, 34, 27)} fill={c} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M24 26 L28 20" stroke={HI} strokeWidth={4} strokeLinecap="round" />
    </G>
  ),
  flame: (c = C.jollof) => (
    <G>
      <Path d="M32 4 C36 16 50 22 50 40 C50 52 42 60 32 60 C22 60 14 52 14 40 C14 30 20 24 24 18 C26 26 28 28 30 28 C30 20 30 12 32 4Z" fill={c} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M32 34 C36 40 42 42 42 50 C42 56 37 60 32 60 C27 60 22 56 22 50 C22 44 28 42 32 34Z" fill={C.palm} />
    </G>
  ),
  book: () => (
    <G>
      <Path d="M32 16 C24 10 14 10 6 12 V54 C14 52 24 52 32 58 Z" fill={C.paper} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M32 16 C40 10 50 10 58 12 V54 C50 52 40 52 32 58 Z" fill={C.paper} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M12 22 C18 21 24 21 27 23 M12 30 C18 29 24 29 27 31 M37 23 C40 21 46 21 52 22 M37 31 C40 29 46 29 52 30" stroke={C.muted} strokeWidth={2.4} strokeLinecap="round" />
      <Path d="M44 10 V28 L48 24 L52 28 V11" fill={C.chili} stroke={K} strokeWidth={2.4} strokeLinejoin="round" />
    </G>
  ),
  trophy: () => (
    <G>
      <Path d="M18 14 C8 14 6 30 20 32 M46 14 C56 14 58 30 44 32" stroke={K} strokeWidth={4} fill="none" strokeLinecap="round" />
      <Path d="M16 8 H48 V20 C48 32 40 38 32 38 C24 38 16 32 16 20 Z" fill={C.palm} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Rect x="28" y="38" width="8" height="8" fill={C.palmDark} stroke={K} strokeWidth={3} />
      <Rect x="18" y="46" width="28" height="10" rx="3" fill={C.chili} stroke={K} strokeWidth={SW} />
      <Path d="M23 14 V22" stroke={HI} strokeWidth={4} strokeLinecap="round" />
    </G>
  ),
  crown: () => (
    <G>
      <Path d="M8 48 L5 16 L22 30 L32 8 L42 30 L59 16 L56 48 Z" fill={C.palm} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Rect x="7" y="46" width="50" height="10" rx="3" fill={C.palmDark} stroke={K} strokeWidth={SW} />
      <Circle cx="32" cy="34" r="4.5" fill={C.chili} stroke={K} strokeWidth={2.2} />
      <Circle cx="18" cy="40" r="3" fill={C.leaf} stroke={K} strokeWidth={2} />
      <Circle cx="46" cy="40" r="3" fill={C.leaf} stroke={K} strokeWidth={2} />
    </G>
  ),
  map: () => (
    <G>
      <Polygon points="6,14 22,8 42,14 58,8 58,50 42,56 22,50 6,56" fill={C.paper} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M22 8 V50 M42 14 V56" stroke={K} strokeWidth={2.4} />
      <Path d="M12 42 C18 34 28 40 32 30 C36 22 46 28 52 20" stroke={C.chili} strokeWidth={3} strokeDasharray="1 5" strokeLinecap="round" fill="none" />
      <Circle cx="52" cy="20" r="4" fill={C.chili} stroke={K} strokeWidth={2} />
    </G>
  ),
  lock: () => (
    <G>
      <Path d="M20 28 V20 C20 12 26 8 32 8 C38 8 44 12 44 20 V28" stroke={K} strokeWidth={6} fill="none" />
      <Path d="M20 28 V20 C20 12 26 8 32 8 C38 8 44 12 44 20 V28" stroke="#BDB1A0" strokeWidth={2} fill="none" />
      <Rect x="12" y="27" width="40" height="30" rx="6" fill={C.palm} stroke={K} strokeWidth={SW} />
      <Circle cx="32" cy="40" r="4" fill={K} />
      <Path d="M32 42 V49" stroke={K} strokeWidth={4} strokeLinecap="round" />
    </G>
  ),
  back: () => <Path d="M40 12 L20 32 L40 52" stroke={K} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />,
  close: () => <Path d="M16 16 L48 48 M48 16 L16 48" stroke={K} strokeWidth={7} strokeLinecap="round" />,
  bulb: () => (
    <G>
      <Path d="M32 6 C44 6 52 14 52 26 C52 34 46 38 44 44 H20 C18 38 12 34 12 26 C12 14 20 6 32 6Z" fill={C.palm} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Rect x="20" y="44" width="24" height="12" rx="3" fill="#C9CFD6" stroke={K} strokeWidth={SW} />
      <Path d="M22 50 H42" stroke={K} strokeWidth={2.2} />
      <Path d="M22 22 C22 16 26 13 30 12" stroke={HI} strokeWidth={4} strokeLinecap="round" fill="none" />
    </G>
  ),
  quiz: () => (
    <G>
      <Path d="M8 14 C8 9 12 6 17 6 H47 C52 6 56 9 56 14 V38 C56 43 52 46 47 46 H28 L16 58 V46 C11 46 8 43 8 38Z" fill={C.plum} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M24 20 C24 14 28 12 32 12 C37 12 40 15 40 19 C40 25 32 25 32 31" stroke={C.white} strokeWidth={5} fill="none" strokeLinecap="round" />
      <Circle cx="32" cy="38" r="3.2" fill={C.white} />
    </G>
  ),
  scroll: () => (
    <G>
      <Path d="M14 12 H50 V50 C50 55 46 58 42 58 H14Z" fill={C.paper} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Rect x="8" y="6" width="44" height="10" rx="5" fill={C.creamDeep} stroke={K} strokeWidth={SW} />
      <Path d="M22 26 H42 M22 34 H42 M22 42 H34" stroke={C.muted} strokeWidth={3} strokeLinecap="round" />
    </G>
  ),
  play: () => <Polygon points="22,12 52,32 22,52" fill={C.white} stroke={K} strokeWidth={SW} strokeLinejoin="round" />,
  check: (c = C.white) => <Path d="M12 34 L26 48 L52 18" stroke={c} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />,
  radio: () => (
    <G>
      <Path d="M14 22 L44 8" stroke={K} strokeWidth={3.5} strokeLinecap="round" />
      <Rect x="6" y="22" width="52" height="34" rx="7" fill={C.chili} stroke={K} strokeWidth={SW} />
      <Circle cx="22" cy="39" r="9" fill={C.paper} stroke={K} strokeWidth={3} />
      <Circle cx="22" cy="39" r="3" fill={K} />
      <Path d="M38 32 H50 M38 39 H50 M38 46 H50" stroke={C.paper} strokeWidth={3} strokeLinecap="round" />
    </G>
  ),
  sun: () => (
    <G>
      <G stroke={K} strokeWidth={4} strokeLinecap="round">
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i * Math.PI) / 4;
          return <Path key={i} d={`M${32 + 20 * Math.cos(a)} ${32 + 20 * Math.sin(a)} L${32 + 28 * Math.cos(a)} ${32 + 28 * Math.sin(a)}`} />;
        })}
      </G>
      <Circle cx="32" cy="32" r="14" fill={C.palm} stroke={K} strokeWidth={SW} />
      <Path d="M25 27 C26 24 28 22 31 21" stroke={HI} strokeWidth={3.5} strokeLinecap="round" fill="none" />
    </G>
  ),
  moon: () => (
    <G>
      <Path d="M40 6 C26 8 16 20 16 34 C16 48 28 58 42 58 C48 58 54 55 58 50 C40 52 28 40 30 24 C31 16 35 10 40 6Z" fill="#FFF1B8" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Circle cx="10" cy="14" r="2.5" fill="#FFF1B8" stroke={K} strokeWidth={1.8} />
      <Circle cx="50" cy="20" r="2" fill="#FFF1B8" stroke={K} strokeWidth={1.8} />
    </G>
  ),
  sunrise: () => (
    <G>
      <Path d="M14 40 A18 18 0 0 1 50 40 Z" fill={C.palm} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <G stroke={K} strokeWidth={4} strokeLinecap="round">
        <Path d="M32 8 V14 M10 22 L14 26 M54 22 L50 26" />
      </G>
      <Path d="M6 42 H58 M14 50 H50" stroke={K} strokeWidth={4} strokeLinecap="round" />
    </G>
  ),
  repeat: () => (
    <G>
      <Path d="M14 30 C14 20 22 14 32 14 H46" stroke={K} strokeWidth={6} fill="none" strokeLinecap="round" />
      <Polygon points="44,6 56,14 44,22" fill={K} stroke={K} strokeWidth={2} strokeLinejoin="round" />
      <Path d="M50 34 C50 44 42 50 32 50 H18" stroke={K} strokeWidth={6} fill="none" strokeLinecap="round" />
      <Polygon points="20,42 8,50 20,58" fill={K} stroke={K} strokeWidth={2} strokeLinejoin="round" />
    </G>
  ),
  pot: (c = C.jollof) => (
    <G>
      <Path d="M8 26 C2 26 2 36 9 36 M56 26 C62 26 62 36 55 36" stroke={K} strokeWidth={4} fill="none" strokeLinecap="round" />
      <Path d="M8 24 C8 46 18 56 32 56 C46 56 56 46 56 24 Z" fill="#3A2A22" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Ellipse cx="32" cy="24" rx="25" ry="8" fill="#6B5142" stroke={K} strokeWidth={SW} />
      <Ellipse cx="32" cy="25" rx="19" ry="5" fill={c} />
      <Path d="M16 34 C16 42 20 48 26 51" stroke={HI} strokeWidth={3} strokeLinecap="round" fill="none" />
      <Path d="M24 14 C22 10 26 8 24 4 M34 14 C32 10 36 8 34 4" stroke={C.muted} strokeWidth={2.5} fill="none" strokeLinecap="round" />
    </G>
  ),
  spoon: () => (
    <G transform="rotate(35 32 32)">
      <Rect x="28" y="28" width="8" height="32" rx="4" fill="#B5793F" stroke={K} strokeWidth={3} />
      <Ellipse cx="32" cy="16" rx="12" ry="14" fill="#D9A05E" stroke={K} strokeWidth={SW} />
      <Ellipse cx="29" cy="12" rx="3" ry="5" fill={HI} />
    </G>
  ),
  skewer: () => (
    <G transform="rotate(-35 32 32)">
      <Path d="M32 2 V62" stroke="#B5793F" strokeWidth={4} strokeLinecap="round" />
      <Rect x="20" y="10" width="24" height="12" rx="5" fill="#B23A2A" stroke={K} strokeWidth={3} />
      <Rect x="21" y="25" width="22" height="10" rx="5" fill={C.leaf} stroke={K} strokeWidth={3} />
      <Rect x="20" y="38" width="24" height="12" rx="5" fill="#B23A2A" stroke={K} strokeWidth={3} />
    </G>
  ),
  chefhat: () => (
    <G>
      <Path d="M16 38 C6 36 6 20 18 20 C18 10 30 6 34 14 C40 6 54 10 50 22 C60 24 58 38 48 38 Z" fill={C.white} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Rect x="16" y="36" width="32" height="18" rx="3" fill={C.white} stroke={K} strokeWidth={SW} />
      <Path d="M24 40 V50 M32 40 V50 M40 40 V50" stroke={C.line} strokeWidth={2.5} strokeLinecap="round" />
    </G>
  ),
  party: () => (
    <G>
      <Polygon points="8,58 22,18 48,44" fill={C.plum} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M14 42 L30 50 M18 30 L40 42" stroke={C.palm} strokeWidth={4} />
      <Circle cx="44" cy="14" r="4" fill={C.chili} stroke={K} strokeWidth={2} />
      <Circle cx="56" cy="28" r="3" fill={C.sky} stroke={K} strokeWidth={2} />
      <Path d="M30 10 L34 4 M52 6 L50 12 M58 40 L52 38" stroke={K} strokeWidth={3} strokeLinecap="round" />
    </G>
  ),
  puff: () => (
    <G>
      <Path d="M14 46 C6 46 6 34 14 34 C14 24 26 20 32 26 C36 18 50 20 50 30 C58 30 60 42 52 46 Z" fill="#D8D2C8" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
    </G>
  ),
  ban: () => (
    <G>
      <Circle cx="32" cy="32" r="24" fill={C.white} stroke={C.chili} strokeWidth={8} />
      <Path d="M16 16 L48 48" stroke={C.chili} strokeWidth={8} />
      <Circle cx="32" cy="32" r="28" fill="none" stroke={K} strokeWidth={2.5} />
    </G>
  ),
  tap: () => (
    <G>
      <Circle cx="32" cy="32" r="24" fill={C.leaf} stroke={K} strokeWidth={SW} />
      <Circle cx="32" cy="32" r="13" fill={C.white} stroke={K} strokeWidth={3} />
      <Circle cx="32" cy="32" r="5" fill={C.leaf} />
    </G>
  ),
  down: () => (
    <G>
      <Path d="M32 8 V44" stroke={K} strokeWidth={8} strokeLinecap="round" />
      <Polygon points="16,38 48,38 32,58" fill={C.sky} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
    </G>
  ),
  heart: () => (
    <Path d="M32 56 C20 46 6 36 6 22 C6 12 14 6 22 6 C27 6 30 9 32 13 C34 9 37 6 42 6 C50 6 58 12 58 22 C58 36 44 46 32 56Z" fill={C.chili} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
  ),
  gear: () => (
    <G>
      <G fill={C.muted} stroke={K} strokeWidth={3} strokeLinejoin="round">
        {Array.from({ length: 8 }).map((_, i) => (
          <Rect key={i} x="27" y="4" width="10" height="14" rx="3" transform={`rotate(${i * 45} 32 32)`} />
        ))}
      </G>
      <Circle cx="32" cy="32" r="19" fill={C.muted} stroke={K} strokeWidth={SW} />
      <Circle cx="32" cy="32" r="8" fill={C.paper} stroke={K} strokeWidth={3} />
    </G>
  ),
  speaker: (c = C.ink) => (
    <G>
      <Path d="M8 24 H20 L36 10 V54 L20 40 H8 Z" fill={C.palm} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M44 22 C50 27 50 37 44 42 M50 14 C60 22 60 42 50 50" stroke={c} strokeWidth={4.5} fill="none" strokeLinecap="round" />
    </G>
  ),
  muted: () => (
    <G>
      <Path d="M8 24 H20 L36 10 V54 L20 40 H8 Z" fill="#D8D2C8" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M44 24 L58 40 M58 24 L44 40" stroke={C.chili} strokeWidth={5} strokeLinecap="round" />
    </G>
  ),
  music: () => (
    <G>
      <Path d="M24 46 V12 L54 6 V40" stroke={K} strokeWidth={5} fill="none" strokeLinejoin="round" />
      <Ellipse cx="17" cy="47" rx="9" ry="7" fill={C.plum} stroke={K} strokeWidth={3} />
      <Ellipse cx="47" cy="41" rx="9" ry="7" fill={C.plum} stroke={K} strokeWidth={3} />
    </G>
  ),
  vibrate: () => (
    <G>
      <Rect x="20" y="6" width="24" height="52" rx="5" fill={C.sky} stroke={K} strokeWidth={SW} />
      <Rect x="25" y="13" width="14" height="30" rx="2" fill={C.paper} />
      <Path d="M10 20 L6 26 L10 32 L6 38 L10 44 M54 20 L58 26 L54 32 L58 38 L54 44" stroke={K} strokeWidth={3} fill="none" strokeLinecap="round" />
    </G>
  ),
  mystery: () => (
    <G>
      <Path d="M22 22 C22 14 27 10 32 10 C38 10 42 14 42 20 C42 28 32 28 32 36" stroke={C.muted} strokeWidth={7} fill="none" strokeLinecap="round" />
      <Circle cx="32" cy="48" r="4.5" fill={C.muted} />
    </G>
  ),
};

export type IconName = keyof typeof ICONS;

export const UiIcon: React.FC<{ name: string; size?: number; color?: string }> = ({ name, size = 22, color }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    {(ICONS[name] ?? ICONS.star)(color)}
  </Svg>
);

/* ---------- Rival chef portraits ---------- */

export interface ChefLook {
  skin: string;
  wrap: string;     // headwrap / gele colour
  hat?: boolean;    // chef toque instead of gele
  beard?: boolean;
}

export const ChefAvatar: React.FC<{ look: ChefLook; size?: number }> = ({ look, size = 40 }) => {
  const skinDark = shade(look.skin, 0.22);
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      {/* shoulders / apron */}
      <Path d="M10 64 C10 52 20 46 32 46 C44 46 54 52 54 64Z" fill={C.white} stroke={K} strokeWidth={3} />
      <Path d="M26 47 L32 56 L38 47" fill="none" stroke={look.wrap} strokeWidth={4} strokeLinejoin="round" />
      {/* head */}
      <Ellipse cx="32" cy="34" rx="15" ry="16" fill={look.skin} stroke={K} strokeWidth={3} />
      <Circle cx="17" cy="35" r="3.5" fill={look.skin} stroke={K} strokeWidth={2.4} />
      <Circle cx="47" cy="35" r="3.5" fill={look.skin} stroke={K} strokeWidth={2.4} />
      {/* face */}
      <Circle cx="26" cy="34" r="2.2" fill={K} />
      <Circle cx="38" cy="34" r="2.2" fill={K} />
      <Path d="M23 29 L29 28 M35 28 L41 29" stroke={K} strokeWidth={2.2} strokeLinecap="round" />
      <Path d="M26 41 C29 45 35 45 38 41" stroke={K} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <Circle cx="22" cy="39" r="2.4" fill={C.pink} opacity={0.6} />
      <Circle cx="42" cy="39" r="2.4" fill={C.pink} opacity={0.6} />
      {look.beard && <Path d="M19 38 C20 50 44 50 45 38 C40 46 24 46 19 38Z" fill={skinDark} stroke={K} strokeWidth={2} />}
      {/* headwear */}
      {look.hat ? (
        <G>
          <Path d="M18 22 C10 20 12 8 22 10 C24 2 40 2 42 10 C52 8 54 20 46 22 Z" fill={C.white} stroke={K} strokeWidth={3} strokeLinejoin="round" />
          <Rect x="18" y="19" width="28" height="7" rx="2" fill={C.white} stroke={K} strokeWidth={3} />
        </G>
      ) : (
        <G>
          <Path d="M14 26 C12 12 24 4 34 6 C46 6 54 14 50 26 C44 20 22 20 14 26Z" fill={look.wrap} stroke={K} strokeWidth={3} strokeLinejoin="round" />
          <Path d="M44 10 C54 4 60 10 56 18 C52 16 48 14 44 10Z" fill={look.wrap} stroke={K} strokeWidth={2.6} strokeLinejoin="round" />
          <Path d="M20 18 C26 14 36 13 44 16" stroke="rgba(255,255,255,0.55)" strokeWidth={2.4} fill="none" strokeLinecap="round" />
        </G>
      )}
    </Svg>
  );
};
