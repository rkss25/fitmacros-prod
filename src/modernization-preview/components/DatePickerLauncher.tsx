import { useMemo, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { Button } from './Button';
import { ModalWindowShell } from './Overlays';
import { PreviewText } from './PreviewText';

export type DateRangeValue = { start: string; end: string };

type ActiveAwareLauncherProps = {
  onActiveChange?: (active: boolean) => void;
};

export type SingleDateLauncherProps = ActiveAwareLauncherProps & {
  value: string;
  minimumDate?: string;
  maximumDate?: string;
  onChange: (value: string) => void;
  children: (open: () => void, active: boolean) => ReactNode;
};

export type DateRangeLauncherProps = ActiveAwareLauncherProps & {
  value: DateRangeValue;
  minimumDate?: string;
  maximumDate?: string;
  onChange: (value: DateRangeValue) => void;
  children: (open: () => void, active: boolean) => ReactNode;
};

export function SingleDateLauncher({ value, minimumDate, maximumDate, onChange, onActiveChange, children }: SingleDateLauncherProps) {
  const [open, setOpenState] = useState(false);
  const [draft, setDraft] = useState(value);
  const setOpen = (next: boolean) => {
    setOpenState(next);
    onActiveChange?.(next);
  };
  const begin = () => {
    setDraft(value);
    setOpen(true);
  };
  const close = () => setOpen(false);

  return (
    <>
      {children(begin, open)}
      {open ? (
        <CalendarModal
          title="Choose date"
          mode="single"
          selectedDate={draft}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          onSelectDate={setDraft}
          onClose={close}
          onApply={() => {
            onChange(draft);
            close();
          }}
        />
      ) : null}
    </>
  );
}

export function DateRangeLauncher({ value, minimumDate, maximumDate, onChange, onActiveChange, children }: DateRangeLauncherProps) {
  const [open, setOpenState] = useState(false);
  const [draft, setDraft] = useState<DateRangeValue>(value);
  const [stage, setStage] = useState<'start' | 'end'>('start');
  const setOpen = (next: boolean) => {
    setOpenState(next);
    onActiveChange?.(next);
  };
  const begin = () => {
    setDraft(value);
    setStage('start');
    setOpen(true);
  };
  const close = () => setOpen(false);

  return (
    <>
      {children(begin, open)}
      {open ? (
        <CalendarModal
          title="Choose date range"
          mode="range"
          range={draft}
          rangeStage={stage}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          onRangeStageChange={setStage}
          onSelectDate={(date) => {
            if (stage === 'start') {
              setDraft((current) => ({ start: date, end: current.end < date ? date : current.end }));
              setStage('end');
              return;
            }
            if (date < draft.start) {
              setDraft({ start: date, end: date });
              setStage('end');
              return;
            }
            setDraft((current) => ({ ...current, end: date }));
          }}
          onClose={close}
          onApply={() => {
            onChange(draft);
            close();
          }}
        />
      ) : null}
    </>
  );
}

function CalendarModal({
  title,
  mode,
  selectedDate,
  range,
  rangeStage = 'start',
  minimumDate,
  maximumDate,
  onRangeStageChange,
  onSelectDate,
  onClose,
  onApply,
}: {
  title: string;
  mode: 'single' | 'range';
  selectedDate?: string;
  range?: DateRangeValue;
  rangeStage?: 'start' | 'end';
  minimumDate?: string;
  maximumDate?: string;
  onRangeStageChange?: (stage: 'start' | 'end') => void;
  onSelectDate: (date: string) => void;
  onClose: () => void;
  onApply: () => void;
}) {
  const initialDate = selectedDate || range?.[rangeStage] || range?.start || maximumDate || todayKey();
  const [visibleMonth, setVisibleMonth] = useState(() => startOfMonth(initialDate));
  const footer = (
    <View style={styles.footerActions}>
      <Button variant="secondary" style={styles.footerButton} onPress={onClose}>Cancel</Button>
      <Button style={styles.footerButton} onPress={onApply}>{mode === 'range' ? 'Apply' : 'Done'}</Button>
    </View>
  );

  return (
    <ModalWindowShell title={title} closeLabel={`Close ${title.toLowerCase()}`} maxWidth={390} onClose={onClose} footer={footer}>
      {mode === 'range' && range ? (
        <View style={styles.rangeFields}>
          <RangeField label="Start" value={range.start} active={rangeStage === 'start'} onPress={() => onRangeStageChange?.('start')} />
          <RangeField label="End" value={range.end} active={rangeStage === 'end'} onPress={() => onRangeStageChange?.('end')} />
        </View>
      ) : null}
      <CalendarMonth
        visibleMonth={visibleMonth}
        minimumDate={minimumDate}
        maximumDate={maximumDate}
        selectedDate={selectedDate}
        range={range}
        onPreviousMonth={() => setVisibleMonth((month) => shiftMonth(month, -1))}
        onNextMonth={() => setVisibleMonth((month) => shiftMonth(month, 1))}
        onSelectDate={onSelectDate}
      />
    </ModalWindowShell>
  );
}

function RangeField({ label, value, active, onPress }: { label: string; value: string; active: boolean; onPress: () => void }) {
  const theme = usePreviewTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[
        styles.rangeField,
        {
          backgroundColor: active ? theme.accent.surface : theme.colors.surfaceSoft,
          borderColor: active ? theme.accent.base : theme.colors.border,
        },
      ]}
    >
      <PreviewText variant="caption" tone="muted" style={styles.rangeFieldLabel}>{label}</PreviewText>
      <PreviewText variant="label" numberOfLines={1} style={styles.rangeFieldValue}>{formatDisplayDate(value)}</PreviewText>
    </Pressable>
  );
}

