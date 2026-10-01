import { useId } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Mask, Rect, Stop } from 'react-native-svg';

import { previewMaterialTones } from '../foundation/material';

export function MaterialRingGraphic({
  size,
  stroke,
  progress,
  color,
  trackColor,
}: {
  size: number;
  stroke: number;
  progress: number;
  color: string;
  trackColor: string;
}) {
  const id = useId().replace(/:/g, '');
  const gradientId = `ring-gradient-${id}`;
  const maskId = `ring-mask-${id}`;
  const tones = previewMaterialTones(color);
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedProgress = Math.max(0, Math.min(1, progress));
  const progressDash = `${circumference * clampedProgress} ${circumference}`;
  const grainStroke = Math.max(0.8, stroke * 0.30);
  const grainDot = Math.max(0.42, stroke * 0.055);
  const grainGap = Math.max(1.15, stroke * 0.22);

  return (
    <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0" stopColor={tones.highlight} />
          <Stop offset="0.54" stopColor={tones.base} />
          <Stop offset="1" stopColor={tones.deep} />
        </LinearGradient>
        <Mask id={maskId}>
          <Rect x="0" y="0" width={size} height={size} fill="#000000" />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#FFFFFF"
            strokeWidth={stroke}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={progressDash}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </Mask>
      </Defs>

      <Circle cx={size / 2} cy={size / 2} r={radius} stroke={trackColor} strokeWidth={stroke} fill="none" />
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={`url(#${gradientId})`}
        strokeWidth={stroke}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={progressDash}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="#FFFFFF"
        strokeWidth={grainStroke}
        strokeOpacity={0.14}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={`${grainDot} ${grainGap}`}
        mask={`url(#${maskId})`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={tones.deep}
        strokeWidth={Math.max(0.7, grainStroke * 0.78)}
        strokeOpacity={0.08}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={`${Math.max(0.36, grainDot * 0.8)} ${grainGap * 1.55}`}
        strokeDashoffset={grainGap * 0.6}
        mask={`url(#${maskId})`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </Svg>
  );
}
