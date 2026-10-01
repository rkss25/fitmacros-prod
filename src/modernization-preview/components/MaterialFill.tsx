import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';

import { hexToRgba, previewMaterialTones } from '../foundation/material';

const NATIVE_GRAIN_POINTS = [
  ['9%', '18%'], ['21%', '58%'], ['31%', '27%'], ['43%', '77%'],
  ['52%', '42%'], ['63%', '17%'], ['72%', '68%'], ['84%', '34%'],
  ['93%', '79%'], ['15%', '88%'], ['57%', '91%'], ['77%', '7%'],
] as const;

export function MaterialFill({
  color,
  grain = true,
  style,
}: {
  color: string;
  grain?: boolean;
  style?: ViewStyle | ViewStyle[];
}) {
  const tones = previewMaterialTones(color);
  const webStyle = Platform.OS === 'web'
    ? ({
        backgroundColor: tones.base,
        backgroundImage: [
          grain ? `radial-gradient(circle, rgba(255,255,255,0.10) 0.55px, transparent 0.78px)` : 'none',
          grain ? `radial-gradient(circle, rgba(0,0,0,0.045) 0.45px, transparent 0.72px)` : 'none',
          `radial-gradient(circle at 18% 6%, ${hexToRgba(tones.highlight, 0.68)} 0%, transparent 38%)`,
          `linear-gradient(145deg, ${tones.highlight} 0%, ${tones.base} 54%, ${tones.deep} 100%)`,
        ].join(', '),
        backgroundSize: grain ? '3px 3px, 4px 4px, 100% 100%, 100% 100%' : '100% 100%, 100% 100%, 100% 100%, 100% 100%',
        backgroundPosition: '0 0, 1px 1px, 0 0, 0 0',
      } as unknown as ViewStyle)
    : { backgroundColor: tones.base };

  return (
    <View pointerEvents="none" style={[styles.fill, webStyle, style]}>
      {Platform.OS !== 'web' ? (
        <>
          <View style={[styles.nativeHighlight, { backgroundColor: tones.highlight }]} />
          <View style={[styles.nativeShade, { backgroundColor: tones.deep }]} />
          {grain ? NATIVE_GRAIN_POINTS.map(([left, top], index) => (
            <View
              key={index}
              style={[
                styles.nativeGrain,
                {
                  left,
                  top,
                  backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#000000',
                  opacity: index % 2 === 0 ? 0.10 : 0.04,
                },
              ]}
            />
          )) : null}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    ...StyleSheet.absoluteFillObject,
  },
  nativeHighlight: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: '38%',
    opacity: 0.10,
  },
  nativeShade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '34%',
    opacity: 0.06,
  },
  nativeGrain: {
    position: 'absolute',
    width: 1,
    height: 1,
    borderRadius: 0.5,
  },
});
