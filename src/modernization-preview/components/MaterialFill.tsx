import { useId, useMemo } from 'react';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';

import { createPreviewCloudLayout, hexToRgba, previewMaterialTones, type PreviewCloudTone } from '../foundation/material';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';

function toneColor(tone: PreviewCloudTone, tones: ReturnType<typeof previewMaterialTones>) {
  return tone === 'shallow' ? tones.shallow : tone === 'deep' ? tones.deep : tones.soft;
}

export function MaterialFill({
  color,
  style,
  variant = 'material',
}: {
  color: string;
  style?: ViewStyle | ViewStyle[];
  variant?: string;
}) {
  const theme = usePreviewTheme();
  const id = useId();
  const tones = previewMaterialTones(color, theme.mode);
  const clouds = useMemo(
    () => createPreviewCloudLayout(`${variant}-${id}-${color}`, 7),
    [color, id, variant],
  );
  const cloudStrength = theme.mode === 'dark' ? 0.52 : 0.78;

  const webStyle = Platform.OS === 'web'
    ? ({
        backgroundColor: tones.base,
        backgroundImage: [
          `linear-gradient(116deg, transparent 8%, ${hexToRgba(tones.base, 0.03)} 20%, ${hexToRgba(tones.base, 0.10)} 33%, ${hexToRgba(tones.base, 0.26)} 47%, ${hexToRgba(tones.base, 0.12)} 61%, ${hexToRgba(tones.base, 0.04)} 74%, transparent 88%)`,
          ...clouds.map((cloud) => {
            const cloudColor = toneColor(cloud.tone, tones);
            const opacity = cloud.opacity * cloudStrength;
            return `radial-gradient(ellipse ${cloud.rx.toFixed(1)}% ${cloud.ry.toFixed(1)}% at ${cloud.x.toFixed(1)}% ${cloud.y.toFixed(1)}%, ${hexToRgba(cloudColor, opacity)} 0%, ${hexToRgba(cloudColor, opacity * 0.54)} 32%, transparent 75%)`;
          }),
          `linear-gradient(145deg, ${tones.base} 0%, ${tones.base} 56%, ${tones.shallow} 74%, ${tones.soft} 90%, ${tones.deep} 100%)`,
        ].join(', '),
      } as unknown as ViewStyle)
    : { backgroundColor: tones.base };

  return (
    <View pointerEvents="none" style={[styles.fill, webStyle, style]}>
      {Platform.OS !== 'web' ? clouds.map((cloud, index) => {
        const cloudColor = toneColor(cloud.tone, tones);
        return (
          <View
            key={index}
            style={[
              styles.nativeCloud,
              {
                width: `${Math.min(130, cloud.rx * 1.9)}%`,
                height: `${Math.min(130, cloud.ry * 1.9)}%`,
                left: `${cloud.x - cloud.rx * 0.95}%`,
                top: `${cloud.y - cloud.ry * 0.95}%`,
                backgroundColor: cloudColor,
                opacity: cloud.opacity * cloudStrength * 0.34,
              } as ViewStyle,
            ]}
          />
        );
      }) : null}
      {Platform.OS !== 'web' ? (
        <>
          <View style={[styles.nativeSpecularWide, { backgroundColor: tones.base, opacity: theme.mode === 'dark' ? 0.025 : 0.035 }]} />
          <View style={[styles.nativeSpecularMid, { backgroundColor: tones.base, opacity: theme.mode === 'dark' ? 0.045 : 0.065 }]} />
          <View style={[styles.nativeSpecularCore, { backgroundColor: tones.base, opacity: theme.mode === 'dark' ? 0.070 : 0.100 }]} />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  nativeCloud: {
    position: 'absolute',
    borderRadius: 999,
  },
  nativeSpecularWide: {
    position: 'absolute',
    width: '68%',
    height: '190%',
    left: '6%',
    top: '-45%',
    borderRadius: 999,
    transform: [{ rotate: '18deg' }],
  },
  nativeSpecularMid: {
    position: 'absolute',
    width: '50%',
    height: '190%',
    left: '15%',
    top: '-45%',
    borderRadius: 999,
    transform: [{ rotate: '18deg' }],
  },
  nativeSpecularCore: {
    position: 'absolute',
    width: '30%',
    height: '190%',
    left: '25%',
    top: '-45%',
    borderRadius: 999,
    transform: [{ rotate: '18deg' }],
  },
});