function CalendarMonth({
  visibleMonth,
  minimumDate,
  maximumDate,
  selectedDate,
  range,
  onPreviousMonth,
  onNextMonth,
  onSelectDate,
}: {
  visibleMonth: string;
  minimumDate?: string;
  maximumDate?: string;
  selectedDate?: string;
  range?: DateRangeValue;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onSelectDate: (date: string) => void;
}) {
  const theme = usePreviewTheme();
  const Previous = previewIcons.previous;
  const Next = previewIcons.next;
  const days = useMemo(() => buildMonthGrid(visibleMonth), [visibleMonth]);
  const canPrevious = !minimumDate || monthEnd(shiftMonth(visibleMonth, -1)) >= minimumDate;
  const canNext = !maximumDate || shiftMonth(visibleMonth, 1) <= startOfMonth(maximumDate);

  return (
    <View style={styles.calendar}>
      <View style={styles.monthHeader}>
        <Pressable accessibilityRole="button" accessibilityLabel="Previous month" disabled={!canPrevious} onPress={onPreviousMonth} style={({ pressed }) => [styles.monthAction, !canPrevious && styles.disabledAction, pressed && canPrevious && { opacity: 0.65 }]}>
          <Previous size={19} color={canPrevious ? theme.colors.neutralIcon : theme.colors.textSoft} />
        </Pressable>
        <PreviewText variant="label" style={styles.monthTitle}>{formatMonthLabel(visibleMonth)}</PreviewText>
        <Pressable accessibilityRole="button" accessibilityLabel="Next month" disabled={!canNext} onPress={onNextMonth} style={({ pressed }) => [styles.monthAction, !canNext && styles.disabledAction, pressed && canNext && { opacity: 0.65 }]}>
          <Next size={19} color={canNext ? theme.colors.neutralIcon : theme.colors.textSoft} />
        </Pressable>
      </View>
      <View style={styles.weekHeader}>
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((label, index) => <PreviewText key={`${label}-${index}`} variant="caption" tone="muted" style={styles.weekday}>{label}</PreviewText>)}
      </View>
      <View style={styles.dayGrid}>
        {days.map((date, index) => {
          if (!date) return <View key={`blank-${index}`} style={styles.dayCell} />;
          const disabled = Boolean((minimumDate && date < minimumDate) || (maximumDate && date > maximumDate));
          const endpoint = date === selectedDate || date === range?.start || date === range?.end;
          const inRange = Boolean(range && date >= range.start && date <= range.end);
          return (
            <View key={date} style={styles.dayCell}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={formatDisplayDate(date)}
                accessibilityState={{ selected: endpoint, disabled }}
                disabled={disabled}
                onPress={() => onSelectDate(date)}
                style={({ pressed }) => [
                  styles.dayButton,
                  inRange && !endpoint && { backgroundColor: theme.accent.surface },
                  endpoint && { backgroundColor: theme.accent.base },
                  disabled && { opacity: 0.28 },
                  pressed && !disabled && !endpoint && { backgroundColor: theme.colors.surfaceSecondary },
                ]}
              >
                <PreviewText variant="caption" style={[styles.dayLabel, { color: endpoint ? '#FFFFFF' : theme.colors.text }]}>{Number(date.slice(-2))}</PreviewText>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function buildMonthGrid(monthKey: string) {
  const [year, month] = monthKey.split('-').map(Number);
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return Array.from({ length: 42 }, (_, index) => {
    const day = index - firstWeekday + 1;
    if (day < 1 || day > daysInMonth) return null;
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  });
}

function startOfMonth(dateKey: string) {
  return `${dateKey.slice(0, 7)}-01`;
}

function monthEnd(dateKey: string) {
  const [year, month] = dateKey.split('-').map(Number);
  const day = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function shiftMonth(dateKey: string, amount: number) {
  const [year, month] = dateKey.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1 + amount, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-01`;
}

function formatMonthLabel(dateKey: string) {
  return new Date(`${startOfMonth(dateKey)}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

function formatDisplayDate(dateKey: string) {
  return new Date(`${dateKey}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

function todayKey() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  footerActions: { flexDirection: 'row', gap: previewSpacing.xs },
  footerButton: { flex: 1, borderRadius: previewRadii.pill },
  rangeFields: { flexDirection: 'row', gap: previewSpacing.xs },
  rangeField: { flex: 1, minWidth: 0, minHeight: 54, borderWidth: 1, borderRadius: 12, paddingHorizontal: previewSpacing.sm, paddingVertical: 7, justifyContent: 'center', gap: 1 },
  rangeFieldLabel: { fontSize: 9.5, lineHeight: 12 },
  rangeFieldValue: { fontSize: 12, lineHeight: 16 },
  calendar: { gap: previewSpacing.xs },
  monthHeader: { minHeight: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  monthAction: { width: 40, height: 40, borderRadius: previewRadii.pill, alignItems: 'center', justifyContent: 'center' },
  disabledAction: { opacity: 0.35 },
  monthTitle: { flex: 1, textAlign: 'center', fontSize: 14, lineHeight: 18 },
  weekHeader: { flexDirection: 'row' },
  weekday: { width: `${100 / 7}%`, textAlign: 'center', fontSize: 10, lineHeight: 14, fontWeight: '700' },
  dayGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: `${100 / 7}%`, height: 38, alignItems: 'center', justifyContent: 'center' },
  dayButton: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  dayLabel: { fontSize: 11.5, lineHeight: 14, fontWeight: '600', textAlign: 'center', includeFontPadding: false },
});
