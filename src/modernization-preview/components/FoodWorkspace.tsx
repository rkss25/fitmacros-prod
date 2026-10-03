import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { previewIcons, type PreviewIconComponent } from '../foundation/icons';
import { previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import type { MealCategory, PreviewAutoLogOccurrence, PreviewFoodMode, PreviewFoodTemplate } from '../state/types';
import { Button, IconButton } from './Button';
import { IconStage } from './IconStage';
import { QuickFilterRow, SearchField, SegmentedControl, SelectionChips, SelectionPill } from './Controls';
import { FormControl } from './FormControl';
import { ComposerLayout } from './Overlays';
import { PreviewText } from './PreviewText';
import { FoodEntryRow } from './DomainRows';
import { FieldGrid, InsetSurface } from './AppPatterns';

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
        compact
        options={[
          { value: 'quick-log', label: 'Quick Log' },
          { value: 'auto-log', label: 'Auto-Log' },
          { value: 'manage', label: 'Manage' },
        ]}
      />
      <SearchField
        value={search}
        onChangeText={onSearchChange}
        placeholder="Search foods, meals or brands…"
        compact
        quiet
      />
      {quickActions}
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
    </>
  );
}

type QuickLogAction = {
  key: string;
  label: string;
  icon: PreviewIconComponent;
  onPress: () => void;
};

export function QuickLogMethodGrid({ actions }: { actions: ReadonlyArray<QuickLogAction> }) {
  const theme = usePreviewTheme();
  return (
    <View accessibilityRole="toolbar" accessibilityLabel="Quick Log capture methods" style={styles.methodGrid}>
      {actions.map(({ key, label, icon: Icon, onPress }) => (
        <Pressable
          key={key}
          accessibilityRole="button"
          accessibilityLabel={`${label} log`}
          onPress={onPress}
          style={({ pressed }) => [
            styles.methodAction,
            { backgroundColor: theme.colors.surfaceNeutral },
            pressed && { transform: [{ scale: 1.04 }] },
          ]}
        >
          <IconStage size={24}><Icon size={22} color={theme.accent.foreground} /></IconStage>
          <PreviewText variant="caption" style={styles.methodLabel}>{label}</PreviewText>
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
            style={({ pressed }) => [styles.mealPickerRow, active && { backgroundColor: theme.colors.surfaceNeutral }, pressed && { opacity: 0.68 }]}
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
      <FoodEntryRow food={template} />

      <View style={styles.composerSection}>
        <PreviewText variant="label">Date range</PreviewText>
        <FieldGrid>
          <FormControl label="Start" value={startDate} onChangeText={setStartDate} placeholder="YYYY-MM-DD" />
          <FormControl label="End" value={endDate} onChangeText={setEndDate} placeholder="No end date" />
        </FieldGrid>
      </View>

      <View style={styles.composerSection}>
        <PreviewText variant="label">Days of week</PreviewText>
        <View style={styles.dayRow}>
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
            <SelectionPill
              key={day}
              label={day}
              selected={days.includes(day)}
              accessibilityRole="checkbox"
              onPress={() => toggleDay(day)}
            />
          ))}
        </View>
      </View>

      <View style={styles.composerSection}>
        <PreviewText variant="label">Scheduled times</PreviewText>
        {occurrences.map((item, index) => (
          <InsetSurface key={item.id} style={styles.occurrence}>
            <View style={styles.occurrenceTop}>
              <PreviewText variant="caption" tone="muted">Time {index + 1}</PreviewText>
              <IconButton label={`Remove scheduled time ${index + 1}`} onPress={() => setOccurrences((current) => current.filter((occurrence) => occurrence.id !== item.id))} icon={<Delete size={18} color={theme.status.error} />} tone="danger" />
            </View>
            <SelectionChips values={CATEGORY_OPTIONS} selected={item.category} onChange={(category) => updateOccurrence(item.id, { category })} />
            <FieldGrid>
              <FormControl label="Time" value={item.time} onChangeText={(time) => updateOccurrence(item.id, { time })} />
              <FormControl label="Servings" value={String(item.servings)} onChangeText={(value) => updateOccurrence(item.id, { servings: Math.max(0.25, Number(value) || 1) })} keyboardType="decimal-pad" />
            </FieldGrid>
          </InsetSurface>
        ))}
        <Button variant="tertiary" size="small" icon={<Add size={16} color={theme.accent.foreground} />} onPress={addOccurrence}>Add another time</Button>
      </View>
    </ComposerLayout>
  );
}

const styles = StyleSheet.create({
  methodGrid: { width: '100%', flexDirection: 'row', gap: previewSpacing.xs },
  methodAction: { flex: 1, minWidth: 0, minHeight: 66, borderRadius: previewRadii.card, alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: previewSpacing.xs },
  methodLabel: { fontSize: 10.5, lineHeight: 13 },
  occurrence: { padding: previewSpacing.xs, gap: previewSpacing.xs },
  occurrenceTop: { minHeight: 28, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: previewSpacing.xs },
  dayRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  mealPicker: { minWidth: 160, gap: 1 },
  mealPickerCompact: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  mealPickerRow: { minHeight: 34, flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: previewRadii.md, paddingHorizontal: 9 },
  mealPickerDot: { width: 7, height: 7, borderRadius: 4 },
  composerSection: { gap: previewSpacing.xs },
});
