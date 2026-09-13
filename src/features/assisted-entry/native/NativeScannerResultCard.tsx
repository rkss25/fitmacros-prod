import { StyleSheet, View } from 'react-native';

import { Card, Text } from '@/components/primitives';
import { spacingTokens } from '@/design/tokens';
import { buildMealFormFromScannerResult, getScannerResultDisplayName } from '../scannerResultMapping';

export function NativeScannerResultCard({ result }: { result: Record<string, unknown> | null }) {
  if (!result) return null;
  const form = buildMealFormFromScannerResult(result, 'quick_log');
  return (
    <Card variant="subtle" style={styles.card}>
      <Text variant="cardTitle">{getScannerResultDisplayName(result)}</Text>
      <View style={styles.macros}>
        <Text variant="caption" tone="secondary">{String(form.kcal || '0')} kcal</Text>
        <Text variant="caption" tone="secondary">{String(form.proteinG || '0')}g protein</Text>
        <Text variant="caption" tone="secondary">{String(form.carbsG || '0')}g carbs</Text>
        <Text variant="caption" tone="secondary">{String(form.fatG || '0')}g fat</Text>
      </View>
      {form.description ? <Text variant="caption" tone="secondary">{String(form.description)}</Text> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacingTokens.sm },
  macros: { flexDirection: 'row', flexWrap: 'wrap', gap: spacingTokens.sm },
});
