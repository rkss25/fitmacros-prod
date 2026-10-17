import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { previewTextPresets, previewControlGeometry, previewControlTypography, previewRadii, previewSpacing, previewTypography  } from '../foundation/tokens';
import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewMotion } from '../foundation/motion';
import { resolvePreviewRovingTabIndex, resolvePreviewRovingTabTarget, type PreviewRovingTabKey } from '../interaction/controls/rovingTabs';
import { PreviewText } from './PreviewText';
import { FormControl } from './FormControl';
import { IconButton } from './Button';
import { DateRangeLauncher, SingleDateLauncher, type DateRangeValue } from './DatePickerLauncher';
import { MaterialFill } from './MaterialFill';
import { IconStage } from './IconStage';

export type SegmentedOption<T extends string> = { value: T; label: string; disabled?: boolean };

type PreviewTabFocusHandle = { focus?: () => void } | null;

function readKeyboardKey(event: unknown) {
  const candidate = event as { key?: string; nativeEvent?: { key?: string } };
  return candidate.nativeEvent?.key || candidate.key || '';
}

function webTabSelectedProps(selected: boolean) {
  return Platform.OS === 'web' ? ({ 'aria-selected': selected } as any) : {};
}

function usePreviewRovingTabList({
  selectedIndex,
  disabled,
  onActivate,
}: {
  selectedIndex: number;
  disabled: ReadonlyArray<boolean>;
  onActivate: (index: number) => void;
}) {
  const itemRefs = useRef<PreviewTabFocusHandle[]>([]);
  const rovingIndex = resolvePreviewRovingTabIndex(selectedIndex, disabled);

  const moveTo = (index: number) => {
    if (index < 0 || disabled[index]) return;
    onActivate(index);
    if (Platform.OS === 'web' && typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => itemRefs.current[index]?.focus?.());
    }
  };

  const getTabProps = (index: number) => {
    if (Platform.OS !== 'web') return {};

    return {
      ref: (node: unknown) => {
        itemRefs.current[index] = node as PreviewTabFocusHandle;
      },
      tabIndex: index === rovingIndex ? 0 : -1,
      onKeyDown: (event: unknown) => {
        const key = readKeyboardKey(event);
        if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'].includes(key)) return;

        const keyboardEvent = event as { preventDefault?: () => void; stopPropagation?: () => void };
        keyboardEvent.preventDefault?.();
        keyboardEvent.stopPropagation?.();

        const targetIndex = resolvePreviewRovingTabTarget({
          currentIndex: index,
          key: key as PreviewRovingTabKey,
          disabled,
        });
        moveTo(targetIndex);
      },
    };
  };

  return getTabProps;
}

function AccentSelectionFill() {
  const theme = usePreviewTheme();
  return <MaterialFill color={theme.accent.base} />;
}

export function SelectionTrack({
  selectedIndex,
  slotCount,
  accessibilityLabel,
  compact = false,
  borderless = false,
  variant = 'segmented',
  children,
}: {
  selectedIndex: number;
  slotCount: number;
  accessibilityLabel: string;
  compact?: boolean;
  borderless?: boolean;
  variant?: 'segmented' | 'range';
  children: ReactNode;
}) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const [width, setWidth] = useState(0);
  const animatedIndex = useSharedValue(selectedIndex);
  const padding = variant === 'range' ? 3 : compact ? 3 : 4;
  const slotWidth = slotCount && width ? (width - padding * 2) / slotCount : 0;

  useEffect(() => {
    animatedIndex.value = withTiming(selectedIndex, { duration: motion.selection });
  }, [animatedIndex, motion.selection, selectedIndex]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: animatedIndex.value * slotWidth }],
  }), [slotWidth]);

  const range = variant === 'range';
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={[
        range ? styles.unifiedDateControl : styles.segmentedOuter,
        !range && compact && styles.segmentedCompactOuter,
        !range && borderless && styles.segmentedBorderlessOuter,
        {
          backgroundColor: theme.colors.surfaceNeutral,
          borderColor: borderless && !range ? 'transparent' : range ? theme.colors.border : theme.colors.divider,
        },
      ]}
    >
      {slotWidth > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[
            range ? styles.rangeIndicator : styles.segmentedIndicator,
            !range && compact && styles.segmentedCompactIndicator,
            {
              width: Math.max(0, slotWidth - 2),
              left: range ? 4 : padding + 1,
            },
            indicatorStyle,
          ]}
        >
          <AccentSelectionFill />
        </Animated.View>
      ) : null}
      {children}
    </View>
  );
}

