import React from 'react';
import Svg, { Defs, Pattern, Path, Rect } from 'react-native-svg';

interface PatternProps {
  opacity?: number;
}

export const SenegalPattern: React.FC<PatternProps> = ({ opacity = 0.15 }) => {
  return (
    <Svg width="100%" height="100%" style={{ position: 'absolute' }}>
      <Defs>
        <Pattern id="senegal-tile" width="40" height="40" patternUnits="userSpaceOnUse">
          <Path
            d="M 0 20 L 20 0 L 40 20 L 20 40 Z"
            fill="none"
            stroke="#FDEF42"
            strokeWidth="1.2"
            strokeOpacity={opacity}
          />
          <Path
            d="M 10 20 L 20 10 L 30 20 L 20 30 Z"
            fill="#FDEF42"
            fillOpacity={opacity * 0.4}
          />
          <Path
            d="M 0 0 L 10 10 M 30 10 L 40 0 M 0 40 L 10 30 M 30 30 L 40 40"
            stroke="#FFFFFF"
            strokeWidth="1"
            strokeOpacity={opacity * 0.7}
          />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#senegal-tile)" />
    </Svg>
  );
};
