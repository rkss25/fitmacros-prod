import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Text } from '@/components/primitives';
import { macroColorTokens, spacingTokens } from '@/design/tokens';
import { useFitmacrosTheme } from '@/design/ThemeProvider';

export function NativeScreenHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.header}>
      <View style={styles.headerCopy}>
        <Text accessibilityRole="header" variant="screenTitle">{title}</Text>
        {subtitle ? <Text tone="secondary">{subtitle}</Text> : null}
      </View>
      {action ? <View>{action}</View> : null}
    </View>
  );
}

export function NativeMetricGrid({
  items,
}: {
  items: readonly { label: string; value: string | number; tone?: 'primary' | 'accent' | 'success' | 'danger' }[];
}) {
  return (
    <View style={styles.metricGrid}>
      {items.map((item) => (
        <Card key={item.label} variant="subtle" style={styles.metricCard}>
          <Text variant="caption" tone="muted">{item.label}</Text>
          <Text variant="cardTitle" tone={item.tone || 'primary'}>{String(item.value)}</Text>
        </Card>
      ))}
    </View>
  );
}

export function NativeMacroGrid({
  totals,
  target,
}: {
  totals?: Record<string, unknown> | null;
  target?: Record<string, unknown> | null;
}) {
  const safeTotals = totals || {};
  const safeTarget = target || {};
  const rows = [
    { key: 'kcal', label: 'Calories', unit: 'kcal', color: macroColorTokens.kcal },
    { key: 'proteinG', label: 'Protein', unit: 'g', color: macroColorTokens.protein },
    { key: 'carbsG', label: 'Carbs', unit: 'g', color: macroColorTokens.carbs },
    { key: 'fatG', label: 'Fat', unit: 'g', color: macroColorTokens.fat },
  ] as const;

  return (
    <View style={styles.metricGrid}>
      {rows.map((row) => {
        const current = Math.round(Number(safeTotals[row.key] || 0));
        const goal = Math.round(Number(safeTarget[row.key] || 0));
        return (
          <Card key={row.key} variant="subtle" style={styles.metricCard}>
            <View style={styles.inlineRow}>
              <View style={[styles.dot, { backgroundColor: row.color }]} />
              <Text variant="caption" tone="muted">{row.label}</Text>
            </View>
            <Text variant="cardTitle">{current}{row.unit === 'g' ? 'g' : ''}</Text>
            <Text variant="caption" tone="secondary">of {goal}{row.unit === 'g' ? 'g' : ' kcal'}</Text>
          </Card>
        );
      })}
    </View>
  );
}

export function NativeFoodEntryRow({
  entry,
  onDelete,
  deleting = false,
}: {
  entry: Record<string, unknown>;
  onDelete?: () => void;
  deleting?: boolean;
}) {
  const theme = useFitmacrosTheme();
  const name = String(entry.templateName || entry.name || 'Meal');
  const source = String(entry.source || 'manual').replaceAll('_', ' ');
  return (
    <Card style={styles.foodRow}>
      <View style={styles.foodCopy}>
        <Text variant="cardTitle">{name}</Text>
        <Text variant="caption" tone="secondary">
          {Math.round(Number(entry.kcal || 0))} kcal · {Math.round(Number(entry.proteinG || 0))}g protein · {source}
        </Text>
      </View>
      {onDelete ? (
        <Button
          accessibilityLabel={`Delete ${name}`}
          disabled={deleting}
          onPress={onDelete}
          size="small"
          variant="secondary"
          style={{ borderColor: theme.colors.border }}
        >
          {deleting ? 'Deleting…' : 'Delete'}
        </Button>
      ) : null}
    </Card>
  );
}

export function NativeEmptyState({ title, message, action }: { title: string; message: string; action?: ReactNode }) {
  return (
    <Card variant="subtle" style={styles.emptyCard}>
      <Text variant="sectionTitle">{title}</Text>
      <Text tone="secondary">{message}</Text>
      {action ? <View>{action}</View> : null}
    </Card>
  );
}

export function NativeErrorCard({ message, onRetry }: { message: string; onRetry?: () => void }) {
  if (!message) return null;
  return (
    <Card variant="subtle" style={styles.emptyCard}>
      <Text tone="danger">{message}</Text>
      {onRetry ? <Button onPress={onRetry} variant="secondary">Try again</Button> : null}
    </Card>
  );
}

export const nativeScreenStyles = StyleSheet.create({
  content: {
    gap: spacingTokens.lg,
    padding: spacingTokens.page,
    paddingBottom: spacingTokens.xxl * 2,
  },
  section: {
    gap: spacingTokens.md,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacingTokens.sm,
  },
});

const styles = StyleSheet.create({
  header: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacingTokens.md,
    justifyContent: 'space-between',
  },
  headerCopy: {
    flex: 1,
    gap: spacingTokens.xs,
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacingTokens.sm,
  },
  metricCard: {
    flexBasis: '47%',
    flexGrow: 1,
    gap: spacingTokens.xs,
    minWidth: 138,
  },
  inlineRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacingTokens.xs,
  },
  dot: {
    borderRadius: 999,
    height: 7,
    width: 7,
  },
  foodRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacingTokens.md,
    justifyContent: 'space-between',
  },
  foodCopy: {
    flex: 1,
    gap: spacingTokens.xs,
  },
  emptyCard: {
    gap: spacingTokens.md,
  },
});