export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
  compact = false,
  borderless = false,
  accessibilityLabel,
}: {
  value: T;
  options: ReadonlyArray<SegmentedOption<T>>;
  onChange: (value: T) => void;
  compact?: boolean;
  borderless?: boolean;
  accessibilityLabel: string;
}) {
  const theme = usePreviewTheme();
  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value));
  const getTabProps = usePreviewRovingTabList({
    selectedIndex,
    disabled: options.map((option) => Boolean(option.disabled)),
    onActivate: (index) => {
      const option = options[index];
      if (option && !option.disabled) onChange(option.value);
    },
  });

  return (
    <SelectionTrack selectedIndex={selectedIndex} slotCount={options.length} accessibilityLabel={accessibilityLabel} compact={compact} borderless={borderless}>
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <Pressable
            {...getTabProps(index) as any}
            {...webTabSelectedProps(selected)}
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected, disabled: option.disabled }}
            disabled={option.disabled}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.segment,
              compact && styles.segmentCompact,
              pressed && { opacity: 0.72 },
              option.disabled && { opacity: 0.42 },
            ]}
          >
            <PreviewText
              variant="caption"
              numberOfLines={1}
              style={[
                styles.selectionLabel,
                compact ? previewControlTypography.secondary : previewControlTypography.primaryTab,
                { color: selected ? '#FFFFFF' : theme.colors.text },
              ]}
            >
              {option.label}
            </PreviewText>
          </Pressable>
        );
      })}
    </SelectionTrack>
  );
}

export function SelectionPill({
  label,
  selected,
  onPress,
  disabled = false,
  accessibilityRole = 'radio',
  webTabProps,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
  accessibilityRole?: 'tab' | 'radio' | 'checkbox' | 'button';
  webTabProps?: Record<string, unknown>;
}) {
  const theme = usePreviewTheme();
  const state = accessibilityRole === 'checkbox'
    ? { checked: selected, disabled }
    : accessibilityRole === 'radio'
      ? { checked: selected, disabled }
      : { selected, disabled };
  return (
    <Pressable
      {...webTabProps as any}
      {...(accessibilityRole === 'tab' ? webTabSelectedProps(selected) : {})}
      accessibilityRole={accessibilityRole}
      accessibilityState={state}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.selectionPill,
        {
          backgroundColor: selected ? 'transparent' : theme.colors.surfaceNeutral,
          borderColor: selected ? theme.accent.hover : 'transparent',
        },
        pressed && { opacity: 0.74 },
        disabled && { opacity: 0.42 },
      ]}
    >
      {selected ? <AccentSelectionFill /> : null}
      <PreviewText
        variant="caption"
        numberOfLines={1}
        style={[styles.selectionLabel, styles.selectionPillLabel, previewControlTypography.secondary, { color: selected ? '#FFFFFF' : theme.colors.textMuted }]}
      >
        {label}
      </PreviewText>
    </Pressable>
  );
}

export function SelectionIndicator({ selected }: { selected: boolean }) {
  const theme = usePreviewTheme();
  return (
    <View style={[styles.selectionIndicatorOuter, { borderColor: selected ? theme.accent.foreground : theme.colors.textSoft }]}>
      {selected ? <View style={[styles.selectionIndicatorInner, { backgroundColor: theme.accent.foreground }]} /> : null}
    </View>
  );
}

