import React from 'react';
import Svg, { Defs, Pattern, Path, Rect } from 'react-native-svg';

interface PatternProps {
  opacity?: number;
}

export const GuineaPattern: React.FC<PatternProps> = ({ opacity = 0.15 }) => {
  return (
    <Svg width="100%" height="100%" style={{ position: 'absolute' }}>
      <Defs>
        <Pattern id="fula-tile" width="32" height="32" patternUnits="userSpaceOnUse">
          <Path
            d="M 0 16 L 16 0 L 32 16 L 16 32 Z"
            fill="none"
            stroke="#FCD116"
            strokeWidth="1.2"
            strokeOpacity={opacity}
          />
          <Path
            d="M 0 0 L 8 8 M 24 8 L 32 0 M 0 32 L 8 24 M 24 24 L 32 32"
            stroke="#009A44"
            strokeWidth="1.2"
            strokeOpacity={opacity}
          />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#fula-tile)" />
    </Svg>
  );
};
