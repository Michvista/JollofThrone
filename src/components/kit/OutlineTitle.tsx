import React from 'react';
import Svg, { Text as SvgText } from 'react-native-svg';
import { C, F } from '../../theme';

/** Big chunky title text with thick ink outline + drop (SVG so it works everywhere). */
export const OutlineTitle: React.FC<{
  text: string;
  size?: number;
  color?: string;
  width?: number;
  stroke?: number;
  rotate?: number;
}> = ({ text, size = 56, color = C.palm, width = 340, stroke, rotate = 0 }) => {
  const sw = stroke ?? Math.max(6, size * 0.16);
  const h = size * 1.25;
  const common = {
    x: width / 2,
    y: size * 1.02,
    fontSize: size,
    fontFamily: F.display,
    textAnchor: 'middle' as const,
  };
  return (
    <Svg width={width} height={h} style={{ transform: [{ rotate: `${rotate}deg` }] }}>
      <SvgText {...common} y={common.y + size * 0.09} fill={C.ink} stroke={C.ink} strokeWidth={sw} strokeLinejoin="round">
        {text}
      </SvgText>
      <SvgText {...common} fill={color} stroke={C.ink} strokeWidth={sw} strokeLinejoin="round">
        {text}
      </SvgText>
      <SvgText {...common} fill={color}>
        {text}
      </SvgText>
    </Svg>
  );
};