export function SelectionCard({
  selected,
  onPress,
  children,
  style,
  selectedFill = 'accent',
  strongSelectedBorder = false,
  accessibilityLabel,
}: {
  selected: boolean;
  onPress: () => void;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  selectedFill?: 'accent' | 'surface';
  strongSelectedBorder?: boolean;
  accessibilityLabel?: string;
}) {
  const theme = usePreviewTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.selectionCard,
        {
          borderColor: selected ? theme.accent.foreground : theme.colors.border,
          backgroundColor: selected && selectedFill === 'accent' ? theme.colors.surfaceNeutral : theme.colors.surface,
          borderWidth: selected && strongSelectedBorder ? 2 : 1,
        },
        style,
        pressed && { opacity: 0.78 },
      ]}
    >
      {children}
    </Pressable>
  );
}

/** Compact independent pills used by food filters and other secondary filters. */
export function QuickFilterRow<T extends string>({
  value,
  options,
  onChange,
  accessibilityLabel,
}: Omit<Parameters<typeof SegmentedControl<T>>[0], 'compact'>) {
  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value));
  const getTabProps = usePreviewRovingTabList({
    selectedIndex,
    disabled: options.map((option) => Boolean(option.disabled)),
    onActivate: (index) => {
      const option = options[index];
      if (option && !option.disabled) onChange(option.value);
    },
  });

  return (
    <ScrollView
      horizontal
      style={styles.quickFilterViewport}
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.quickFilterContent}
    >
      {options.map((option) => (
        <SelectionPill
          key={option.value}
          label={option.label}
          selected={option.value === value}
          disabled={option.disabled}
          accessibilityRole="tab"
          webTabProps={getTabProps(options.findIndex((candidate) => candidate.value === option.value))}
          onPress={() => onChange(option.value)}
        />
      ))}
    </ScrollView>
  );
}

export function RangeSelector<T extends string>({
  value,
  options,
  onChange,
  accessibilityLabel,
  onCalendar,
  customSelected = false,
  customRange,
  onCustomRangeChange,
  minimumDate,
  maximumDate,
  density = 'compact',
}: Omit<Parameters<typeof SegmentedControl<T>>[0], 'compact'> & {
  onCalendar?: () => void;
  customSelected?: boolean;
  customRange?: DateRangeValue;
  onCustomRangeChange?: (range: DateRangeValue) => void;
  minimumDate?: string;
  maximumDate?: string;
  density?: 'compact' | 'standard';
}) {
  const theme = usePreviewTheme();
  const Calendar = previewIcons.calendar;
  const [calendarActive, setCalendarActive] = useState(false);
  const hasCalendar = Boolean(onCalendar || onCustomRangeChange);
  const selectedOptionIndex = Math.max(0, options.findIndex((option) => option.value === value));
  const selectedIndex = hasCalendar && (customSelected || calendarActive) ? options.length : selectedOptionIndex;
  const totalSlots = options.length + (hasCalendar ? 1 : 0);
  const calendarOpenRef = useRef<() => void>(() => undefined);
  const getRangeTabProps = usePreviewRovingTabList({
    selectedIndex,
    disabled: [...options.map((option) => Boolean(option.disabled)), ...(hasCalendar ? [false] : [])],
    onActivate: (index) => {
      if (index < options.length) {
        const option = options[index];
        if (!option || option.disabled) return;
        setCalendarActive(false);
        onChange(option.value);
        return;
      }
      calendarOpenRef.current();
    },
  });

  if (!hasCalendar && density === 'compact') {
    return <SegmentedControl value={value} options={options} onChange={onChange} accessibilityLabel={accessibilityLabel} compact />;
  }

  const calendarTrigger = (open: () => void) => {
    calendarOpenRef.current = open;
    return (
    <Pressable
      {...getRangeTabProps(options.length) as any}
      {...webTabSelectedProps(customSelected || calendarActive)}
      accessibilityRole="tab"
      accessibilityLabel="Choose custom date range"
      accessibilityState={{ selected: customSelected || calendarActive }}
      onPress={open}
      style={({ pressed }) => [styles.rangeOption, pressed && { opacity: 0.72 }]}
    >
      {customSelected || calendarActive ? <MaterialFill color={theme.accent.base} /> : null}
      <View style={styles.controlIconLayer}><IconStage size={20}><Calendar size={18} color={customSelected || calendarActive ? '#FFFFFF' : theme.colors.neutralIcon} /></IconStage></View>
    </Pressable>
    );
  };

  return (
    <SelectionTrack
      selectedIndex={selectedIndex}
      slotCount={totalSlots}
      accessibilityLabel={accessibilityLabel}
      variant="range"
    >
      {options.map((option, index) => {
        const selected = option.value === value && !customSelected && !calendarActive;
        return (
          <Pressable
            {...getRangeTabProps(index) as any}
            {...webTabSelectedProps(selected)}
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected, disabled: option.disabled }}
            disabled={option.disabled}
            onPress={() => {
              setCalendarActive(false);
              onChange(option.value);
            }}
            style={({ pressed }) => [styles.rangeOption, pressed && { opacity: 0.72 }, option.disabled && { opacity: 0.42 }]}
          >
            <PreviewText variant="caption" numberOfLines={1} style={[styles.selectionLabel, previewControlTypography.secondary, { color: selected ? '#FFFFFF' : theme.colors.textMuted }]}>{option.label}</PreviewText>
          </Pressable>
        );
      })}
      {hasCalendar ? (
        onCustomRangeChange && customRange ? (
          <DateRangeLauncher
            value={customRange}
            minimumDate={minimumDate}
            maximumDate={maximumDate}
            onChange={onCustomRangeChange}
            onActiveChange={setCalendarActive}
          >
            {(open) => calendarTrigger(open)}
          </DateRangeLauncher>
        ) : calendarTrigger(onCalendar || (() => undefined))
      ) : null}
    </SelectionTrack>
  );
}

