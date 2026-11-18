import React from 'react';
import Svg, { Defs, Pattern, Rect, G } from 'react-native-svg';

interface PatternProps {
  opacity?: number;
}

export const MauritaniaPattern: React.FC<PatternProps> = ({ opacity = 0.15 }) => {
  return (
    <Svg width="100%" height="100%" style={{ position: 'absolute' }}>
      <Defs>
        <Pattern id="islamic-star-tile" width="48" height="48" patternUnits="userSpaceOnUse">
          <G transform="translate(24, 24)">
            <Rect
              x="-12"
              y="-12"
              width="24"
              height="24"
              fill="none"
              stroke="#FFD700"
              strokeWidth="1.2"
              strokeOpacity={opacity}
            />
            <Rect
              x="-12"
              y="-12"
              width="24"
              height="24"
              transform="rotate(45)"
              fill="none"
              stroke="#FFD700"
              strokeWidth="1.2"
              strokeOpacity={opacity}
            />
            <Rect
              x="-6"
              y="-6"
              width="12"
              height="12"
              fill="#FFFFFF"
              fillOpacity={opacity * 0.3}
            />
          </G>
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#islamic-star-tile)" />
    </Svg>
  );
};
