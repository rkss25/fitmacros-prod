import { useId, useMemo } from 'react';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';

import { createPreviewCloudLayout, hexToRgba, previewMaterialTones, type PreviewCloudTone } from '../foundation/material';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';

function toneColor(tone: PreviewCloudTone, tones: ReturnType<typeof previewMaterialTones>) {
  return tone === 'shallow' ? tones.shallow : tone === 'deep' ? tones.deep : tones.soft;
}

export function MaterialFill({ color, style, variant = 'material', compressed = false }: { color: string; style?: ViewStyle | ViewStyle[]; variant?: string; compressed?: boolean }) {
  const theme = usePreviewTheme();
  const id = useId();
  const tones = previewMaterialTones(color, theme.mode);
  const clouds = useMemo(() => createPreviewCloudLayout(`${variant}-${id}-${color}`, 7), [color, id, variant]);
  const compressionStrength = compressed ? 0.48 : 1;
  const cloudStrength = (theme.mode === 'dark' ? 0.48 : 0.68) * (compressed ? 0.72 : 1);
  const sheenStrength = (theme.mode === 'dark' ? 0.34 : 1) * compressionStrength;

  const webStyle = Platform.OS === 'web'
    ? ({
        backgroundColor: tones.base,
        backgroundImage: [
          `linear-gradient(116deg, transparent 4%, ${hexToRgba(tones.highlight, 0.10 * sheenStrength)} 18%, ${hexToRgba(tones.highlight, 0.42 * sheenStrength)} 35%, ${hexToRgba(tones.highlight, 0.76 * sheenStrength)} 49%, ${hexToRgba(tones.highlight, 0.34 * sheenStrength)} 63%, ${hexToRgba(tones.highlight, 0.08 * sheenStrength)} 80%, transparent 94%)`,
          ...clouds.slice(0, 2).map((cloud) => `radial-gradient(ellipse ${Math.max(12, cloud.rx * 0.72).toFixed(1)}% ${Math.max(10, cloud.ry * 0.62).toFixed(1)}% at ${cloud.x.toFixed(1)}% ${cloud.y.toFixed(1)}%, ${hexToRgba(tones.highlight, (theme.mode === 'dark' ? 0.024 : 0.085) * compressionStrength)} 0%, transparent 72%)`),
          ...clouds.map((cloud) => {
            const cloudColor = toneColor(cloud.tone, tones);
            const opacity = cloud.opacity * cloudStrength;
            return `radial-gradient(ellipse ${cloud.rx.toFixed(1)}% ${cloud.ry.toFixed(1)}% at ${cloud.x.toFixed(1)}% ${cloud.y.toFixed(1)}%, ${hexToRgba(cloudColor, opacity)} 0%, ${hexToRgba(cloudColor, opacity * 0.60)} 36%, transparent 76%)`;
          }),
          `linear-gradient(145deg, ${tones.base} 0%, ${tones.base} 46%, ${tones.shallow} 66%, ${tones.soft} 84%, ${tones.deep} 100%)`,
        ].join(', '),
      } as unknown as ViewStyle)
    : { backgroundColor: tones.base };

  return (
    <View pointerEvents="none" style={[styles.fill, webStyle, style]}>
      {Platform.OS !== 'web' ? clouds.map((cloud, index) => {
        const cloudColor = toneColor(cloud.tone, tones);
        return <View key={`cloud-${index}`} style={[styles.nativeCloud, {
          width: `${Math.min(115, cloud.rx * 1.9)}%`,
          height: `${Math.min(115, cloud.ry * 1.9)}%`,
          left: `${cloud.x - cloud.rx * 0.95}%`,
          top: `${cloud.y - cloud.ry * 0.95}%`,
          backgroundColor: cloudColor,
          opacity: cloud.opacity * cloudStrength * 0.48,
        } as ViewStyle]} />;
      }) : null}
      {Platform.OS !== 'web' ? clouds.slice(0, 2).map((cloud, index) => (
        <View key={`sheen-${index}`} style={[styles.nativeSheenPatch, {
          width: `${Math.min(72, Math.max(28, cloud.rx * 1.25))}%`,
          height: `${Math.min(64, Math.max(22, cloud.ry * 1.10))}%`,
          left: `${cloud.x - cloud.rx * 0.60}%`,
          top: `${cloud.y - cloud.ry * 0.52}%`,
          backgroundColor: tones.highlight,
          opacity: (theme.mode === 'dark' ? 0.018 : 0.075) * compressionStrength,
        } as ViewStyle]} />
      )) : null}
      {Platform.OS !== 'web' ? <>
        <View style={[styles.nativeSpecularWide, { backgroundColor: tones.highlight, opacity: (theme.mode === 'dark' ? 0.016 : 0.060) * compressionStrength }]} />
        <View style={[styles.nativeSpecularMid, { backgroundColor: tones.highlight, opacity: (theme.mode === 'dark' ? 0.026 : 0.095) * compressionStrength }]} />
        <View style={[styles.nativeSpecularCore, { backgroundColor: tones.highlight, opacity: (theme.mode === 'dark' ? 0.040 : 0.130) * compressionStrength }]} />
      </> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFillObject, overflow: 'hidden' },
  nativeCloud: { position: 'absolute', borderRadius: 999 },
  nativeSheenPatch: { position: 'absolute', borderRadius: 999 },
  nativeSpecularWide: { position: 'absolute', width: '72%', height: '190%', left: '2%', top: '-45%', borderRadius: 999, transform: [{ rotate: '18deg' }] },
  nativeSpecularMid: { position: 'absolute', width: '50%', height: '190%', left: '13%', top: '-45%', borderRadius: 999, transform: [{ rotate: '18deg' }] },
  nativeSpecularCore: { position: 'absolute', width: '28%', height: '190%', left: '24%', top: '-45%', borderRadius: 999, transform: [{ rotate: '18deg' }] },
});
