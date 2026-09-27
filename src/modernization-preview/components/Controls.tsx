import { type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { previewRadii, previewSpacing } from '../foundation/tokens';
import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { PreviewText } from './PreviewText';
import { FormControl } from './FormControl';
import { IconButton } from './Button';

export type SegmentedOption<T extends string> = { value: T; label: string; disabled?: boolean };

export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
  compact = false,
  accessibilityLabel,
}: {
  value: T;
  options: ReadonlyArray<SegmentedOption<T>>;
  onChange: (value: T) => void;
  compact?: boolean;
  accessibilityLabel: string;
}) {
  const theme = usePreviewTheme();
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.segmentedOuter,
        compact && styles.segmentedCompactOuter,
        { backgroundColor: theme.colors.surfaceSoft, borderColor: theme.colors.border },
      ]}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected, disabled: option.disabled }}
            disabled={option.disabled}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.segment,
              compact && styles.segmentCompact,
              selected && { backgroundColor: theme.accent.base },
              pressed && { opacity: 0.74, transform: [{ scale: 1.015 }] },
              option.disabled && { opacity: 0.42 },
            ]}
          >
            <PreviewText
              variant="caption"
              numberOfLines={1}
              style={[
                styles.segmentLabel,
                compact && styles.segmentCompactLabel,
                { color: selected ? '#FFFFFF' : theme.colors.text },
              ]}
            >
              {option.label}
            </PreviewText>
          </Pressable>
        );
      })}
    </View>
  );
}

/**
 * Compact, independent pills used by Food filters. This deliberately differs
 * from the page-level contained SegmentedControl: the masterplan treats these
 * as quick filters, not secondary page tabs.
 */
export function QuickFilterRow<T extends string>({
  value,
  options,
  onChange,
  accessibilityLabel,
}: Omit<Parameters<typeof SegmentedControl<T>>[0], 'compact'>) {
  const theme = usePreviewTheme();
  return (
    <ScrollView
      horizontal
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.quickFilterContent}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected, disabled: option.disabled }}
            disabled={option.disabled}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.quickFilter,
              {
                backgroundColor: selected ? theme.accent.base : theme.colors.surfaceSoft,
                borderColor: selected ? theme.accent.base : 'transparent',
              },
              pressed && { opacity: 0.74, transform: [{ scale: 1.025 }] },
              option.disabled && { opacity: 0.42 },
            ]}
          >
            <PreviewText
              variant="caption"
              numberOfLines={1}
              style={[styles.quickFilterLabel, { color: selected ? '#FFFFFF' : theme.colors.textMuted }]}
            >
              {option.label}
            </PreviewText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function RangeSelector<T extends string>({
  onCalendar,
  customSelected = false,
  ...props
}: Omit<Parameters<typeof SegmentedControl<T>>[0], 'compact'> & {
  onCalendar?: () => void;
  customSelected?: boolean;
}) {
  const theme = usePreviewTheme();
  const Calendar = previewIcons.calendar;
  if (!onCalendar) return <SegmentedControl {...props} compact />;
  return (
    <View style={styles.rangeSelectorRow}>
      <View style={styles.rangeSelectorSegments}><SegmentedControl {...props} compact /></View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Choose custom date range"
        accessibilityState={{ selected: customSelected }}
        onPress={onCalendar}
        style={({ pressed }) => [
          styles.rangeCalendar,
          {
            borderColor: customSelected ? theme.accent.foreground : theme.colors.border,
            backgroundColor: customSelected ? theme.accent.surface : theme.colors.surface,
          },
          pressed && { opacity: 0.72, transform: [{ scale: 1.04 }] },
        ]}
      >
        <Calendar size={17} color={customSelected ? theme.accent.foreground : theme.colors.neutralIcon} />
      </Pressable>
    </View>
  );
}

