import React from 'react';
import Svg, { Defs, Pattern, Line, Rect } from 'react-native-svg';

interface PatternProps {
  opacity?: number;
}

export const NigeriaPattern: React.FC<PatternProps> = ({ opacity = 0.15 }) => {
  return (
    <Svg width="100%" height="100%" style={{ position: 'absolute' }}>
      <Defs>
        <Pattern id="adire-tile" width="40" height="40" patternUnits="userSpaceOnUse">
          <Line x1="0" y1="0" x2="40" y2="40" stroke="#FFFFFF" strokeWidth="1" strokeOpacity={opacity} />
          <Line x1="40" y1="0" x2="0" y2="40" stroke="#FFFFFF" strokeWidth="1" strokeOpacity={opacity} />
          <Line x1="20" y1="0" x2="40" y2="20" stroke="#F5D142" strokeWidth="0.8" strokeOpacity={opacity} />
          <Line x1="0" y1="20" x2="20" y2="40" stroke="#F5D142" strokeWidth="0.8" strokeOpacity={opacity} />
          <Line x1="20" y1="0" x2="0" y2="20" stroke="#F5D142" strokeWidth="0.8" strokeOpacity={opacity} />
          <Line x1="40" y1="20" x2="20" y2="40" stroke="#F5D142" strokeWidth="0.8" strokeOpacity={opacity} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#adire-tile)" />
    </Svg>
  );
};
