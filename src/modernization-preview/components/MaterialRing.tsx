import { useId } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, RadialGradient, Stop } from 'react-native-svg';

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
  const baseGradientId = `ring-base-${id}`;
  const lightCloudId = `ring-light-cloud-${id}`;
  const deepCloudId = `ring-deep-cloud-${id}`;
  const tones = previewMaterialTones(color);
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedProgress = Math.max(0, Math.min(1, progress));
  const progressDash = `${circumference * clampedProgress} ${circumference}`;
  const transform = `rotate(-90 ${size / 2} ${size / 2})`;

  return (
    <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id={baseGradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0" stopColor={tones.highlight} />
          <Stop offset="0.28" stopColor={tones.base} />
          <Stop offset="0.54" stopColor={tones.soft} />
          <Stop offset="0.78" stopColor={tones.deep} />
          <Stop offset="1" stopColor={tones.base} />
        </LinearGradient>
        <RadialGradient id={lightCloudId} cx="24%" cy="18%" rx="72%" ry="72%">
          <Stop offset="0" stopColor={tones.highlight} stopOpacity={0.74} />
          <Stop offset="0.44" stopColor={tones.highlight} stopOpacity={0.26} />
          <Stop offset="1" stopColor={tones.highlight} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id={deepCloudId} cx="82%" cy="78%" rx="72%" ry="72%">
          <Stop offset="0" stopColor={tones.deep} stopOpacity={0.42} />
          <Stop offset="0.50" stopColor={tones.deep} stopOpacity={0.16} />
          <Stop offset="1" stopColor={tones.deep} stopOpacity={0} />
        </RadialGradient>
      </Defs>

      <Circle cx={size / 2} cy={size / 2} r={radius} stroke={trackColor} strokeWidth={stroke} fill="none" />
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={`url(#${baseGradientId})`}
        strokeWidth={stroke}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={progressDash}
        transform={transform}
      />
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={`url(#${lightCloudId})`}
        strokeWidth={stroke}
        strokeOpacity={0.34}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={progressDash}
        transform={transform}
      />
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={`url(#${deepCloudId})`}
        strokeWidth={stroke}
        strokeOpacity={0.22}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={progressDash}
        transform={transform}
      />
    </Svg>
  );
}
