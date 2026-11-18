import React from 'react';
import Svg, { Defs, Pattern, Rect } from 'react-native-svg';

interface PatternProps {
  opacity?: number;
}

export const GhanaPattern: React.FC<PatternProps> = ({ opacity = 0.15 }) => {
  return (
    <Svg width="100%" height="100%" style={{ position: 'absolute' }}>
      <Defs>
        <Pattern id="kente-tile" width="48" height="48" patternUnits="userSpaceOnUse">
          <Rect x="0" y="0" width="12" height="48" fill="#FCD116" fillOpacity={opacity} />
          <Rect x="12" y="0" width="6" height="48" fill="#006B3F" fillOpacity={opacity} />
          <Rect x="18" y="0" width="12" height="48" fill="#CE1126" fillOpacity={opacity} />
          <Rect x="30" y="0" width="18" height="48" fill="#000000" fillOpacity={opacity * 0.8} />
          <Rect x="0" y="12" width="48" height="4" fill="#FFFFFF" fillOpacity={opacity * 0.6} />
          <Rect x="0" y="28" width="48" height="8" fill="#FCD116" fillOpacity={opacity * 0.5} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#kente-tile)" />
    </Svg>
  );
};
