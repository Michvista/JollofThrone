import React from 'react';
import Svg, { Defs, Pattern, Circle, Line, Rect } from 'react-native-svg';

interface PatternProps {
  opacity?: number;
}

export const GambiaPattern: React.FC<PatternProps> = ({ opacity = 0.15 }) => {
  return (
    <Svg width="100%" height="100%" style={{ position: 'absolute' }}>
      <Defs>
        <Pattern id="gambia-tile" width="48" height="48" patternUnits="userSpaceOnUse">
          <Circle cx="24" cy="24" r="18" stroke="#FFFFFF" strokeWidth="1" strokeOpacity={opacity} fill="none" />
          <Circle cx="24" cy="24" r="10" stroke="#CE1126" strokeWidth="1" strokeOpacity={opacity} fill="none" />
          <Circle cx="24" cy="24" r="3" fill="#FFFFFF" fillOpacity={opacity} />
          <Line x1="24" y1="2" x2="24" y2="8" stroke="#FFFFFF" strokeWidth="1" strokeOpacity={opacity} />
          <Line x1="24" y1="40" x2="24" y2="46" stroke="#FFFFFF" strokeWidth="1" strokeOpacity={opacity} />
          <Line x1="2" y1="24" x2="8" y2="24" stroke="#FFFFFF" strokeWidth="1" strokeOpacity={opacity} />
          <Line x1="40" y1="24" x2="46" y2="24" stroke="#FFFFFF" strokeWidth="1" strokeOpacity={opacity} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#gambia-tile)" />
    </Svg>
  );
};
