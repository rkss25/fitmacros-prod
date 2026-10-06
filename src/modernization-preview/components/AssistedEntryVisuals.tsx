import { Canvas, LinearGradient, RoundedRect, vec } from '@shopify/react-native-skia';
import { StyleSheet, View } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { previewRadii } from '../foundation/tokens';
import { PreviewText } from './PreviewText';

export function BarcodeResultVisual({
  barcode,
  size = 88,
}: {
  barcode: string;
  size?: number;
}) {
  const Barcode = previewIcons.barcode;
  const value = barcode.trim() || '—';
  const radius = Math.max(previewRadii.md, Math.round(size * 0.16));
  const iconSize = Math.max(18, Math.round(size * 0.34));
  const textSize = Math.max(7, Math.round(size * 0.105));
  const lineHeight = Math.max(9, Math.round(textSize * 1.25));

  return (
    <View
      accessibilityLabel={`Barcode ${value}`}
      style={[styles.root, { width: size, height: size, borderRadius: radius }]}
    >
      <Canvas style={StyleSheet.absoluteFill}>
        <RoundedRect x={0} y={0} width={size} height={size} r={radius}>
          <LinearGradient
            start={vec(0, 0)}
            end={vec(size, size)}
            colors={['#111614', '#24302B', '#50645A']}
          />
        </RoundedRect>
      </Canvas>

      <View style={styles.content}>
        <Barcode size={iconSize} color="rgba(255,255,255,0.88)" strokeWidth={1.9} />
        <PreviewText
          variant="caption"
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[
            styles.number,
            {
              fontSize: textSize,
              lineHeight,
              maxWidth: Math.max(28, size - 10),
            },
          ]}
        >
          {value}
        </PreviewText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#18201D',
  },
  content: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingHorizontal: 5,
  },
  number: {
    color: 'rgba(255,255,255,0.84)',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
  },
});
