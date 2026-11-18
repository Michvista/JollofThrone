import React from 'react';
import Svg, { Defs, Pattern, Path, Rect } from 'react-native-svg';

interface PatternProps {
  opacity?: number;
}

export const BeninPattern: React.FC<PatternProps> = ({ opacity = 0.15 }) => {
  return (
    <Svg width="100%" height="100%" style={{ position: 'absolute' }}>
      <Defs>
        <Pattern id="fon-chevron-tile" width="40" height="40" patternUnits="userSpaceOnUse">
          <Path
            d="M 0 10 L 20 25 L 40 10 L 40 20 L 20 35 L 0 20 Z"
            fill="#FCD116"
            fillOpacity={opacity * 0.5}
            stroke="#FFFFFF"
            strokeWidth="1"
            strokeOpacity={opacity}
          />
          <Path
            d="M 0 30 L 20 45 L 40 30"
            fill="none"
            stroke="#008751"
            strokeWidth="1.5"
            strokeOpacity={opacity}
          />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#fon-chevron-tile)" />
    </Svg>
  );
};