export function DateNavigator({
  label,
  canGoNext = true,
  onPrevious,
  onNext,
  onCalendar,
  selectedDate,
  onDateChange,
  minimumDate,
  maximumDate,
}: {
  label: string;
  canGoNext?: boolean;
  onPrevious?: () => void;
  onNext?: () => void;
  onCalendar?: () => void;
  selectedDate?: string;
  onDateChange?: (date: string) => void;
  minimumDate?: string;
  maximumDate?: string;
}) {
  const theme = usePreviewTheme();
  const Previous = previewIcons.previous;
  const Next = previewIcons.next;
  const Calendar = previewIcons.calendar;
  const [calendarActive, setCalendarActive] = useState(false);

  const calendarTrigger = (open: () => void) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Choose date"
      accessibilityState={{ selected: calendarActive }}
      onPress={open}
      style={({ pressed }) => [
        styles.dateCalendarAction,
        { backgroundColor: 'transparent' },
        pressed && { opacity: 0.72 },
      ]}
    >
      {calendarActive ? <MaterialFill color={theme.accent.base} /> : null}
      <View style={styles.controlIconLayer}><IconStage size={20}><Calendar size={18} color={calendarActive ? '#FFFFFF' : theme.colors.neutralIcon} /></IconStage></View>
    </Pressable>
  );

  return (
    <View style={[styles.unifiedDateControl, { backgroundColor: theme.colors.surfaceNeutral, borderColor: theme.colors.border }]}>
      <View style={[styles.dateNavigatorMain, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
        <IconButton
          label="Previous date"
          size={36}
          onPress={onPrevious}
          style={styles.dateArrowAction}
          icon={<Previous size={18} color={theme.colors.neutralIcon} />}
        />
        <View style={styles.dateCenterPill}>
          <PreviewText variant="caption" numberOfLines={1} style={[styles.dateLabel, previewControlTypography.secondary, { color: theme.colors.text }]}>{label}</PreviewText>
        </View>
        <IconButton
          label="Next date"
          size={36}
          disabled={!canGoNext}
          onPress={onNext}
          style={styles.dateArrowAction}
          icon={<Next size={18} color={canGoNext ? theme.colors.neutralIcon : theme.colors.textSoft} />}
        />
      </View>
      <View style={styles.dateCalendarSlot}>
        {onDateChange && selectedDate ? (
          <SingleDateLauncher
            value={selectedDate}
            minimumDate={minimumDate}
            maximumDate={maximumDate}
            onChange={onDateChange}
            onActiveChange={setCalendarActive}
          >
            {(open) => calendarTrigger(open)}
          </SingleDateLauncher>
        ) : onCalendar ? calendarTrigger(onCalendar) : null}
      </View>
    </View>
  );
}

export function SearchField({
  value,
  onChangeText,
  placeholder = 'Search',
  onEscape,
  onKeyPress,
  onSubmit,
  autoFocus = false,
  nativeID,
  compact = false,
  quiet = false,
}: {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  onEscape?: () => void;
  onKeyPress?: (key: string) => void;
  onSubmit?: () => void;
  autoFocus?: boolean;
  nativeID?: string;
  compact?: boolean;
  quiet?: boolean;
}) {
  const theme = usePreviewTheme();
  const Search = previewIcons.topSearch;
  const Close = previewIcons.close;
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.searchWrap}>
      <View style={[styles.searchIcon, compact && styles.searchIconCompact, { pointerEvents: 'none' }]}>
        <Search size={compact ? 16 : 17} color={theme.colors.neutralIcon} />
      </View>
      <FormControl
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        accessibilityLabel={placeholder}
        nativeID={nativeID}
        autoFocus={autoFocus}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        returnKeyType="go"
        onKeyPress={(event) => {
          const key = event.nativeEvent.key;
          if (key === 'Escape') onEscape?.();
          onKeyPress?.(key);
        }}
        onSubmitEditing={onSubmit}
        style={[
          styles.searchInput,
          compact && styles.searchInputCompact,
          quiet && {
            backgroundColor: theme.colors.surfaceNeutral,
            borderColor: focused ? theme.accent.base : 'transparent',
            borderWidth: 1,
          },
        ]}
      />
      {value ? (
        <View style={[
          styles.clearIcon,
          compact && styles.clearIconCompact,
          quiet && styles.clearIconQuiet,
          quiet && { backgroundColor: theme.colors.surfaceEntry },
        ]}>
          <IconButton
            framed={!quiet}
            size={compact ? 30 : 32}
            label="Clear search"
            onPress={() => onChangeText('')}
            icon={<Close size={14} color={theme.colors.neutralIcon} />}
          />
        </View>
      ) : null}
    </View>
  );
}

