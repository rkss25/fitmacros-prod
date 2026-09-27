import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { previewIcons, type PreviewIconComponent } from '../foundation/icons';
import { previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import type { MealCategory, PreviewAutoLogOccurrence, PreviewFoodMode, PreviewFoodTemplate } from '../state/types';
import { Button, IconButton } from './Button';
import { SectionCard } from './Cards';
import { QuickFilterRow, SearchField, SegmentedControl, SelectionChips } from './Controls';
import { FormControl } from './FormControl';
import { ComposerLayout } from './Overlays';
import { PreviewText } from './PreviewText';
import { FoodThumbnail, RecordRowShell } from './Records';

export type FoodWorkspaceFilterOption<T extends string> = { value: T; label: string };

export function FoodWorkspace<PrimaryFilter extends string, SecondaryFilter extends string>({
  mode,
  onModeChange,
  search,
  onSearchChange,
  primaryFilter,
  primaryOptions,
  onPrimaryFilterChange,
  secondaryFilter,
  secondaryOptions,
  onSecondaryFilterChange,
  children,
  quickActions,
}: {
  mode: PreviewFoodMode;
  onModeChange: (mode: PreviewFoodMode) => void;
  search: string;
  onSearchChange: (value: string) => void;
  primaryFilter?: PrimaryFilter;
  primaryOptions?: ReadonlyArray<FoodWorkspaceFilterOption<PrimaryFilter>>;
  onPrimaryFilterChange?: (value: PrimaryFilter) => void;
  secondaryFilter?: SecondaryFilter;
  secondaryOptions?: ReadonlyArray<FoodWorkspaceFilterOption<SecondaryFilter>>;
  onSecondaryFilterChange?: (value: SecondaryFilter) => void;
  children: ReactNode;
  quickActions?: ReactNode;
}) {
  return (
    <>
      <SegmentedControl<PreviewFoodMode>
        accessibilityLabel="Food mode"
        value={mode}
        onChange={onModeChange}
        options={[
          { value: 'quick-log', label: 'Quick Log' },
          { value: 'auto-log', label: 'Auto-Log' },
          { value: 'manage', label: 'Manage' },
        ]}
      />
      <SearchField value={search} onChangeText={onSearchChange} placeholder="Search for a food, brand or barcode…" />
      {primaryFilter && primaryOptions && onPrimaryFilterChange ? (
        <QuickFilterRow<PrimaryFilter>
          accessibilityLabel="Primary food filter"
          value={primaryFilter}
          onChange={onPrimaryFilterChange}
          options={primaryOptions}
        />
      ) : null}
      {secondaryFilter && secondaryOptions && onSecondaryFilterChange ? (
        <QuickFilterRow<SecondaryFilter>
          accessibilityLabel="Secondary food filter"
          value={secondaryFilter}
          onChange={onSecondaryFilterChange}
          options={secondaryOptions}
        />
      ) : null}
      {children}
      {quickActions}
    </>
  );
}

type QuickLogAction = {
  key: string;
  label: string;
  icon: PreviewIconComponent;
  onPress: () => void;
};

export function QuickLogActionDock({ actions }: { actions: ReadonlyArray<QuickLogAction> }) {
  const theme = usePreviewTheme();
  return (
    <View accessibilityRole="toolbar" accessibilityLabel="Quick Log capture methods" style={[styles.actionDock, { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border }, theme.shadows.raised]}>
      {actions.map(({ key, label, icon: Icon, onPress }) => (
        <Pressable
          key={key}
          accessibilityRole="button"
          accessibilityLabel={`${label} log`}
          onPress={onPress}
          style={({ pressed }) => [styles.action, pressed && { transform: [{ scale: 1.04 }] }]}
        >
          <Icon size={21} color={theme.accent.foreground} />
          <PreviewText variant="caption" style={{ color: theme.accent.foreground, fontSize: 9.5, lineHeight: 12 }}>{label}</PreviewText>
        </Pressable>
      ))}
    </View>
  );
}


export const MEAL_CATEGORY_OPTIONS: ReadonlyArray<{ value: MealCategory; label: string }> = [
  { value: 'Breakfast', label: 'Breakfast' },
  { value: 'Lunch', label: 'Lunch' },
  { value: 'Dinner', label: 'Dinner' },
  { value: 'Snack', label: 'Snack' },
];

export function MealCategoryPicker({
  onSelect,
  selected,
  compact = false,
}: {
  onSelect: (category: MealCategory) => void;
  selected?: MealCategory;
  compact?: boolean;
}) {
  const theme = usePreviewTheme();
  return (
    <View accessibilityRole="menu" accessibilityLabel="Meal category" style={[styles.mealPicker, compact && styles.mealPickerCompact]}>
      {MEAL_CATEGORY_OPTIONS.map((item) => {
        const active = selected === item.value;
        return (
          <Pressable
            key={item.value}
            accessibilityRole="menuitem"
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(item.value)}
            style={({ pressed }) => [styles.mealPickerRow, active && { backgroundColor: theme.accent.surface }, pressed && { opacity: 0.68 }]}
          >
            <View style={[styles.mealPickerDot, { backgroundColor: theme.accent.base }]} />
            <PreviewText variant="caption" style={{ color: active ? theme.accent.foreground : theme.colors.text }}>{item.label}</PreviewText>
            {active ? <previewIcons.check size={14} color={theme.accent.foreground} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}
const CATEGORY_OPTIONS = MEAL_CATEGORY_OPTIONS;

export function AutoLogComposer({
  template,
  nextOccurrenceId,
  onSave,
  onClose,
}: {
  template: PreviewFoodTemplate;
  nextOccurrenceId: string;
  onSave: (config: { occurrences: PreviewAutoLogOccurrence[]; startDate: string; endDate: string; days: string[] }) => void;
  onClose: () => void;
}) {
  const theme = usePreviewTheme();
  const [startDate, setStartDate] = useState(template.autoLogStartDate || '2026-09-27');
  const [endDate, setEndDate] = useState(template.autoLogEndDate || '');
  const [days, setDays] = useState<string[]>(() => template.autoLogDays?.length ? [...template.autoLogDays] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const [occurrences, setOccurrences] = useState<PreviewAutoLogOccurrence[]>(() => template.autoLogOccurrences.length
    ? template.autoLogOccurrences.map((item) => ({ ...item }))
    : [{ id: nextOccurrenceId, category: 'Breakfast', time: '08:00', servings: 1 }]);
  const Delete = previewIcons.delete;
  const Add = previewIcons.add;

  const updateOccurrence = (id: string, patch: Partial<PreviewAutoLogOccurrence>) => {
    setOccurrences((current) => current.map((item) => item.id === id ? { ...item, ...patch } : item));
  };
  const addOccurrence = () => setOccurrences((current) => [
    ...current,
    { id: `${nextOccurrenceId}-${current.length + 1}`, category: 'Dinner', time: '19:00', servings: 1 },
  ]);
  const toggleDay = (day: string) => setDays((current) => current.includes(day) ? current.filter((item) => item !== day) : [...current, day]);
  const canSave = occurrences.length > 0 && days.length > 0 && Boolean(startDate.trim());

  return (
    <ComposerLayout
      title="Configure Auto-Log"
      onClose={onClose}
      footer={<Button fullWidth disabled={!canSave} onPress={() => onSave({ occurrences, startDate: startDate.trim(), endDate: endDate.trim(), days })}>Save Auto-Log</Button>}
    >
      <View style={[styles.composerFoodSummary, { backgroundColor: theme.colors.surfaceSoft, borderColor: theme.colors.border }]}>
        <FoodThumbnail label={template.name} size={48} />
        <View style={{ flex: 1 }}>
          <PreviewText variant="label">{template.name}</PreviewText>
          <PreviewText variant="caption" tone="muted">{template.serving} · {template.calories} kcal · {template.proteinG}g P · {template.carbsG}g C · {template.fatG}g F</PreviewText>
        </View>
      </View>

      <View style={styles.composerSection}>
        <PreviewText variant="label">Date range</PreviewText>
        <View style={styles.twoColumn}>
          <View style={styles.flexField}><FormControl label="Start" value={startDate} onChangeText={setStartDate} placeholder="YYYY-MM-DD" /></View>
          <View style={styles.flexField}><FormControl label="End" value={endDate} onChangeText={setEndDate} placeholder="No end date" /></View>
        </View>
      </View>

      <View style={styles.composerSection}>
        <PreviewText variant="label">Days of week</PreviewText>
        <View style={styles.dayRow}>
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
            const selected = days.includes(day);
            return (
              <Pressable
                key={day}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selected }}
                onPress={() => toggleDay(day)}
                style={({ pressed }) => [
                  styles.dayChip,
                  { backgroundColor: selected ? theme.accent.base : theme.colors.surfaceSoft, borderColor: selected ? theme.accent.base : theme.colors.border },
                  pressed && { opacity: 0.72 },
                ]}
              >
                <PreviewText variant="caption" style={{ color: selected ? '#FFFFFF' : theme.colors.text }}>{day}</PreviewText>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.composerSection}>
        <PreviewText variant="label">Scheduled times</PreviewText>
        {occurrences.map((item, index) => (
          <View key={item.id} style={[styles.occurrence, { borderColor: theme.colors.border, backgroundColor: theme.colors.surfaceSoft }]}>
            <View style={styles.occurrenceTop}>
              <PreviewText variant="caption" tone="muted">Time {index + 1}</PreviewText>
              <IconButton label={`Remove scheduled time ${index + 1}`} onPress={() => setOccurrences((current) => current.filter((occurrence) => occurrence.id !== item.id))} icon={<Delete size={17} color={theme.status.error} />} tone="danger" />
            </View>
            <SelectionChips values={CATEGORY_OPTIONS} selected={item.category} onChange={(category) => updateOccurrence(item.id, { category })} />
            <View style={styles.twoColumn}>
              <View style={styles.flexField}><FormControl label="Time" value={item.time} onChangeText={(time) => updateOccurrence(item.id, { time })} /></View>
              <View style={styles.flexField}><FormControl label="Servings" value={String(item.servings)} onChangeText={(value) => updateOccurrence(item.id, { servings: Math.max(0.25, Number(value) || 1) })} keyboardType="decimal-pad" /></View>
            </View>
          </View>
        ))}
        <Button variant="tertiary" size="small" icon={<Add size={16} color={theme.accent.foreground} />} onPress={addOccurrence}>Add another time</Button>
      </View>
    </ComposerLayout>
  );
}

const styles = StyleSheet.create({
  actionDock: { width: '100%', maxWidth: 520, minHeight: 54, flexDirection: 'row', justifyContent: 'space-around', gap: previewSpacing.xs, paddingHorizontal: previewSpacing.sm, paddingVertical: previewSpacing.xs, borderWidth: 1, borderRadius: previewRadii.card },
  action: { flex: 1, minWidth: 58, minHeight: 46, alignItems: 'center', justifyContent: 'center', gap: 2 },
  occurrence: { borderWidth: 1, borderRadius: previewRadii.md, padding: previewSpacing.xs, gap: previewSpacing.xs },
  occurrenceTop: { minHeight: 28, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: previewSpacing.xs },
  twoColumn: { flexDirection: 'row', gap: previewSpacing.xs, flexWrap: 'wrap' },
  flexField: { flex: 1, minWidth: 130 },
  dayRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  dayChip: { minWidth: 42, minHeight: 34, borderWidth: 1, borderRadius: previewRadii.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  mealPicker: { minWidth: 160, gap: 1 },
  mealPickerCompact: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  mealPickerRow: { minHeight: 34, flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: previewRadii.md, paddingHorizontal: 9 },
  mealPickerDot: { width: 7, height: 7, borderRadius: 4 },
  composerFoodSummary: { borderWidth: 1, borderRadius: previewRadii.md, padding: previewSpacing.xs, flexDirection: 'row', alignItems: 'center', gap: previewSpacing.xs },
  composerSection: { gap: previewSpacing.xs },
});
