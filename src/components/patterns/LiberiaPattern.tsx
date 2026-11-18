import React from 'react';
import Svg, { Defs, Pattern, Rect, Line } from 'react-native-svg';

interface PatternProps {
  opacity?: number;
}

export const LiberiaPattern: React.FC<PatternProps> = ({ opacity = 0.15 }) => {
  return (
    <Svg width="100%" height="100%" style={{ position: 'absolute' }}>
      <Defs>
        <Pattern id="liberia-tile" width="44" height="44" patternUnits="userSpaceOnUse">
          <Rect x="2" y="2" width="18" height="18" fill="#002868" fillOpacity={opacity * 0.8} />
          <Rect x="24" y="2" width="18" height="18" fill="#FFFFFF" fillOpacity={opacity * 0.4} />
          <Rect x="2" y="24" width="18" height="18" fill="#FFFFFF" fillOpacity={opacity * 0.4} />
          <Rect x="24" y="24" width="18" height="18" fill="#002868" fillOpacity={opacity * 0.8} />
          <Line x1="2" y1="2" x2="20" y2="20" stroke="#FFFFFF" strokeWidth="1" strokeOpacity={opacity} />
          <Line x1="24" y1="2" x2="42" y2="20" stroke="#BF0A30" strokeWidth="1" strokeOpacity={opacity} />
          <Line x1="2" y1="24" x2="20" y2="42" stroke="#BF0A30" strokeWidth="1" strokeOpacity={opacity} />
          <Line x1="24" y1="24" x2="42" y2="42" stroke="#FFFFFF" strokeWidth="1" strokeOpacity={opacity} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#liberia-tile)" />
    </Svg>
  );
};
