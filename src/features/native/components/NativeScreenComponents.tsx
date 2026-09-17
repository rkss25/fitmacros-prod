import type { ReactNode } from 'react';
import { Alert, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Badge, Button, Card, Pressable, Text } from '@/components/primitives';
import {
  macroColorTokens,
  mobileLayoutTokens,
  radiusTokens,
  spacingTokens,
} from '@/design/tokens';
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
        <Text accessibilityRole="header" variant="screenHeading">{title}</Text>
        {subtitle ? <Text variant="rowDetail" tone="secondary">{subtitle}</Text> : null}
      </View>
      {action ? <View>{action}</View> : null}
    </View>
  );
}

export function SectionHeader({
  title,
  detail,
  action,
}: {
  title: string;
  detail?: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionHeaderCopy}>
        <Text accessibilityRole="header" variant="sectionHeading">{title}</Text>
        {detail ? <Text variant="rowDetail" tone="secondary">{detail}</Text> : null}
      </View>
      {action ? <View>{action}</View> : null}
    </View>
  );
}

export function GroupedSection({
  title,
  detail,
  action,
  children,
  inset = true,
  style,
}: {
  title?: string;
  detail?: string;
  action?: ReactNode;
  children: ReactNode;
  inset?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const theme = useFitmacrosTheme();
  return (
    <View style={[styles.groupSection, style]}>
      {title ? <SectionHeader title={title} detail={detail} action={action} /> : null}
      <View
        style={[
          styles.groupSurface,
          inset ? styles.groupSurfaceInset : styles.groupSurfaceFull,
          { backgroundColor: theme.semantic.groupSurface },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

export function ListRow({
  title,
  subtitle,
  leading,
  trailing,
  accessory = 'chevron',
  onPress,
  selected = false,
  disabled = false,
  destructive = false,
  accessibilityLabel,
  showSeparator = true,
}: {
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  accessory?: 'chevron' | 'none';
  onPress?: () => void;
  selected?: boolean;
  disabled?: boolean;
  destructive?: boolean;
  accessibilityLabel?: string;
  showSeparator?: boolean;
}) {
  const theme = useFitmacrosTheme();
  const content = (
    <>
      {leading ? <View style={styles.rowLeading}>{leading}</View> : null}
      <View style={styles.rowCopy}>
        <Text variant="rowTitle" tone={destructive ? 'danger' : disabled ? 'soft' : 'primary'}>{title}</Text>
        {subtitle ? <Text variant="rowDetail" tone={disabled ? 'soft' : 'secondary'}>{subtitle}</Text> : null}
      </View>
      {trailing ? <View style={styles.rowTrailing}>{trailing}</View> : null}
      {accessory === 'chevron' && onPress ? <Text tone="muted" style={styles.chevron}>›</Text> : null}
    </>
  );

  const rowStyle = [
    styles.listRow,
    showSeparator ? { borderBottomColor: theme.semantic.separator, borderBottomWidth: StyleSheet.hairlineWidth } : null,
    selected ? { backgroundColor: theme.semantic.selectedSurface } : null,
    disabled ? { backgroundColor: theme.semantic.disabledSurface, opacity: 0.72 } : null,
  ];

  if (!onPress) {
    return <View style={rowStyle}>{content}</View>;
  }

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      hapticIntent="selection"
      onPress={onPress}
      visualHeight={mobileLayoutTokens.rowMinHeight}
      style={({ pressed }) => [
        rowStyle,
        pressed && !disabled ? { backgroundColor: theme.semantic.pressedSurface } : null,
      ]}
    >
      {content}
    </Pressable>
  );
}

export const SettingsRow = ListRow;

export type ContextualAction = Readonly<{
  label: string;
  onPress: () => void;
  destructive?: boolean;
  disabled?: boolean;
}>;

export function ContextualActionButton({
  label = 'More actions',
  actions,
}: {
  label?: string;
  actions: readonly ContextualAction[];
}) {
  return (
    <Button
      accessibilityLabel={label}
      size="small"
      variant="plain"
      onPress={() => {
        const enabledActions = actions.filter((action) => !action.disabled);
        Alert.alert(
          label,
          undefined,
          [
            ...enabledActions.map((action) => ({
              text: action.label,
              style: action.destructive ? 'destructive' as const : 'default' as const,
              onPress: action.onPress,
            })),
            { text: 'Cancel', style: 'cancel' as const },
          ],
          { cancelable: true },
        );
      }}
    >
      •••
    </Button>
  );
}

export function SegmentedControl<T extends string>({
  value,
  options,
  onValueChange,
  accessibilityLabel,
}: {
  value: T;
  options: readonly { label: string; value: T }[];
  onValueChange: (value: T) => void;
  accessibilityLabel?: string;
}) {
  const theme = useFitmacrosTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={[styles.segmented, { backgroundColor: theme.colors.surfaceStrong }]}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onValueChange(option.value)}
            visualHeight={mobileLayoutTokens.rowMinHeightAbsolute}
            style={({ pressed }) => [
              styles.segment,
              selected ? { backgroundColor: theme.semantic.groupSurface } : null,
              pressed ? { backgroundColor: theme.semantic.pressedSurface } : null,
            ]}
          >
            <Text variant="controlLabel" tone={selected ? 'primary' : 'muted'}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function MetricStrip({
  items,
}: {
  items: readonly { label: string; value: string | number; tone?: 'primary' | 'accent' | 'success' | 'danger' | 'premium' }[];
}) {
  return (
    <View style={styles.metricStrip}>
      {items.map((item, index) => (
        <View key={item.label} style={[styles.metricStripItem, index > 0 ? styles.metricStripItemBorder : null]}>
          <Text variant="rowDetail" tone="muted">{item.label}</Text>
          <Text variant="metricSecondary" tone={item.tone || 'primary'}>{String(item.value)}</Text>
        </View>
      ))}
    </View>
  );
}

export function NativeMetricGrid({
  items,
}: {
  items: readonly { label: string; value: string | number; tone?: 'primary' | 'accent' | 'success' | 'danger' | 'premium' }[];
}) {
  return <MetricStrip items={items} />;
}

export function MacroSummary({
  totals,
  target,
  remainingCalories,
}: {
  totals?: Record<string, unknown> | null;
  target?: Record<string, unknown> | null;
  remainingCalories?: number | null;
}) {
  const theme = useFitmacrosTheme();
  const safeTotals = totals || {};
  const safeTarget = target || {};
  const loggedCalories = Math.round(Number(safeTotals.kcal || 0));
  const targetCalories = Math.round(Number(safeTarget.kcal || 0));
  const remaining = remainingCalories ?? Math.max(0, targetCalories - loggedCalories);
  const macros = [
    { key: 'proteinG', label: 'Protein', color: macroColorTokens.protein },
    { key: 'carbsG', label: 'Carbs', color: macroColorTokens.carbs },
    { key: 'fatG', label: 'Fat', color: macroColorTokens.fat },
  ] as const;

  return (
    <Card variant="emphasis" padding={spacingTokens.lg} style={styles.macroSummary}>
      <View style={styles.calorieSummary}>
        <View>
          <Text variant="metricPrimary">{loggedCalories.toLocaleString()}</Text>
          <Text variant="rowDetail" tone="secondary">of {targetCalories.toLocaleString()} kcal</Text>
        </View>
        <View style={styles.remainingCopy}>
          <Text variant="metricSecondary" tone={remaining < 0 ? 'danger' : 'accent'}>{Math.abs(Math.round(remaining)).toLocaleString()} kcal</Text>
          <Text variant="rowDetail" tone="secondary">{remaining < 0 ? 'over target' : 'remaining'}</Text>
        </View>
      </View>
      <View style={[styles.macroDivider, { backgroundColor: theme.semantic.separator }]} />
      <View style={styles.macroRows}>
        {macros.map((macro) => {
          const current = Math.round(Number(safeTotals[macro.key] || 0));
          const goal = Math.round(Number(safeTarget[macro.key] || 0));
          const percentage = goal > 0 ? Math.min(1, Math.max(0, current / goal)) : 0;
          return (
            <View key={macro.key} style={styles.macroRow}>
              <View style={styles.macroLabelRow}>
                <View style={[styles.dot, { backgroundColor: macro.color }]} />
                <Text variant="rowDetail">{macro.label}</Text>
              </View>
              <Text variant="metricSecondary">{current} / {goal}g</Text>
              <View style={[styles.macroTrack, { backgroundColor: theme.colors.progressTrack }]}>
                <View style={[styles.macroFill, { backgroundColor: macro.color, width: `${Math.round(percentage * 100)}%` }]} />
              </View>
            </View>
          );
        })}
      </View>
    </Card>
  );
}

export function NativeMacroGrid({
  totals,
  target,
}: {
  totals?: Record<string, unknown> | null;
  target?: Record<string, unknown> | null;
}) {
  return <MacroSummary totals={totals} target={target} />;
}

export function NativeFoodEntryRow({
  entry,
  onPress,
  onDelete,
  deleting = false,
  trailing,
  showSeparator = true,
}: {
  entry: Record<string, unknown>;
  onPress?: () => void;
  onDelete?: () => void;
  deleting?: boolean;
  trailing?: ReactNode;
  showSeparator?: boolean;
}) {
  const name = String(entry.templateName || entry.name || 'Meal');
  const source = String(entry.source || '').replaceAll('_', ' ');
  const serving = Number(entry.servings || entry.defaultServings || 0);
  const detailParts = [
    `${Math.round(Number(entry.kcal || 0))} kcal`,
    `${Math.round(Number(entry.proteinG || 0))}g protein`,
    serving > 0 ? `${serving} serving${serving === 1 ? '' : 's'}` : '',
    source && source !== 'manual' ? source : '',
  ].filter(Boolean);
  const rowTrailing = trailing || (onDelete ? (
    <ContextualActionButton
      label={`Actions for ${name}`}
      actions={[{ label: deleting ? 'Deleting…' : 'Delete', destructive: true, disabled: deleting, onPress: onDelete }]}
    />
  ) : null);

  return (
    <ListRow
      title={name}
      subtitle={detailParts.join(' · ')}
      onPress={onPress}
      accessory={onPress ? 'chevron' : 'none'}
      trailing={rowTrailing}
      showSeparator={showSeparator}
    />
  );
}

export function NativeEmptyState({ title, message, action }: { title: string; message: string; action?: ReactNode }) {
  return (
    <View style={styles.inlineState}>
      <Text variant="sectionHeading">{title}</Text>
      <Text variant="rowDetail" tone="secondary">{message}</Text>
      {action ? <View style={styles.inlineStateAction}>{action}</View> : null}
    </View>
  );
}

export function NativeErrorCard({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const theme = useFitmacrosTheme();
  if (!message) return null;
  return (
    <View accessibilityRole="alert" style={[styles.inlineState, { backgroundColor: theme.semantic.dangerSurface }] }>
      <Text variant="rowDetail" tone="danger">{message}</Text>
      {onRetry ? <Button onPress={onRetry} size="small" variant="secondary">Try again</Button> : null}
    </View>
  );
}

export function StatusBadge({ label, active = false }: { label: string; active?: boolean }) {
  return <Badge label={label} variant={active ? 'success' : 'neutral'} />;
}

export const nativeScreenStyles = StyleSheet.create({
  content: {
    gap: mobileLayoutTokens.sectionTransition,
    paddingHorizontal: mobileLayoutTokens.pageGutter,
    paddingTop: spacingTokens.lg,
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
  sectionHeader: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: spacingTokens.md,
    justifyContent: 'space-between',
    paddingHorizontal: spacingTokens.xs,
  },
  sectionHeaderCopy: { flex: 1, gap: 2 },
  groupSection: { gap: spacingTokens.sm },
  groupSurface: { overflow: 'hidden' },
  groupSurfaceInset: { borderRadius: radiusTokens.xl },
  groupSurfaceFull: { borderRadius: 0 },
  listRow: {
    alignItems: 'center',
    alignSelf: 'stretch',
    flexDirection: 'row',
    gap: spacingTokens.md,
    justifyContent: 'flex-start',
    minHeight: mobileLayoutTokens.rowMinHeight,
    paddingHorizontal: mobileLayoutTokens.rowPaddingX,
    paddingVertical: mobileLayoutTokens.rowPaddingY,
    width: '100%',
  },
  rowLeading: { alignItems: 'center', justifyContent: 'center' },
  rowCopy: { flex: 1, gap: 2, minWidth: 0 },
  rowTrailing: { alignItems: 'center', flexDirection: 'row', gap: spacingTokens.xs },
  chevron: { fontSize: 24, lineHeight: 24 },
  segmented: {
    borderRadius: radiusTokens.lg,
    flexDirection: 'row',
    padding: 3,
    width: '100%',
  },
  segment: {
    borderRadius: radiusTokens.md,
    flex: 1,
    minWidth: 0,
    paddingHorizontal: spacingTokens.sm,
  },
  metricStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 0,
  },
  metricStripItem: {
    flexGrow: 1,
    minWidth: 96,
    paddingHorizontal: spacingTokens.md,
    paddingVertical: spacingTokens.sm,
  },
  metricStripItemBorder: {
    borderLeftWidth: StyleSheet.hairlineWidth,
  },
  macroSummary: { gap: spacingTokens.md },
  calorieSummary: { alignItems: 'flex-end', flexDirection: 'row', justifyContent: 'space-between', gap: spacingTokens.lg },
  remainingCopy: { alignItems: 'flex-end', gap: 2 },
  macroDivider: { height: StyleSheet.hairlineWidth, width: '100%' },
  macroRows: { gap: spacingTokens.md },
  macroRow: { gap: spacingTokens.xs },
  macroLabelRow: { alignItems: 'center', flexDirection: 'row', gap: spacingTokens.xs },
  dot: { borderRadius: 999, height: 7, width: 7 },
  macroTrack: { borderRadius: 999, height: 4, overflow: 'hidden' },
  macroFill: { borderRadius: 999, height: '100%' },
  inlineState: {
    borderRadius: radiusTokens.lg,
    gap: spacingTokens.sm,
    paddingHorizontal: spacingTokens.lg,
    paddingVertical: spacingTokens.md,
  },
  inlineStateAction: { alignSelf: 'flex-start', marginTop: spacingTokens.xs },
});
