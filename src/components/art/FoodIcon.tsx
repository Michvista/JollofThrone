import React from 'react';
import Svg, { Path, Circle, Ellipse, Rect, Polygon, G, Line } from 'react-native-svg';
import { C, shade, tint } from '../../theme';

/**
 * Hand-drawn ingredient illustrations in the game's "Market Day" style:
 * thick ink outline, flat fill, one glossy highlight. ~40 base shapes,
 * each ingredient picks a shape + its own colours (see INGREDIENT_ART).
 */

const K = C.ink;
const SW = 3;
const HI = 'rgba(255,255,255,0.6)';

type Draw = (c: string, c2: string) => React.ReactNode;

const hi = (d: string, w = 3.5) => <Path d={d} stroke={HI} strokeWidth={w} fill="none" strokeLinecap="round" />;

const SHAPES: Record<string, Draw> = {
  tomato: (c) => (
    <G>
      <Path d="M32 18 C46 16 54 26 54 37 C54 49 44 56 32 56 C20 56 10 49 10 37 C10 26 18 16 32 18Z" fill={c} stroke={K} strokeWidth={SW} />
      {hi('M18 32 C19 27 22 24 26 23')}
      <Polygon points="32,14 36,20 44,18 38,23 41,28 32,24 23,28 26,23 20,18 28,20" fill={C.leaf} stroke={K} strokeWidth={2.2} strokeLinejoin="round" />
      <Path d="M32 15 C32 11 34 8 37 7" stroke={K} strokeWidth={2.5} fill="none" strokeLinecap="round" />
    </G>
  ),
  chili: (c) => (
    <G>
      <Path d="M40 20 C50 22 53 32 46 41 C38 51 24 57 10 56 C20 50 29 42 31 30 C32 24 35 20 40 20Z" fill={c} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      {hi('M43 28 C44 33 41 38 37 42')}
      <Path d="M36 22 C38 16 45 14 51 16 C49 19 46 21 43 23Z" fill={C.leaf} stroke={K} strokeWidth={2.2} strokeLinejoin="round" />
      <Path d="M47 16 C49 11 53 8 58 8" stroke={K} strokeWidth={2.5} fill="none" strokeLinecap="round" />
    </G>
  ),
  bonnet: (c) => (
    <G>
      <Path d="M13 35 C13 23 21 18 32 18 C43 18 51 23 51 35 C51 47 43 55 32 55 C21 55 13 47 13 35Z" fill={c} stroke={K} strokeWidth={SW} />
      <Path d="M24 21 C21 33 23 45 28 54 M40 21 C43 33 41 45 36 54" stroke={shade(c, 0.25)} strokeWidth={2.2} fill="none" />
      {hi('M19 32 C19 27 21 24 24 23')}
      <Path d="M25 20 C27 13 37 13 39 20Z" fill={C.leaf} stroke={K} strokeWidth={2.2} strokeLinejoin="round" />
      <Path d="M32 15 C32 10 35 7 40 6" stroke={K} strokeWidth={2.5} fill="none" strokeLinecap="round" />
    </G>
  ),
  bellpepper: (c) => (
    <G>
      <Path d="M13 29 C11 18 21 15 26 20 C30 16 34 16 38 20 C43 15 53 18 51 29 C53 43 47 55 39 55 C35 55 34 52 32 52 C30 52 29 55 25 55 C17 55 11 43 13 29Z" fill={c} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M32 22 C30 32 30 42 32 52" stroke={shade(c, 0.25)} strokeWidth={2.2} fill="none" />
      {hi('M18 30 C18 26 20 23 23 22')}
      <Path d="M28 18 C28 12 36 12 36 18Z" fill={C.leaf} stroke={K} strokeWidth={2.2} />
    </G>
  ),
  onion: (c) => (
    <G>
      <Path d="M32 9 C34 18 50 24 50 40 C50 50 42 56 32 56 C22 56 14 50 14 40 C14 24 30 18 32 9Z" fill={c} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M26 25 C20 35 22 48 28 55 M38 25 C44 35 42 48 36 55 M32 22 V56" stroke={shade(c, 0.22)} strokeWidth={2} fill="none" />
      {hi('M19 38 C19 33 21 29 24 27')}
      <Path d="M28 57 L26 61 M32 57 V61 M36 57 L38 61" stroke={K} strokeWidth={2} strokeLinecap="round" />
    </G>
  ),
  garlic: () => (
    <G>
      <Path d="M32 11 C34 20 53 26 53 40 C53 52 43 56 32 56 C21 56 11 52 11 40 C11 26 30 20 32 11Z" fill="#F7F1E3" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M32 22 C26 32 26 46 32 56 M32 22 C38 32 38 46 32 56 M22 30 C16 40 18 50 24 55 M42 30 C48 40 46 50 40 55" stroke="#C9B994" strokeWidth={2} fill="none" />
      {hi('M17 38 C17 34 19 31 22 29')}
    </G>
  ),
  ginger: () => (
    <G>
      <Path d="M8 40 C8 32 16 29 21 31 C21 23 30 19 34 25 C38 19 47 21 46 29 C53 27 59 34 55 40 C57 47 50 52 44 48 C40 55 30 55 28 49 C19 53 8 48 8 40Z" fill="#D9A35F" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M18 38 C20 40 20 43 18 45 M32 32 C34 35 34 38 32 40 M44 38 C46 40 46 43 44 45" stroke="#A8743A" strokeWidth={2} fill="none" />
      {hi('M14 36 C15 34 17 33 19 33')}
    </G>
  ),
  leaf: (c) => (
    <G>
      <Path d="M10 54 C10 30 26 12 54 10 C54 36 38 54 10 54Z" fill={c} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M12 52 C24 40 36 28 50 14 M24 40 L22 30 M24 40 L34 42 M34 30 L33 22 M34 30 L43 31" stroke={shade(c, 0.3)} strokeWidth={2} fill="none" strokeLinecap="round" />
      {hi('M18 40 C20 32 25 25 31 20')}
    </G>
  ),
  greens: (c) => (
    <G>
      <Path d="M32 57 C16 51 7 35 13 16 C26 22 34 38 32 57Z" fill={shade(c, 0.12)} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M32 57 C48 51 57 35 51 16 C38 22 30 38 32 57Z" fill={shade(c, 0.12)} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M32 57 C23 41 23 22 32 7 C41 22 41 41 32 57Z" fill={c} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M32 54 V14 M18 26 C22 36 28 46 31 54 M46 26 C42 36 36 46 33 54" stroke={shade(c, 0.35)} strokeWidth={1.8} fill="none" />
      {hi('M28 24 C28 20 29 17 31 14', 3)}
    </G>
  ),
  herb: (c) => (
    <G>
      <Path d="M32 59 C32 42 30 26 35 8" stroke={shade(c, 0.35)} strokeWidth={3} fill="none" strokeLinecap="round" />
      {[
        [26, 48, -40], [38, 44, 40], [25, 36, -45], [38, 32, 40], [27, 24, -40], [39, 20, 45], [33, 11, 0],
      ].map(([x, y, r], i) => (
        <Ellipse key={i} cx={x} cy={y} rx={7.5} ry={4.2} fill={c} stroke={K} strokeWidth={2.2} transform={`rotate(${r} ${x} ${y})`} />
      ))}
    </G>
  ),
  sack: (c) => (
    <G>
      <Path d="M14 57 C9 45 13 31 19 25 L45 25 C51 31 55 45 50 57 C40 60 24 60 14 57Z" fill="#D8B37A" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M17 25 C21 13 43 13 47 25Z" fill={c} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <G fill={tint(c, 0.55)}>
        <Ellipse cx="27" cy="20" rx="2.4" ry="1.2" />
        <Ellipse cx="35" cy="18" rx="2.4" ry="1.2" />
        <Ellipse cx="38" cy="22" rx="2.4" ry="1.2" />
        <Ellipse cx="30" cy="23" rx="2.4" ry="1.2" />
      </G>
      <Path d="M17 31 C26 34 38 34 47 31" stroke="#A9834B" strokeWidth={3} fill="none" />
      <Path d="M22 40 L26 44 M36 46 L40 42 M28 52 L32 50" stroke="#B99459" strokeWidth={2} strokeLinecap="round" />
      {hi('M18 42 C18 38 19 35 21 33')}
    </G>
  ),
  ricebowl: (c) => (
    <G>
      <Path d="M12 30 C14 16 24 10 32 10 C40 10 50 16 52 30Z" fill={c} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <G fill={shade(c, 0.12)}>
        {[[22, 22], [30, 16], [38, 20], [44, 26], [26, 28], [34, 26], [18, 27]].map(([x, y], i) => (
          <Ellipse key={i} cx={x} cy={y} rx={3} ry={1.4} transform={`rotate(${(i * 50) % 180} ${x} ${y})`} />
        ))}
      </G>
      <Path d="M6 30 C6 48 18 58 32 58 C46 58 58 48 58 30 Z" fill="#FFFDF6" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M8 38 C20 42 44 42 56 38" stroke={C.sky} strokeWidth={4} fill="none" />
      <Path d="M14 46 C17 51 21 54 26 55" stroke={C.line} strokeWidth={3} fill="none" strokeLinecap="round" />
    </G>
  ),
  corn: (c) => (
    <G>
      <Path d="M32 6 C42 6 46 20 46 34 C46 48 40 58 32 58 C24 58 18 48 18 34 C18 20 22 6 32 6Z" fill={c} stroke={K} strokeWidth={SW} />
      <G fill={shade(c, 0.18)}>
        {Array.from({ length: 5 }).map((_, r) =>
          [26, 32, 38].map((x) => <Circle key={`${r}-${x}`} cx={x} cy={14 + r * 7} r={2} />)
        )}
      </G>
      <Path d="M18 30 C9 40 12 54 30 60 C24 50 22 40 25 30Z" fill={C.leaf} stroke={K} strokeWidth={2.4} strokeLinejoin="round" />
      <Path d="M46 30 C55 40 52 54 34 60 C40 50 42 40 39 30Z" fill={C.leafDark} stroke={K} strokeWidth={2.4} strokeLinejoin="round" />
    </G>
  ),
  fish: (c, c2) => (
    <G>
      <Path d="M28 19 C32 11 41 12 43 21Z" fill={c2} stroke={K} strokeWidth={2.4} strokeLinejoin="round" />
      <Path d="M7 32 C15 18 36 15 48 28 L59 17 L59 47 L48 36 C36 49 15 46 7 32Z" fill={c} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M24 23 C21 29 21 35 24 41" stroke={shade(c, 0.3)} strokeWidth={2.2} fill="none" />
      <Circle cx="16" cy="29" r="3.4" fill="#fff" stroke={K} strokeWidth={1.8} />
      <Circle cx="16.5" cy="29" r="1.5" fill={K} />
      {hi('M28 25 C33 23 38 24 42 27')}
      <Path d="M30 33 C33 35 33 38 30 40 M37 33 C40 35 40 38 37 40" stroke={shade(c, 0.25)} strokeWidth={1.8} fill="none" />
    </G>
  ),
  drumstick: (c) => (
    <G>
      <Path d="M30 44 L16 57" stroke={K} strokeWidth={10} strokeLinecap="round" />
      <Path d="M30 44 L16 57" stroke="#FFF8EA" strokeWidth={5.5} strokeLinecap="round" />
      <Circle cx="11" cy="54" r="4.5" fill="#FFF8EA" stroke={K} strokeWidth={2.4} />
      <Circle cx="17" cy="61" r="4.5" fill="#FFF8EA" stroke={K} strokeWidth={2.4} />
      <Path d="M20 32 C13 18 28 4 43 9 C57 14 58 33 46 40 C40 43 36 43 31 47 C27 43 23 38 20 32Z" fill={c} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      {hi('M27 19 C30 14 36 12 41 13')}
      <Circle cx="44" cy="25" r="2" fill={shade(c, 0.25)} />
      <Circle cx="36" cy="32" r="1.6" fill={shade(c, 0.25)} />
    </G>
  ),
  steak: (c, c2) => (
    <G>
      <Path d="M9 31 C9 18 26 12 40 14 C55 16 59 29 55 41 C51 53 34 55 22 51 C13 48 9 41 9 31Z" fill={c2} stroke={K} strokeWidth={SW} />
      <Path d="M14 31 C14 22 27 18 39 19 C50 21 53 30 50 39 C47 48 34 49 24 46 C17 44 14 38 14 31Z" fill={c} />
      <Path d="M22 30 C28 26 34 30 40 27 M24 39 C30 36 38 40 44 36" stroke={tint(c, 0.45)} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      <Circle cx="44" cy="25" r="4" fill="#FFF8EA" stroke={K} strokeWidth={2} />
    </G>
  ),
  tripe: (c) => (
    <G>
      <Path d="M8 22 C20 12 44 12 56 22 C58 34 56 46 52 54 C40 58 24 58 12 54 C8 44 6 32 8 22Z" fill={c} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <G stroke={shade(c, 0.22)} strokeWidth={2} fill="none">
        {[22, 32, 42].map((y) =>
          [16, 26, 36, 46].map((x) => <Polygon key={`${x}${y}`} points={`${x},${y} ${x + 4},${y + 3} ${x + 4},${y + 8} ${x},${y + 11} ${x - 4},${y + 8} ${x - 4},${y + 3}`} />)
        )}
      </G>
    </G>
  ),
  shrimp: (c) => (
    <G>
      <Path d="M46 14 C50 7 57 5 62 6 M46 14 C52 10 58 11 61 14" stroke={K} strokeWidth={1.8} fill="none" strokeLinecap="round" />
      <Path d="M15 44 L5 39 L7 52 Z" fill={c} stroke={K} strokeWidth={2.4} strokeLinejoin="round" />
      <Path d="M46 14 C59 24 57 44 43 52 C33 58 19 55 15 45 C21 47 27 46 31 42 C38 36 40 26 34 18 C38 14 42 12 46 14Z" fill={c} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M36 20 L44 17 M39 28 L50 26 M38 37 L48 40 M31 43 L38 50 M24 46 L27 54" stroke={shade(c, 0.28)} strokeWidth={2} strokeLinecap="round" />
      <Circle cx="44" cy="19" r="1.8" fill={K} />
      {hi('M50 28 C51 33 49 38 46 42', 3)}
    </G>
  ),
  crab: (c) => (
    <G>
      <Path d="M16 44 L6 50 M18 48 L10 56 M48 44 L58 50 M46 48 L54 56 M22 34 L14 26 M42 34 L50 26" stroke={K} strokeWidth={3} strokeLinecap="round" />
      <Path d="M8 18 C4 24 8 32 16 30 L12 24 L18 22 C18 16 12 14 8 18Z" fill={c} stroke={K} strokeWidth={2.4} strokeLinejoin="round" />
      <Path d="M56 18 C60 24 56 32 48 30 L52 24 L46 22 C46 16 52 14 56 18Z" fill={c} stroke={K} strokeWidth={2.4} strokeLinejoin="round" />
      <Ellipse cx="32" cy="40" rx="19" ry="13" fill={c} stroke={K} strokeWidth={SW} />
      <Path d="M26 28 V22 M38 28 V22" stroke={K} strokeWidth={2.2} />
      <Circle cx="26" cy="21" r="3" fill="#fff" stroke={K} strokeWidth={1.8} />
      <Circle cx="38" cy="21" r="3" fill="#fff" stroke={K} strokeWidth={1.8} />
      {hi('M20 36 C22 32 26 30 30 30')}
    </G>
  ),
  snail: () => (
    <G>
      <Path d="M6 52 C7 44 15 43 21 46 L53 46 C59 46 61 53 56 55 L9 56 C6 56 5 54 6 52Z" fill="#E8C9A0" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M12 45 L8 34 M18 45 L18 33" stroke={K} strokeWidth={2.2} strokeLinecap="round" />
      <Circle cx="8" cy="33" r="2.4" fill={K} />
      <Circle cx="18" cy="32" r="2.4" fill={K} />
      <Circle cx="38" cy="31" r="17" fill="#C98B4E" stroke={K} strokeWidth={SW} />
      <Path d="M38 31 C38 27 44 27 44 32 C44 39 34 40 32 33 C29 24 42 18 49 26 C55 34 49 46 38 47" stroke={K} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      {hi('M26 24 C28 20 31 17 35 16')}
    </G>
  ),
  shell: (c) => (
    <G>
      <Rect x="25" y="47" width="14" height="9" rx="3" fill={shade(c, 0.15)} stroke={K} strokeWidth={2.4} />
      <Path d="M8 44 C8 24 20 11 32 11 C44 11 56 24 56 44 C48 51 16 51 8 44Z" fill={c} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M32 48 L32 13 M32 48 L20 16 M32 48 L44 16 M32 48 L11 30 M32 48 L53 30" stroke={shade(c, 0.25)} strokeWidth={2} fill="none" />
    </G>
  ),
  beans: (c, c2) => (
    <G>
      {[
        [20, 44, -20], [34, 48, 15], [46, 40, -35], [26, 32, 30], [40, 28, -10], [16, 26, 50], [32, 20, 5],
      ].map(([x, y, r], i) => (
        <G key={i} transform={`rotate(${r} ${x} ${y})`}>
          <Path d={`M${x - 8} ${y} C${x - 8} ${y - 6} ${x + 8} ${y - 6} ${x + 8} ${y} C${x + 8} ${y + 5} ${x + 2} ${y + 3} ${x} ${y + 5} C${x - 3} ${y + 7} ${x - 8} ${y + 5} ${x - 8} ${y}Z`} fill={c} stroke={K} strokeWidth={2.2} />
          {c2 !== 'none' && <Ellipse cx={x} cy={y + 1} rx={2.4} ry={1.6} fill={c2} />}
        </G>
      ))}
    </G>
  ),
  peanut: () => (
    <G transform="rotate(-25 32 32)">
      <Path d="M24 8 C35 6 40 17 36 25 C34 29 35 33 39 37 C47 44 44 58 32 58 C19 58 17 46 23 40 C27 36 27 32 24 28 C16 20 14 10 24 8Z" fill="#E2B77C" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <G fill="#B88A4E">
        {[[26, 14], [31, 19], [27, 22], [30, 44], [35, 49], [27, 50], [33, 40]].map(([x, y], i) => (
          <Circle key={i} cx={x} cy={y} r={1.5} />
        ))}
      </G>
      {hi('M22 16 C22 13 24 11 26 11', 3)}
    </G>
  ),
  palmnuts: () => (
    <G>
      {[
        [22, 40], [40, 42], [31, 30], [18, 26], [44, 26], [31, 50],
      ].map(([x, y], i) => (
        <G key={i}>
          <Ellipse cx={x} cy={y} rx={9} ry={11} fill={i % 2 ? '#E2471B' : '#F06A1F'} stroke={K} strokeWidth={2.4} />
          <Ellipse cx={x} cy={y - 7} rx={4.5} ry={3.5} fill="#3A1A10" />
          <Ellipse cx={x - 3} cy={y + 2} rx={2} ry={3} fill={HI} />
        </G>
      ))}
    </G>
  ),
  jar: (c, c2) => (
    <G>
      <Rect x="13" y="20" width="38" height="38" rx="9" fill={c} stroke={K} strokeWidth={SW} />
      <Rect x="13" y="33" width="38" height="13" fill="#FFF8EA" stroke={K} strokeWidth={2.4} />
      <Circle cx="32" cy="39.5" r="3.5" fill={c2} />
      <Rect x="15" y="11" width="34" height="11" rx="3.5" fill={c2} stroke={K} strokeWidth={SW} />
      {hi('M19 50 V54 M19 25 V29')}
    </G>
  ),
  can: (c) => (
    <G>
      <Rect x="13" y="13" width="38" height="44" rx="5" fill="#C9CFD6" stroke={K} strokeWidth={SW} />
      <Rect x="13" y="22" width="38" height="26" fill={c} stroke={K} strokeWidth={2.4} />
      <Circle cx="32" cy="35" r="7" fill="#FF5A3C" stroke={K} strokeWidth={2} />
      <Path d="M29 28 L32 30 L35 28" stroke={C.leaf} strokeWidth={2.5} fill="none" strokeLinecap="round" />
      <Ellipse cx="32" cy="14" rx="18" ry="3" fill="#E4E8EC" stroke={K} strokeWidth={2} />
      {hi('M18 26 V44')}
    </G>
  ),
  bottle: (c, c2) => (
    <G>
      <Path d="M25 14 H39 C39 19 48 22 48 31 V52 C48 56 46 58 42 58 H22 C18 58 16 56 16 52 V31 C16 22 25 19 25 14Z" fill={c} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Rect x="23" y="5" width="18" height="10" rx="3" fill={c2} stroke={K} strokeWidth={SW} />
      <Rect x="16" y="34" width="32" height="13" fill="#FFF8EA" stroke={K} strokeWidth={2.4} />
      <Path d="M24 40.5 H40" stroke={c} strokeWidth={3} strokeLinecap="round" />
      {hi('M21 30 C21 27 23 25 25 24 M21 50 V54')}
    </G>
  ),
  cube: (c) => (
    <G>
      <Polygon points="32,8 55,19 32,30 9,19" fill={tint(c, 0.35)} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Polygon points="9,19 32,30 32,57 9,46" fill={c} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Polygon points="32,30 55,19 55,46 32,57" fill={shade(c, 0.2)} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Circle cx="43.5" cy="38" r="6" fill={C.chili} stroke={K} strokeWidth={2} />
      <Path d="M14 26 L14 40" stroke={HI} strokeWidth={3} strokeLinecap="round" />
    </G>
  ),
  powder: (c) => (
    <G>
      <Path d="M6 43 C6 56 58 56 58 43 Z" fill="#FFF8EA" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M11 43 C15 26 25 17 32 17 C39 17 49 26 53 43 C40 47 24 47 11 43Z" fill={c} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <G fill={shade(c, 0.3)}>
        {[[24, 34], [32, 27], [40, 36], [30, 40], [36, 31], [21, 41], [44, 42]].map(([x, y], i) => (
          <Circle key={i} cx={x} cy={y} r={1.4} />
        ))}
      </G>
      {hi('M20 33 C22 28 25 24 28 22')}
    </G>
  ),
  yam: (c, c2) => (
    <G>
      <Path d="M7 40 C5 28 20 20 36 20 C50 20 58 27 57 37 C55 48 41 50 26 50 C16 50 8 46 7 40Z" fill={c} stroke={K} strokeWidth={SW} />
      <Ellipse cx="51" cy="35" rx="6.5" ry="11" fill={c2} stroke={K} strokeWidth={2.4} />
      <Path d="M16 32 L20 36 M26 27 L30 31 M22 42 L27 44 M36 40 L40 43" stroke={shade(c, 0.3)} strokeWidth={2} strokeLinecap="round" />
      {hi('M14 34 C17 29 22 26 28 25')}
    </G>
  ),
  cassava: (c, c2) => (
    <G>
      <Path d="M5 49 C12 32 34 19 52 15 C59 14 61 21 57 26 C46 37 24 49 5 49Z" fill={c} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Ellipse cx="54" cy="20" rx="5" ry="7" fill={c2} stroke={K} strokeWidth={2.4} transform="rotate(40 54 20)" />
      <Path d="M22 38 L25 42 M34 30 L37 34 M44 24 L47 28" stroke={shade(c, 0.3)} strokeWidth={2} strokeLinecap="round" />
    </G>
  ),
  plantain: (c) => (
    <G>
      <Path d="M9 21 C13 45 34 55 55 48 C57 46 57 43 54 43 C36 43 22 34 16 17 C14 13 8 15 9 21Z" fill={c} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M14 24 C20 38 34 46 50 46" stroke={shade(c, 0.2)} strokeWidth={2} fill="none" />
      <Path d="M9 21 C9 17 13 14 16 17" stroke={K} strokeWidth={5} fill="none" strokeLinecap="round" />
      <Circle cx="55" cy="46" r="2.6" fill="#5B3A1E" />
      {hi('M17 30 C21 36 27 40 33 42', 3)}
    </G>
  ),
  slices: (c) => (
    <G>
      {[[22, 40], [42, 42], [32, 24]].map(([x, y], i) => (
        <G key={i}>
          <Ellipse cx={x} cy={y} rx="14" ry="11" fill={shade(c, 0.2)} stroke={K} strokeWidth={SW} />
          <Ellipse cx={x} cy={y - 1} rx="10" ry="7.5" fill={c} />
          <Ellipse cx={x - 3} cy={y - 3} rx="3" ry="1.8" fill={HI} />
        </G>
      ))}
    </G>
  ),
  egg: () => (
    <G>
      <Ellipse cx="32" cy="34" rx="22" ry="17" fill="#FFFDF6" stroke={K} strokeWidth={SW} />
      <Circle cx="32" cy="34" r="9" fill={C.palm} stroke={K} strokeWidth={2.4} />
      <Circle cx="29" cy="31" r="2.5" fill={HI} />
    </G>
  ),
  citrus: (c) => (
    <G>
      <Circle cx="32" cy="32" r="23" fill={shade(c, 0.12)} stroke={K} strokeWidth={SW} />
      <Circle cx="32" cy="32" r="18" fill={tint(c, 0.45)} />
      <G stroke="#FFFDF0" strokeWidth={2.2}>
        {[0, 45, 90, 135].map((a) => (
          <Line key={a} x1={32 - 17 * Math.cos((a * Math.PI) / 180)} y1={32 - 17 * Math.sin((a * Math.PI) / 180)} x2={32 + 17 * Math.cos((a * Math.PI) / 180)} y2={32 + 17 * Math.sin((a * Math.PI) / 180)} />
        ))}
      </G>
      <Circle cx="32" cy="32" r="2.6" fill="#FFFDF0" />
    </G>
  ),
  carrot: () => (
    <G>
      <Path d="M44 14 C48 6 54 6 58 8 C54 10 52 14 48 18 M46 14 C46 8 42 4 38 4 C40 8 42 12 44 16" stroke={C.leaf} strokeWidth={4} fill="none" strokeLinecap="round" />
      <Path d="M49 15 C56 21 50 29 44 33 C34 41 18 52 9 55 C11 46 23 30 31 22 C37 15 43 10 49 15Z" fill="#FF8A2B" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M28 30 L33 33 M22 39 L27 41 M36 22 L40 26" stroke="#C75E10" strokeWidth={2} strokeLinecap="round" />
      {hi('M34 20 C30 25 25 31 21 37', 3)}
    </G>
  ),
  cabbage: (c) => (
    <G>
      <Circle cx="32" cy="34" r="23" fill={c} stroke={K} strokeWidth={SW} />
      <Path d="M14 30 C20 20 44 20 50 30 M18 42 C24 34 40 34 46 42" stroke={shade(c, 0.25)} strokeWidth={2.2} fill="none" />
      <Path d="M32 56 V22 M32 42 L22 34 M32 42 L42 34" stroke={tint(c, 0.5)} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      {hi('M16 30 C18 24 22 20 27 18')}
    </G>
  ),
  eggplant: (c) => (
    <G>
      <Path d="M40 18 C53 22 55 38 47 48 C39 58 20 58 12 50 C6 42 14 34 22 30 C30 26 30 20 40 18Z" fill={c} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M36 20 C40 12 50 12 54 18 C50 22 44 22 40 22Z" fill={C.leaf} stroke={K} strokeWidth={2.4} strokeLinejoin="round" />
      <Path d="M50 14 C52 10 55 8 58 8" stroke={K} strokeWidth={2.5} fill="none" strokeLinecap="round" />
      {hi('M18 42 C20 37 25 34 30 33')}
    </G>
  ),
  okra: (c) => (
    <G>
      <Path d="M50 9 C55 11 53 18 48 22 C38 34 24 48 12 55 C7 57 5 52 8 49 C18 39 34 21 46 11 Z" fill={c} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M46 15 C36 27 22 42 10 52" stroke={shade(c, 0.3)} strokeWidth={2} fill="none" />
      <Path d="M48 9 C50 5 54 4 57 5" stroke={K} strokeWidth={3} fill="none" strokeLinecap="round" />
      {hi('M40 20 C34 26 28 32 22 38', 3)}
    </G>
  ),
  pod: () => (
    <G>
      <Path d="M8 46 C10 38 18 40 20 34 C22 26 30 30 33 24 C36 16 46 18 48 12 C52 8 58 12 56 18 C52 26 44 24 41 32 C38 40 30 36 27 44 C24 52 14 54 8 50Z" fill="#8A5A3B" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      {hi('M16 42 C20 40 22 36 24 33', 3)}
    </G>
  ),
  ball: (c) => (
    <G>
      <Ellipse cx="32" cy="50" rx="25" ry="8" fill="#FFF8EA" stroke={K} strokeWidth={SW} />
      <Path d="M12 47 C10 31 20 17 32 17 C44 17 54 31 52 47 C46 54 18 54 12 47Z" fill={c} stroke={K} strokeWidth={SW} />
      {hi('M19 34 C20 28 24 24 29 22')}
    </G>
  ),
  wrapped: (c) => (
    <G>
      <Ellipse cx="32" cy="34" rx="16" ry="24" fill={c} stroke={K} strokeWidth={SW} />
      <Path d="M18 22 C26 30 38 30 46 22 L48 28 C38 38 26 38 16 28Z" fill="#C9B46A" stroke={K} strokeWidth={2.2} strokeLinejoin="round" />
      <Path d="M16 40 C26 48 38 48 48 40 L46 47 C38 54 26 54 18 47Z" fill="#C9B46A" stroke={K} strokeWidth={2.2} strokeLinejoin="round" />
      <Path d="M32 8 C30 4 34 2 36 5" stroke={K} strokeWidth={2.5} fill="none" strokeLinecap="round" />
    </G>
  ),
  sausage: (c) => (
    <G>
      <Path d="M10 42 C16 24 30 18 32 20 M32 20 C36 18 50 24 54 42" stroke={K} strokeWidth={17} fill="none" strokeLinecap="round" />
      <Path d="M10 42 C16 24 30 18 32 20 M32 20 C36 18 50 24 54 42" stroke={c} strokeWidth={11.5} fill="none" strokeLinecap="round" />
      <Circle cx="32" cy="20" r="3.5" fill={shade(c, 0.3)} stroke={K} strokeWidth={2} />
      {hi('M14 36 C17 30 21 26 25 24', 3)}
      {hi('M40 24 C44 26 47 29 49 33', 3)}
    </G>
  ),
  drop: (c) => (
    <G>
      <Path d="M32 6 C40 20 50 30 50 40 C50 50 42 58 32 58 C22 58 14 50 14 40 C14 30 24 20 32 6Z" fill={c} stroke={K} strokeWidth={SW} />
      {hi('M22 40 C22 35 24 31 27 28')}
    </G>
  ),
  coconut: () => (
    <G>
      <Path d="M7 30 A25 25 0 0 0 57 30 Z" fill="#7A4B2A" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M12 30 A20 20 0 0 0 52 30 Z" fill="#FFFDF5" />
      <Ellipse cx="32" cy="30" rx="25" ry="7" fill="#F7F1E1" stroke={K} strokeWidth={SW} />
      <Ellipse cx="32" cy="30" rx="17" ry="4" fill="#FFFFFF" />
    </G>
  ),
  bowl: (c) => (
    <G>
      <Path d="M7 30 C7 50 19 58 32 58 C45 58 57 50 57 30 Z" fill={C.jollof} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Ellipse cx="32" cy="30" rx="25" ry="8" fill={c} stroke={K} strokeWidth={SW} />
      <Circle cx="24" cy="29" r="2.4" fill={tint(c, 0.5)} />
      <Circle cx="38" cy="31" r="2.8" fill={tint(c, 0.5)} />
      <Circle cx="33" cy="27" r="1.6" fill={C.leaf} />
      {hi('M13 38 C15 45 19 50 24 52')}
    </G>
  ),
  noodles: (c) => (
    <G>
      <Path d="M8 28 C14 16 22 26 28 16 C34 26 40 16 46 24 C50 18 56 22 56 28" stroke={K} strokeWidth={6} fill="none" strokeLinecap="round" />
      <Path d="M8 28 C14 16 22 26 28 16 C34 26 40 16 46 24 C50 18 56 22 56 28" stroke={c} strokeWidth={3} fill="none" strokeLinecap="round" />
      <Path d="M7 30 C7 50 19 58 32 58 C45 58 57 50 57 30 Z" fill="#FFF8EA" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M14 40 H50" stroke={C.sky} strokeWidth={3} />
    </G>
  ),
  sheaf: (c) => (
    <G>
      <Path d="M32 60 L22 18 M32 60 L32 12 M32 60 L42 18 M32 60 L14 26 M32 60 L50 26" stroke="#B48A3E" strokeWidth={2.4} strokeLinecap="round" />
      {[[22, 16], [32, 10], [42, 16], [14, 24], [50, 24]].map(([x, y], i) => (
        <Ellipse key={i} cx={x} cy={y} rx={4.5} ry={8} fill={c} stroke={K} strokeWidth={2.2} />
      ))}
      <Rect x="25" y="42" width="14" height="6" rx="2" fill={C.chili} stroke={K} strokeWidth={2} />
    </G>
  ),
};

