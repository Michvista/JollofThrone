import React from 'react';
import Svg, { Defs, Pattern, Path, Line, Rect } from 'react-native-svg';

interface PatternProps {
  opacity?: number;
}

export const TogoPattern: React.FC<PatternProps> = ({ opacity = 0.15 }) => {
  return (
    <Svg width="100%" height="100%" style={{ position: 'absolute' }}>
      <Defs>
        <Pattern id="kpokpo-stripe-tile" width="36" height="36" patternUnits="userSpaceOnUse">
          <Line x1="0" y1="0" x2="36" y2="0" stroke="#FFCE00" strokeWidth="2" strokeOpacity={opacity} />
          <Line x1="0" y1="18" x2="36" y2="18" stroke="#FFFFFF" strokeWidth="1" strokeOpacity={opacity * 0.7} />
          <Path
            d="M 0 9 L 9 15 L 18 9 L 27 15 L 36 9"
            fill="none"
            stroke="#FFCE00"
            strokeWidth="1.2"
            strokeOpacity={opacity}
          />
          <Path
            d="M 0 27 L 9 33 L 18 27 L 27 33 L 36 27"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.2"
            strokeOpacity={opacity}
          />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#kpokpo-stripe-tile)" />
    </Svg>
  );
};