export function CountPill({
  children,
  tone = 'neutral',
  animateChanges = false,
}: {
  children: ReactNode;
  tone?: 'accent' | 'neutral';
  animateChanges?: boolean;
}) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const previousValue = useRef(children);
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (previousValue.current === children) return;
    previousValue.current = children;

    if (!animateChanges || motion.reducedMotion) {
      opacity.value = 1;
      return;
    }

    opacity.value = 0.55;
    opacity.value = withTiming(1, { duration: motion.fast });
  }, [animateChanges, children, motion.fast, motion.reducedMotion, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View style={[styles.pill, animatedStyle, { backgroundColor: theme.colors.surfaceNeutral }]}>
      <PreviewText variant="caption" style={[styles.pillText, { color: tone === 'accent' ? theme.accent.foreground : theme.colors.textMuted }]}>{children}</PreviewText>
    </Animated.View>
  );
}

export function Divider() {
  const theme = usePreviewTheme();
  return <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />;
}

export function HorizontalActionDock({ children }: { children: ReactNode }) {
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.actionDock}>{children}</ScrollView>;
}

export function QuantityStepper({
  valueLabel,
  detail,
  onDecrease,
  onIncrease,
  canDecrease = true,
  compact = false,
  decreaseLabel = 'Decrease quantity',
  increaseLabel = 'Increase quantity',
}: {
  valueLabel: string;
  detail?: string;
  onDecrease: () => void;
  onIncrease: () => void;
  canDecrease?: boolean;
  compact?: boolean;
  decreaseLabel?: string;
  increaseLabel?: string;
}) {
  const theme = usePreviewTheme();
  const Decrease = previewIcons.decrease;
  const Increase = previewIcons.increase;

  const action = (kind: 'decrease' | 'increase') => {
    const decrease = kind === 'decrease';
    const disabled = decrease && !canDecrease;
    const Icon = decrease ? Decrease : Increase;
    const iconSize = 18;
    const strokeWidth = 2.3;
    return (
      <IconButton
        accessibilityLabel={decrease ? decreaseLabel : increaseLabel}
        label={decrease ? decreaseLabel : increaseLabel}
        disabled={disabled}
        onPress={decrease ? onDecrease : onIncrease}
        size={compact ? 34 : 38}
        style={[
          styles.quantityStepperAction,
          compact && styles.quantityStepperActionCompact,
          { backgroundColor: theme.colors.surfaceRaised },
        ]}
        icon={<Icon size={iconSize} color={theme.colors.neutralIcon} strokeWidth={strokeWidth} />}
      />
    );
  };

  return (
    <View style={[styles.quantityStepper, compact && styles.quantityStepperCompact, { backgroundColor: theme.colors.surfaceNeutral }]}>
      {action('decrease')}
      <View style={styles.quantityStepperCopy}>
        <PreviewText variant="label" style={[styles.quantityStepperValue, compact && styles.quantityStepperValueCompact]}>{valueLabel}</PreviewText>
        {detail ? <PreviewText variant="caption" tone="muted" style={styles.quantityStepperDetail}>{detail}</PreviewText> : null}
      </View>
      {action('increase')}
    </View>
  );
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
        { backgroundColor: value ? 'transparent' : theme.colors.border },
        pressed && { transform: [{ scale: 1.05 }] },
      ]}
    >
      {value ? <MaterialFill color={theme.accent.base} /> : null}
      <View style={[styles.switchThumb, { transform: [{ translateX: value ? 17 : 0 }] }]} />
    </Pressable>
  );
}

