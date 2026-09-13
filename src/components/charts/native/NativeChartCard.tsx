import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card, Text } from '@/components/primitives';
import { spacingTokens } from '@/design/tokens';
import { useFitmacrosTheme } from '@/design/ThemeProvider';
import type { ChartTone } from '@/lib/charts/chartPresentationModel';
import { resolveNativeChartTone } from './nativeChartPalette';

export type NativeChartFooterItem = {
  key?: string;
  label?: string;
  value?: string | number;
  unit?: string;
  colorKey?: string;
};

export function NativeChartCard({
  title,
  meta,
  value,
  subtitle,
  footerItems = [],
  children,
}: {
  title: string;
  meta?: string;
  value?: string | number;
  subtitle?: string;
  footerItems?: NativeChartFooterItem[];
  children: ReactNode;
}) {
  const theme = useFitmacrosTheme();

  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <Text variant="sectionTitle">{title}</Text>
        {meta ? <Text variant="caption" tone="muted">{meta}</Text> : null}
      </View>
      {value !== undefined && value !== null && String(value) ? (
        <Text variant="cardTitle">{String(value)}</Text>
      ) : null}
      {subtitle ? <Text variant="caption" tone="secondary">{subtitle}</Text> : null}
      {children}
      {footerItems.length ? (
        <View style={styles.footerGrid}>
          {footerItems.map((item, index) => {
            const tone = getFooterTone(item.colorKey);
            const dotColor = tone ? resolveNativeChartTone(tone, theme) : null;
            return (
              <View key={String(item.key || item.label || index)} style={styles.footerItem}>
                <View style={styles.footerLabelRow}>
                  {dotColor ? <View style={[styles.dot, { backgroundColor: dotColor }]} /> : null}
                  <Text variant="caption" tone="muted">{String(item.label || '')}</Text>
                </View>
                <Text variant="label">
                  {String(item.value ?? '—')}{item.unit ? ` ${String(item.unit)}` : ''}
                </Text>
              </View>
            );
          })}
        </View>
      ) : null}
    </Card>
  );
}

function getFooterTone(colorKey?: string): ChartTone | null {
  switch (String(colorKey || '')) {
    case 'protein': return 'protein';
    case 'carbs': return 'carbs';
    case 'fat': return 'fat';
    case 'calories':
    case 'intake':
    case 'projected': return 'calories';
    case 'consistency': return 'consistency';
    case 'adherence': return 'adherence';
    case 'burn':
    case 'balance': return 'accent';
    default: return null;
  }
}

const styles = StyleSheet.create({
  card: { gap: spacingTokens.sm },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacingTokens.md,
    justifyContent: 'space-between',
  },
  footerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacingTokens.sm,
  },
  footerItem: {
    flexBasis: '30%',
    flexGrow: 1,
    gap: spacingTokens.xs,
    minWidth: 92,
  },
  footerLabelRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacingTokens.xs,
  },
  dot: {
    borderRadius: 999,
    height: 7,
    width: 7,
  },
});
