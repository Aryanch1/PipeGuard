import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { palette } from './theme';
/**
 * PipeGuard mark: a copper pipe elbow on deep navy, one frost droplet
 * falling from it. Fill 0..1 warms the droplet toward amber.
 */
export function PipeMark({ size = 56, fill = 0.6 }: { size?: number; fill?: number }) {
  const warm = fill > 0.5;
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect x={2} y={2} width={60} height={60} rx={18} fill={palette.navy} />
      <Path d="M14 18 H38 a8 8 0 0 1 8 8 V34" stroke={palette.copper} strokeWidth={7} fill="none" strokeLinecap="round" />
      <Path d="M14 18 H38 a8 8 0 0 1 8 8 V34" stroke={palette.amber} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.8} />
      <Rect x={10} y={13} width={8} height={10} rx={2} fill={palette.amber} />
      <Path d="M46 40 C 46 40, 40 48, 40 52 a6 6 0 0 0 12 0 C 52 48, 46 40, 46 40 Z" fill={warm ? palette.amber : palette.frost} />
      <Circle cx={20} cy={46} r={2.4} fill={palette.frost} opacity={0.85} />
      <Circle cx={28} cy={52} r={1.8} fill={palette.frost} opacity={0.6} />
    </Svg>
  );
}
/** Backwards compatible alias for shared screens (welcome). */
export const LoopMark = PipeMark;