export function DateNavigator({ label, canGoNext = true, onPrevious, onNext, onCalendar }: {
  label: string;
  canGoNext?: boolean;
  onPrevious?: () => void;
  onNext?: () => void;
  onCalendar?: () => void;
}) {
  const theme = usePreviewTheme();
  const Back = previewIcons.back;
  const Forward = previewIcons.forward;
  const Calendar = previewIcons.calendar;
  return (
    <View style={styles.dateNavigatorRow}>
      <View style={[styles.dateNavigatorMain, { backgroundColor: theme.colors.surfaceSoft, borderColor: theme.colors.border }]}>
        <IconButton label="Previous date" onPress={onPrevious} icon={<Back size={18} color={theme.colors.neutralIcon} />} />
        <View style={[styles.dateCenterPill, { backgroundColor: theme.colors.surfaceRaised }]}>
          <PreviewText variant="label" style={styles.dateLabel}>{label}</PreviewText>
        </View>
        <IconButton label="Next date" disabled={!canGoNext} onPress={onNext} icon={<Forward size={18} color={canGoNext ? theme.colors.neutralIcon : theme.colors.textSoft} />} />
      </View>
      {onCalendar ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Choose date"
          onPress={onCalendar}
          style={({ pressed }) => [
            styles.dateCalendar,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
            pressed && { opacity: 0.72, transform: [{ scale: 1.025 }] },
          ]}
        >
          <Calendar size={18} color={theme.colors.neutralIcon} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function SearchField({ value, onChangeText, placeholder = 'Search', onEscape, onKeyPress, onSubmit, autoFocus = false }: {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  onEscape?: () => void;
  onKeyPress?: (key: string) => void;
  onSubmit?: () => void;
  autoFocus?: boolean;
}) {
  const theme = usePreviewTheme();
  const Search = previewIcons.topSearch;
  const Close = previewIcons.close;
  return (
    <View style={styles.searchWrap}>
      <View pointerEvents="none" style={styles.searchIcon}><Search size={17} color={theme.colors.neutralIcon} /></View>
      <FormControl
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        accessibilityLabel={placeholder}
        autoFocus={autoFocus}
        returnKeyType="go"
        onKeyPress={(event) => {
          const key = event.nativeEvent.key;
          if (key === 'Escape') onEscape?.();
          onKeyPress?.(key);
        }}
        onSubmitEditing={onSubmit}
        style={styles.searchInput}
      />
      {value ? (
        <View style={styles.clearIcon}>
          <IconButton label="Clear search" onPress={() => onChangeText('')} icon={<Close size={16} color={theme.colors.neutralIcon} />} />
        </View>
      ) : null}
    </View>
  );
}

export function CountPill({ children, tone = 'accent' }: { children: ReactNode; tone?: 'accent' | 'neutral' }) {
  const theme = usePreviewTheme();
  return (
    <View style={[styles.pill, { backgroundColor: tone === 'accent' ? theme.accent.surface : theme.colors.surfaceSecondary }]}>
      <PreviewText variant="caption" style={[styles.pillText, { color: tone === 'accent' ? theme.accent.foreground : theme.colors.textMuted }]}>{children}</PreviewText>
    </View>
  );
}

export function Divider() {
  const theme = usePreviewTheme();
  return <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />;
}

export function HorizontalActionDock({ children }: { children: ReactNode }) {
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.actionDock}>{children}</ScrollView>;
}

export function SwitchControl({ value, onValueChange, label }: { value: boolean; onValueChange: (next: boolean) => void; label: string }) {
  const theme = usePreviewTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={() => onValueChange(!value)}
      style={({ pressed }) => [
        styles.switch,
        { backgroundColor: value ? theme.accent.base : theme.colors.border },
        pressed && { transform: [{ scale: 1.05 }] },
      ]}
    >
      <View style={[styles.switchThumb, { transform: [{ translateX: value ? 17 : 0 }] }]} />
    </Pressable>
  );
}

export function SelectionChips<T extends string>({ values, selected, onChange }: { values: ReadonlyArray<{ value: T; label: string }>; selected: T; onChange: (value: T) => void }) {
  const theme = usePreviewTheme();
  return (
    <View style={styles.chipRow}>
      {values.map((item) => {
        const active = selected === item.value;
        return (
          <Pressable
            key={item.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            onPress={() => onChange(item.value)}
            style={({ pressed }) => [
              styles.chip,
              {
                borderColor: active ? theme.accent.foreground : theme.colors.border,
                backgroundColor: active ? theme.accent.surface : theme.colors.surface,
              },
              pressed && { opacity: 0.72, transform: [{ scale: 1.02 }] },
            ]}
          >
            <PreviewText variant="caption" style={{ color: active ? theme.accent.foreground : theme.colors.text }}>{item.label}</PreviewText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  segmentedOuter: {
    height: 46,
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: previewRadii.pill,
    padding: 4,
    gap: 4,
  },
  segmentedCompactOuter: { height: 38, padding: 3, gap: 3 },
  segment: {
    minHeight: 36,
    flex: 1,
    borderRadius: previewRadii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: previewSpacing.sm,
  },
  segmentCompact: { minHeight: 30, paddingHorizontal: 8 },
  segmentLabel: { fontSize: 13, lineHeight: 16, fontWeight: '700' },
  segmentCompactLabel: { fontSize: 11, lineHeight: 14, fontWeight: '600' },
  quickFilterContent: { alignItems: 'center', gap: 8, paddingRight: 2, paddingVertical: 2 },
  quickFilter: { minHeight: 34, borderRadius: previewRadii.pill, borderWidth: 1, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  quickFilterLabel: { fontSize: 11, lineHeight: 14, fontWeight: '600' },
  rangeSelectorRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rangeSelectorSegments: { flex: 1 },
  rangeCalendar: { width: 40, height: 40, borderRadius: 13, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  dateNavigatorRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dateNavigatorMain: { flex: 1, minHeight: 44, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 14, paddingHorizontal: 1 },
  dateCenterPill: { flex: 1, minHeight: 34, borderRadius: previewRadii.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 9 },
  dateCalendar: { width: 44, height: 44, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  dateLabel: { textAlign: 'center', fontSize: 12.5, lineHeight: 16 },
  searchWrap: { position: 'relative' },
  searchIcon: { position: 'absolute', left: 14, top: 15, zIndex: 2 },
  clearIcon: { position: 'absolute', right: 1, top: 1, zIndex: 2 },
  searchInput: { minHeight: 46, paddingLeft: 40, paddingRight: 43, borderRadius: 15 },
  pill: { minHeight: 24, minWidth: 24, borderRadius: previewRadii.pill, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center' },
  pillText: { fontSize: 11, lineHeight: 14, fontWeight: '700' },
  divider: { height: StyleSheet.hairlineWidth, alignSelf: 'stretch' },
  actionDock: { gap: previewSpacing.sm, alignItems: 'center', paddingVertical: previewSpacing.xxs },
  switch: { width: 44, height: 26, borderRadius: previewRadii.pill, padding: 3, justifyContent: 'center' },
  switchThumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#FFFFFF' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 38, paddingHorizontal: 14, borderRadius: previewRadii.pill, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
