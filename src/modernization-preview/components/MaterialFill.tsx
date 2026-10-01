import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';

import { hexToRgba, previewMaterialTones } from '../foundation/material';

export function MaterialFill({
  color,
  style,
}: {
  color: string;
  style?: ViewStyle | ViewStyle[];
}) {
  const tones = previewMaterialTones(color);
  const webStyle = Platform.OS === 'web'
    ? ({
        backgroundColor: tones.base,
        backgroundImage: [
          `radial-gradient(ellipse at 15% 12%, ${hexToRgba(tones.highlight, 0.82)} 0%, ${hexToRgba(tones.highlight, 0.42)} 24%, transparent 55%)`,
          `radial-gradient(ellipse at 72% 18%, ${hexToRgba(tones.soft, 0.42)} 0%, transparent 48%)`,
          `radial-gradient(ellipse at 82% 82%, ${hexToRgba(tones.deep, 0.36)} 0%, transparent 58%)`,
          `radial-gradient(ellipse at 26% 88%, ${hexToRgba(tones.highlight, 0.24)} 0%, transparent 52%)`,
          `linear-gradient(145deg, ${tones.soft} 0%, ${tones.base} 55%, ${tones.deep} 100%)`,
        ].join(', '),
      } as unknown as ViewStyle)
    : { backgroundColor: tones.base };

  return (
    <View pointerEvents="none" style={[styles.fill, webStyle, style]}>
      {Platform.OS !== 'web' ? (
        <>
          <View style={[styles.nativeCloud, styles.nativeCloudLight, { backgroundColor: tones.highlight }]} />
          <View style={[styles.nativeCloud, styles.nativeCloudSoft, { backgroundColor: tones.soft }]} />
          <View style={[styles.nativeCloud, styles.nativeCloudDeep, { backgroundColor: tones.deep }]} />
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
  nativeCloudLight: {
    width: '78%',
    height: '88%',
    left: '-14%',
    top: '-28%',
    opacity: 0.16,
  },
  nativeCloudSoft: {
    width: '64%',
    height: '72%',
    right: '-18%',
    top: '-10%',
    opacity: 0.09,
  },
  nativeCloudDeep: {
    width: '84%',
    height: '92%',
    right: '-24%',
    bottom: '-36%',
    opacity: 0.10,
  },
});