const SPARKLE = (
  <G fill="#FFFFFF" stroke={K} strokeWidth={1.5}>
    <Polygon points="12,8 14,14 20,16 14,18 12,24 10,18 4,16 10,14" />
    <Polygon points="54,44 55.5,48 59.5,49.5 55.5,51 54,55 52.5,51 48.5,49.5 52.5,48" />
  </G>
);

type Art = [shape: string, c?: string, c2?: string];

/** ingredient id -> [shape, main colour, secondary colour] */
export const INGREDIENT_ART: Record<string, Art> = {
  'long-grain-rice': ['ricebowl', '#FFF6E0'],
  'broken-rice': ['sack', '#F4EBD3'],
  rice: ['ricebowl', '#FFFFFF'],
  'hominy-corn': ['corn', '#F7E7B5'],
  'corn-grits': ['sack', '#F2C94C'],
  'corn-flour': ['powder', '#F6DA7A'],
  'sorghum-flour': ['powder', '#C98E5C'],
  millet: ['sheaf', '#E0B35C'],
  'millet-flour': ['powder', '#E5CF9C'],
  semolina: ['powder', '#F1D98B'],
  'couscous-semolina': ['sack', '#EBD08A'],
  spaghetti: ['noodles', '#F2C94C'],
  talia: ['noodles', '#E9B949'],
  cassava: ['cassava', '#8A5A3B', '#FFF8E7'],
  'cassava-leaf': ['greens', '#3E8E41'],
  'cassava-grains': ['sack', '#FBF2D5'],
  'fermented-cassava-grains': ['sack', '#FFFBEF'],
  gari: ['sack', '#FBF0CF'],
  yam: ['yam', '#8A5A3B', '#FFF5DC'],
  'sweet-potato': ['yam', '#B0503A', '#FFC27A'],
  plantain: ['plantain', '#FFD23F'],
  'alloco-plantain': ['slices', '#F59E2B'],
  tomato: ['tomato', '#EE3B2B'],
  'tomato-paste': ['can', '#E5432D'],
  'tomato-stew': ['bowl', '#D9361E'],
  'red-pepper': ['bellpepper', '#E5432D'],
  pepper: ['chili', '#E5432D'],
  habanero: ['bonnet', '#FF6B1A'],
  onion: ['onion', '#C9728C'],
  garlic: ['garlic'],
  ginger: ['ginger'],
  carrot: ['carrot'],
  cabbage: ['cabbage', '#9ED36A'],
  eggplant: ['eggplant', '#6E3A8C'],
  okra: ['okra', '#5DB548'],
  'dried-okra': ['okra', '#8C8F3E'],
  spinach: ['greens', '#2F9A4A'],
  'leafy-greens': ['greens', '#3FA34D'],
  'water-leaves': ['greens', '#6CC04A'],
  'baobab-leaf': ['leaf', '#4E9A3A'],
  'dried-baobab-leaf': ['powder', '#5E7A35'],
  'moringa-leaf': ['herb', '#6CC04A'],
  turnip: ['onion', '#F3E9F2'],
  shito: ['jar', '#3A2216', '#E5432D'],
  'black-eyed-peas': ['beans', '#F7F0DE', '#2A1A10'],
  'kidney-beans': ['beans', '#A3302A', 'none'],
  'egusi-seeds': ['beans', '#F4EBD0', 'none'],
  groundnut: ['peanut'],
  'groundnut-paste': ['jar', '#B97834', '#E5432D'],
  'peanut-butter': ['jar', '#C98A45', '#2E8FBF'],
  'nkatie-woto': ['jar', '#B97834', '#22A06B'],
  chicken: ['drumstick', '#D9893F'],
  'guinea-fowl': ['drumstick', '#B5672E'],
  'beef-strips': ['steak', '#B23A2A', '#F2D6C2'],
  lamb: ['steak', '#C4493A', '#FFF1E3'],
  'whole-lamb': ['drumstick', '#A8552E'],
  'cow-tripe': ['tripe', '#F1E4CC'],
  'chicken-blood': ['bowl', '#5E1410'],
  'pork-sausage': ['sausage', '#B9473A'],
  'chouriço': ['sausage', '#A3302A'],
  'smoked-sausage': ['sausage', '#8A3B26'],
  'boiled-egg': ['egg'],
  'grouper-fish': ['fish', '#E8E2D5', '#9FB6C9'],
  'grilled-tilapia': ['fish', '#9A9A88', '#5F6B5A'],
  'fried-fish': ['fish', '#E06A3A', '#B8461D'],
  'smoked-fish': ['fish', '#9A5B2E', '#6B3C1C'],
  'stock-fish': ['fish', '#E0D6BC', '#B9A983'],
  'dried-fish': ['fish', '#C49A5E', '#8C6A3A'],
  'guedj-fish': ['fish', '#B68B52', '#7E5B2E'],
  'yet-dried-shellfish': ['shell', '#D8B48A'],
  crayfish: ['shrimp', '#E0673A'],
  'dried-shrimp': ['shrimp', '#F09A6A'],
  'smoked-shrimp': ['shrimp', '#C8562A'],
  crab: ['crab', '#F05A3A'],
  'smoked-crab': ['crab', '#B9472A'],
  clams: ['shell', '#E9DCC6'],
  snails: ['snail'],
  'palm-oil': ['bottle', '#E8421B', '#FFC23D'],
  'vegetable-oil': ['bottle', '#FFD84D', '#22A06B'],
  'olive-oil': ['bottle', '#9BB03A', '#2A1A10'],
  'clarified-butter': ['jar', '#FFE08A', '#C98A00'],
  'palm-nuts': ['palmnuts'],
  'maggi-cube': ['cube', '#F5B700'],
  'cube-maggi-ci': ['cube', '#F2A900'],
  iru: ['beans', '#5A3A22', 'none'],
  'fermented-locust-bean': ['beans', '#6B4426', 'none'],
  ugba: ['beans', '#E7D6A8', 'none'],
  'bay-leaf': ['leaf', '#7DA34A'],
  laurel: ['leaf', '#6C9A44'],
  'laurel-leaf': ['leaf', '#6C9A44'],
  thyme: ['herb', '#7A9A4A'],
  'curry-powder': ['powder', '#F2B705'],
  'dijon-mustard': ['jar', '#E6B422', '#2A1A10'],
  mustard: ['jar', '#F2C200', '#E5432D'],
  'black-pepper': ['powder', '#4A3A30'],
  lime: ['citrus', '#7BC043'],
  lemon: ['citrus', '#FFD84D'],
  tamarind: ['pod'],
  vinegar: ['bottle', '#E9F2F4', '#E5432D'],
  cumin: ['powder', '#A8743A'],
  coriander: ['herb', '#5DB548'],
  paprika: ['powder', '#D9361E'],
  cloves: ['beans', '#5A2E1A', 'none'],
  harissa: ['jar', '#C8281A', '#2A1A10'],
  parsley: ['herb', '#3FA34D'],
  salt: ['powder', '#FFFFFF'],
  'onion-powder': ['powder', '#F2DDB0'],
  'garlic-powder': ['powder', '#F3EBD8'],
  water: ['drop', '#7FD0EE'],
  'coconut-milk': ['coconut'],
  'dried-millet-stalks': ['sheaf', '#A64B2A'],
  banku: ['ball', '#F6EFD8'],
  'golden-pepper': ['chili', '#FFC23D'],
  'potato-greens': ['greens', '#4E9A3A'],
  capitaine: ['fish', '#C9C3B0', '#8A8F7A'],
  'fermented-milk': ['bowl', '#FFFDF2'],
  sugar: ['cube', '#FFFFFF'],
  'wagasi-cheese': ['ball', '#E0533E'],
  tuna: ['fish', '#7D8FA6', '#4E5F78'],
  kenkey: ['wrapped', '#F3E7C0'],
};

export const FoodIcon: React.FC<{ id: string; size?: number }> = ({ id, size = 40 }) => {
  const [shape, c = C.jollof, c2 = C.leaf] = INGREDIENT_ART[id] ?? ['bowl', C.jollof];
  const draw = SHAPES[shape] ?? SHAPES.bowl;
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      {draw(c, c2)}
      {id === 'golden-pepper' && SPARKLE}
    </Svg>
  );
};

export const FOOD_SHAPES = Object.keys(SHAPES);
