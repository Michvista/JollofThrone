import React from 'react';
import Svg, { Defs, Pattern, Path, Rect } from 'react-native-svg';

interface PatternProps {
  opacity?: number;
}

export const CapeVerdePattern: React.FC<PatternProps> = ({ opacity = 0.15 }) => {
  return (
    <Svg width="100%" height="100%" style={{ position: 'absolute' }}>
      <Defs>
        <Pattern id="azulejo-crescent-tile" width="40" height="40" patternUnits="userSpaceOnUse">
          <Rect x="0" y="0" width="40" height="40" fill="none" stroke="#FFFFFF" strokeWidth="0.8" strokeOpacity={opacity} />
          <Path
            d="M 0 20 A 20 20 0 0 1 20 0 L 0 0 Z"
            fill="#CF2027"
            fillOpacity={opacity * 0.4}
            stroke="#FFFFFF"
            strokeWidth="1"
            strokeOpacity={opacity}
          />
          <Path
            d="M 40 20 A 20 20 0 0 1 20 40 L 40 40 Z"
            fill="#FFFFFF"
            fillOpacity={opacity * 0.3}
            stroke="#FFFFFF"
            strokeWidth="1"
            strokeOpacity={opacity}
          />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#azulejo-crescent-tile)" />
    </Svg>
  );
};
