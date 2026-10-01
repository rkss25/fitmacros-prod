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
  const cloudStrength = theme.mode === 'dark' ? 0.72 : 1;

  const webStyle = Platform.OS === 'web'
    ? ({
        backgroundColor: tones.base,
        backgroundImage: [
          ...clouds.map((cloud) => {
            const cloudColor = toneColor(cloud.tone, tones);
            const opacity = cloud.opacity * cloudStrength;
            return `radial-gradient(ellipse ${cloud.rx.toFixed(1)}% ${cloud.ry.toFixed(1)}% at ${cloud.x.toFixed(1)}% ${cloud.y.toFixed(1)}%, ${hexToRgba(cloudColor, opacity)} 0%, ${hexToRgba(cloudColor, opacity * 0.58)} 30%, transparent 74%)`;
          }),
          `linear-gradient(145deg, ${tones.base} 0%, ${tones.base} 42%, ${tones.shallow} 64%, ${tones.soft} 82%, ${tones.deep} 100%)`,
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
                opacity: cloud.opacity * cloudStrength * 0.46,
              } as ViewStyle,
            ]}
          />
        );
      }) : null}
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
});
