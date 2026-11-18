import React from 'react';
import Svg, { Defs, Pattern, Path, Rect, Circle } from 'react-native-svg';

interface PatternProps {
  opacity?: number;
}

export const GuineaBissauPattern: React.FC<PatternProps> = ({ opacity = 0.15 }) => {
  return (
    <Svg width="100%" height="100%" style={{ position: 'absolute' }}>
      <Defs>
        <Pattern id="azulejo-bissau-tile" width="40" height="40" patternUnits="userSpaceOnUse">
          <Rect x="1" y="1" width="38" height="38" fill="none" stroke="#FFFFFF" strokeWidth="0.8" strokeOpacity={opacity} />
          <Path
            d="M 20 5 C 12 12, 12 28, 20 35 C 28 28, 28 12, 20 5 Z"
            fill="#F7D117"
            fillOpacity={opacity * 0.4}
            stroke="#F7D117"
            strokeWidth="1"
            strokeOpacity={opacity}
          />
          <Path
            d="M 5 20 C 12 12, 28 12, 35 20 C 28 28, 12 28, 5 20 Z"
            fill="#009A44"
            fillOpacity={opacity * 0.3}
            stroke="#009A44"
            strokeWidth="1"
            strokeOpacity={opacity}
          />
          <Circle cx="20" cy="20" r="3" fill="#FFFFFF" fillOpacity={opacity} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#azulejo-bissau-tile)" />
    </Svg>
  );
};