export function SelectionChips<T extends string>({ values, selected, onChange }: { values: ReadonlyArray<{ value: T; label: string }>; selected: T; onChange: (value: T) => void }) {
  return (
    <View style={styles.chipRow}>
      {values.map((item) => (
        <SelectionPill
          key={item.value}
          label={item.label}
          selected={selected === item.value}
          onPress={() => onChange(item.value)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  segmentedOuter: {
    height: previewControlGeometry.primaryTabHeight,
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: previewRadii.pill,
    padding: 4,
    position: 'relative',
    overflow: 'hidden',
  },
  segmentedCompactOuter: { height: previewControlGeometry.secondaryTabHeight, padding: 3 },
  segmentedBorderlessOuter: { borderWidth: 0 },
  segmentedIndicator: { position: 'absolute', top: 4, bottom: 4, borderRadius: previewRadii.pill, overflow: 'hidden' },
  segmentedCompactIndicator: { top: 3, bottom: 3 },
  segment: {
    minHeight: 36,
    flex: 1,
    zIndex: 1,
    borderRadius: previewRadii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: previewSpacing.sm,
  },
  segmentCompact: { minHeight: 30, paddingHorizontal: 8 },
  selectionLabel: { textAlign: 'center', textAlignVertical: 'center', includeFontPadding: false },
  quickFilterViewport: { height: previewControlGeometry.secondaryTabHeight, minHeight: previewControlGeometry.secondaryTabHeight, maxHeight: previewControlGeometry.secondaryTabHeight, flexGrow: 0, flexShrink: 0 },
  quickFilterContent: { alignItems: 'center', gap: 8, paddingRight: 2, paddingVertical: 2 },
  selectionPill: { height: previewControlGeometry.filterPillHeight, borderRadius: previewRadii.pill, borderWidth: 1, paddingHorizontal: previewSpacing.sm, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' },
  selectionPillLabel: { zIndex: 1 },
  selectionIndicatorOuter: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  selectionIndicatorInner: { width: 10, height: 10, borderRadius: 5 },
  selectionCard: { borderRadius: previewRadii.card, overflow: 'hidden' },
  unifiedDateControl: { width: '100%', height: previewControlGeometry.dateRangeHeight, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: previewRadii.pill, padding: 3, position: 'relative', overflow: 'hidden' },
  rangeIndicator: { position: 'absolute', left: 4, top: 4, bottom: 4, borderRadius: previewRadii.pill, overflow: 'hidden' },
  rangeOption: { flex: 1, zIndex: 1, height: 36, borderRadius: previewRadii.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3, overflow: 'hidden', position: 'relative' },
  dateNavigatorMain: { flex: 5, height: 36, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: previewRadii.pill, overflow: 'hidden' },
  dateCalendarSlot: { flex: 1, height: 36, paddingHorizontal: 1, alignItems: 'stretch', justifyContent: 'center' },
  dateCalendarAction: { width: '100%', height: 36, borderRadius: previewRadii.pill, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' },
  dateArrowAction: { flex: 1, width: 'auto', height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: previewRadii.pill },
  dateCenterPill: { flex: 3, minWidth: 0, height: 36, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 7 },
  dateLabel: { textAlign: 'center' },
  searchWrap: { position: 'relative' },
  searchIcon: { position: 'absolute', left: 15, top: 15, zIndex: 2 },
  searchIconCompact: { left: 14, top: 12 },
  clearIcon: { position: 'absolute', right: 7, top: 7, zIndex: 2 },
  clearIconCompact: { right: 5, top: 5 },
  clearIconQuiet: { borderRadius: previewRadii.pill, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  searchInput: { minHeight: 46, paddingLeft: 40, paddingRight: 46, borderRadius: previewRadii.pill },
  searchInputCompact: { minHeight: 40, paddingLeft: 38, paddingRight: 40 },
  pill: { minHeight: 18, minWidth: 30, borderRadius: previewRadii.pill, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center' },
  pillText: { ...previewTextPresets.micro, fontWeight: '700' },
  divider: { height: StyleSheet.hairlineWidth, alignSelf: 'stretch' },
  actionDock: { gap: previewSpacing.sm, alignItems: 'center', paddingVertical: previewSpacing.xxs },
  quantityStepper: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    gap: previewSpacing.xs,
    paddingHorizontal: previewSpacing.xs,
    paddingVertical: previewSpacing.xs,
    borderRadius: previewRadii.pill,
  },
  quantityStepperCompact: {
    minHeight: 42,
    paddingHorizontal: previewSpacing.xxs,
    paddingVertical: previewSpacing.xxs,
    gap: 6,
  },
  quantityStepperAction: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  quantityStepperActionCompact: { width: 34, height: 34, borderRadius: 17 },
  quantityStepperCopy: { flex: 1, minWidth: 0, alignItems: 'center', gap: 0 },
  quantityStepperValue: { fontSize: previewTypography.size.body, lineHeight: previewTypography.lineHeight.label, textAlign: 'center' },
  quantityStepperValueCompact: { fontSize: previewTypography.size.label },
  quantityStepperDetail: { textAlign: 'center' },
  switch: { width: 44, height: 26, borderRadius: previewRadii.pill, padding: 3, justifyContent: 'center', overflow: 'hidden', position: 'relative' },
  switchThumb: { zIndex: 1, width: 20, height: 20, borderRadius: 10, backgroundColor: '#FFFFFF' },
  controlIconLayer: { zIndex: 1, width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});