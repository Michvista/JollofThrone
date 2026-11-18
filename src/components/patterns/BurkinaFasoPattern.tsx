import React from 'react';
import Svg, { Defs, Pattern, Line, Rect, Path } from 'react-native-svg';

interface PatternProps {
  opacity?: number;
}

export const BurkinaFasoPattern: React.FC<PatternProps> = ({ opacity = 0.15 }) => {
  return (
    <Svg width="100%" height="100%" style={{ position: 'absolute' }}>
      <Defs>
        <Pattern id="danfani-tile" width="42" height="42" patternUnits="userSpaceOnUse">
          <Line x1="0" y1="7" x2="42" y2="7" stroke="#009A44" strokeWidth="2" strokeOpacity={opacity} />
          <Line x1="0" y1="21" x2="42" y2="21" stroke="#EF2B2D" strokeWidth="2" strokeOpacity={opacity} />
          <Line x1="0" y1="35" x2="42" y2="35" stroke="#FCD116" strokeWidth="2" strokeOpacity={opacity} />
          <Path
            d="M 21 14 L 23 19 L 28 19 L 24 22 L 26 27 L 21 24 L 16 27 L 18 22 L 14 19 L 19 19 Z"
            fill="#FCD116"
            fillOpacity={opacity}
          />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#danfani-tile)" />
    </Svg>
  );
};
