import React from 'react';
import Svg, { Defs, Pattern, Path, Circle, Rect } from 'react-native-svg';

interface PatternProps {
  opacity?: number;
}

export const NigerPattern: React.FC<PatternProps> = ({ opacity = 0.15 }) => {
  return (
    <Svg width="100%" height="100%" style={{ position: 'absolute' }}>
      <Defs>
        <Pattern id="tuareg-cross-tile" width="44" height="44" patternUnits="userSpaceOnUse">
          <Circle cx="22" cy="10" r="5" fill="none" stroke="#FFFFFF" strokeWidth="1.2" strokeOpacity={opacity} />
          <Path
            d="M 22 15 L 22 36 M 12 24 L 32 24 M 14 36 L 22 32 L 30 36"
            stroke="#009A44"
            strokeWidth="1.5"
            strokeOpacity={opacity}
          />
          <Circle cx="22" cy="24" r="2" fill="#FFFFFF" fillOpacity={opacity} />
          <Circle cx="12" cy="24" r="1.5" fill="#FFFFFF" fillOpacity={opacity} />
          <Circle cx="32" cy="24" r="1.5" fill="#FFFFFF" fillOpacity={opacity} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#tuareg-cross-tile)" />
    </Svg>
  );
};
