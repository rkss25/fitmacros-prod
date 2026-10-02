import { useId, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, RadialGradient, Stop } from 'react-native-svg';

import { createPreviewCloudLayout, previewMaterialTones, type PreviewCloudTone } from '../foundation/material';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';

function toneColor(tone: PreviewCloudTone, tones: ReturnType<typeof previewMaterialTones>) {
  return tone === 'shallow' ? tones.shallow : tone === 'deep' ? tones.deep : tones.soft;
}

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
  const theme = usePreviewTheme();
  const id = useId().replace(/:/g, '');
  const baseGradientId = `ring-base-${id}`;
  const specularGradientId = `ring-specular-${id}`;
  const tones = previewMaterialTones(color, theme.mode);
  const clouds = useMemo(
    () => createPreviewCloudLayout(`ring-${id}-${color}`, 5),
    [color, id],
  );
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedProgress = Math.max(0, Math.min(1, progress));
  const progressDash = `${circumference * clampedProgress} ${circumference}`;
  const transform = `rotate(-90 ${size / 2} ${size / 2})`;
  const cloudStrength = theme.mode === 'dark' ? 0.50 : 0.72;

  return (
    <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id={baseGradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0" stopColor={tones.base} />
          <Stop offset="0.56" stopColor={tones.base} />
          <Stop offset="0.74" stopColor={tones.shallow} />
          <Stop offset="0.90" stopColor={tones.soft} />
          <Stop offset="1" stopColor={tones.deep} />
        </LinearGradient>
        <LinearGradient id={specularGradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0" stopColor={tones.base} stopOpacity={0} />
          <Stop offset="0.18" stopColor={tones.base} stopOpacity={0.03} />
          <Stop offset="0.32" stopColor={tones.base} stopOpacity={0.08} />
          <Stop offset="0.48" stopColor={tones.base} stopOpacity={0.28} />
          <Stop offset="0.64" stopColor={tones.base} stopOpacity={0.12} />
          <Stop offset="0.78" stopColor={tones.base} stopOpacity={0.04} />
          <Stop offset="1" stopColor={tones.base} stopOpacity={0} />
        </LinearGradient>
        {clouds.map((cloud, index) => {
          const cloudId = `ring-cloud-${id}-${index}`;
          const cloudColor = toneColor(cloud.tone, tones);
          return (
            <RadialGradient
              key={cloudId}
              id={cloudId}
              cx={`${cloud.x}%`}
              cy={`${cloud.y}%`}
              rx={`${cloud.rx}%`}
              ry={`${cloud.ry}%`}
            >
              <Stop offset="0" stopColor={cloudColor} stopOpacity={cloud.opacity * cloudStrength} />
              <Stop offset="0.38" stopColor={cloudColor} stopOpacity={cloud.opacity * cloudStrength * 0.55} />
              <Stop offset="1" stopColor={cloudColor} stopOpacity={0} />
            </RadialGradient>
          );
        })}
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
      {clouds.map((cloud, index) => (
        <Circle
          key={index}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={`url(#ring-cloud-${id}-${index})`}
          strokeWidth={stroke}
          strokeOpacity={theme.mode === 'dark' ? 0.30 : 0.44}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={progressDash}
          transform={transform}
        />
      ))}
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={`url(#${specularGradientId})`}
        strokeWidth={stroke}
        strokeOpacity={theme.mode === 'dark' ? 0.34 : 0.48}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={progressDash}
        transform={transform}
      />
    </Svg>
  );
}
