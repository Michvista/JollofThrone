import React from 'react';
import Svg, { Defs, Pattern, Path, Rect, Circle } from 'react-native-svg';

interface PatternProps {
  opacity?: number;
}

export const IvoryCoastPattern: React.FC<PatternProps> = ({ opacity = 0.15 }) => {
  return (
    <Svg width="100%" height="100%" style={{ position: 'absolute' }}>
      <Defs>
        <Pattern id="baoule-tile" width="36" height="36" patternUnits="userSpaceOnUse">
          <Path
            d="M 18 2 L 34 18 L 18 34 L 2 18 Z"
            fill="none"
            stroke="#009A44"
            strokeWidth="1.5"
            strokeOpacity={opacity}
          />
          <Path
            d="M 18 8 L 28 18 L 18 28 L 8 18 Z"
            fill="#FFFFFF"
            fillOpacity={opacity * 0.5}
          />
          <Circle cx="18" cy="18" r="2.5" fill="#F77F00" fillOpacity={opacity} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#baoule-tile)" />
    </Svg>
  );
};
