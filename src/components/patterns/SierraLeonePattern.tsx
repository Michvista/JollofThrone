import React from 'react';
import Svg, { Defs, Pattern, Path, Rect } from 'react-native-svg';

interface PatternProps {
  opacity?: number;
}

export const SierraLeonePattern: React.FC<PatternProps> = ({ opacity = 0.15 }) => {
  return (
    <Svg width="100%" height="100%" style={{ position: 'absolute' }}>
      <Defs>
        <Pattern id="gara-swirl-tile" width="40" height="40" patternUnits="userSpaceOnUse">
          <Path
            d="M 5 20 Q 12 5, 20 20 T 35 20"
            fill="none"
            stroke="#0072C6"
            strokeWidth="1.5"
            strokeOpacity={opacity}
          />
          <Path
            d="M 5 10 Q 12 25, 20 10 T 35 10"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1"
            strokeOpacity={opacity * 0.8}
          />
          <Path
            d="M 5 30 Q 12 15, 20 30 T 35 30"
            fill="none"
            stroke="#1EB53A"
            strokeWidth="1.2"
            strokeOpacity={opacity}
          />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#gara-swirl-tile)" />
    </Svg>
  );
};
