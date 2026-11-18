import React from 'react';
import Svg, { Defs, Pattern, Rect, Line, Circle } from 'react-native-svg';

interface PatternProps {
  opacity?: number;
}

export const MaliPattern: React.FC<PatternProps> = ({ opacity = 0.15 }) => {
  return (
    <Svg width="100%" height="100%" style={{ position: 'absolute' }}>
      <Defs>
        <Pattern id="bogolan-tile" width="50" height="50" patternUnits="userSpaceOnUse">
          <Rect x="4" y="4" width="20" height="20" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeOpacity={opacity} />
          <Line x1="4" y1="4" x2="24" y2="24" stroke="#FFFFFF" strokeWidth="1.2" strokeOpacity={opacity} />
          <Line x1="4" y1="14" x2="14" y2="24" stroke="#FFFFFF" strokeWidth="1" strokeOpacity={opacity} />
          <Line x1="14" y1="4" x2="24" y2="14" stroke="#FFFFFF" strokeWidth="1" strokeOpacity={opacity} />
          <Rect x="28" y="28" width="18" height="18" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeOpacity={opacity} />
          <Circle cx="37" cy="37" r="4" fill="#FFFFFF" fillOpacity={opacity} />
          <Line x1="28" y1="14" x2="46" y2="14" stroke="#CE1126" strokeWidth="1.2" strokeOpacity={opacity} strokeDasharray="3,3" />
          <Line x1="14" y1="36" x2="14" y2="48" stroke="#009A00" strokeWidth="1.2" strokeOpacity={opacity} strokeDasharray="3,3" />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#bogolan-tile)" />
    </Svg>
  );
};
