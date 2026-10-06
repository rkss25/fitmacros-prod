import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewState } from '../state/PreviewStateProvider';
import { Button } from './Button';
import { FoodEntryRow, InlineNutritionMetrics } from './DomainRows';
import { FormControl } from './FormControl';
import { ModalComposerShell } from './Overlays';
import { PreviewText } from './PreviewText';
import { RecordList, RecordSection, WeightThumbnail } from './Records';

export function PreviewHistoryDayOverlay({ date }: { date: string }) {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const logs = state.foodLogs
    .filter((item) => item.timestamp.startsWith(date))
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  const displayLogs = logs.length
    ? logs
    : state.foodLogs.slice(0, 4).map((item, index) => ({
      ...item,
      id: `${date}-sample-${index}`,
      timestamp: `${date}T${String(12 + index).padStart(2, '0')}:15:00.000Z`,
    }));
  const totals = displayLogs.reduce(
    (sum, item) => ({
      calories: sum.calories + item.calories,
      protein: sum.protein + item.proteinG,
      carbs: sum.carbs + item.carbsG,
      fats: sum.fats + item.fatG,
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0 },
  );

  return (
    <ModalComposerShell
      title={formatDate(date)}
      maxWidth={640}
      onClose={() => dispatch({ type: 'SET_OVERLAY', overlay: null })}
      footer={(
        <Button
          fullWidth
          onPress={() => {
            dispatch({ type: 'SET_ADJUSTMENT_DATE', date });
            dispatch({ type: 'SET_HISTORY_MODE', mode: 'adjustment' });
          }}
        >
          Adjustment
        </Button>
      )}
    >
      <InlineNutritionMetrics
        calories={totals.calories}
        proteinG={totals.protein}
        carbsG={totals.carbs}
        fatG={totals.fats}
        style={styles.modalNutritionSummary}
      />
      <RecordSection
        title="Foods logged"
        icon={<previewIcons.mealLog size={18} color={theme.accent.foreground} />}
        count={displayLogs.length}
      >
        <RecordList
          items={displayLogs}
          keyExtractor={(log) => log.id}
          emptyText="No foods logged."
          renderItem={(log) => <FoodEntryRow food={log} logged={log} />}
        />
      </RecordSection>
    </ModalComposerShell>
  );
}

export function PreviewWeightCheckInOverlay() {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const [weight, setWeight] = useState(String(state.profile.currentWeightKg));
  const [photoAttached, setPhotoAttached] = useState(false);
  const Photo = previewIcons.photo;
  const close = () => dispatch({ type: 'SET_OVERLAY', overlay: null });
  const submit = () => {
    const value = Number(weight);
    if (!Number.isFinite(value) || value <= 0) return;
    dispatch({ type: 'ADD_WEIGHT_CHECKIN', weightKg: value, photoAttached });
    close();
  };

  return (
    <ModalComposerShell
      title="Weight Check-In"
      onClose={close}
      footer={(
        <View style={styles.modalActionRow}>
          <Button variant="secondary" style={styles.modalActionButton} onPress={close}>Cancel</Button>
          <Button style={styles.modalActionButton} onPress={submit}>Check-in</Button>
        </View>
      )}
    >
      <PreviewText variant="caption" tone="muted">Record a timestamped weight check-in. A photo is optional.</PreviewText>
      <View style={styles.weightCheckInTop}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={photoAttached ? 'Change weight check-in photo' : 'Add weight check-in photo'}
          onPress={() => setPhotoAttached((value) => !value)}
          style={styles.weightPhotoAction}
        >
          <WeightThumbnail size={72} hasPhoto={photoAttached} />
          <View style={[styles.photoBadge, { backgroundColor: theme.colors.surfaceRaised }]}>
            <Photo size={14} color={theme.accent.foreground} />
          </View>
        </Pressable>
        <View style={styles.weightCheckInCopy}>
          <FormControl label="Weight (kg)" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" />
          <PreviewText variant="caption" tone="muted">
            {photoAttached ? 'Photo attached to this check-in.' : 'Tap the visual to add an optional photo.'}
          </PreviewText>
        </View>
      </View>
    </ModalComposerShell>
  );
}

function formatDate(date: string) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

const styles = StyleSheet.create({
  modalNutritionSummary: { paddingHorizontal: 2, paddingVertical: previewSpacing.xs },
  modalActionRow: { flexDirection: 'row', gap: previewSpacing.xs },
  modalActionButton: { flex: 1 },
  weightCheckInTop: { flexDirection: 'row', gap: previewSpacing.sm, alignItems: 'center' },
  weightPhotoAction: { position: 'relative', flexShrink: 0 },
  weightCheckInCopy: { flex: 1, minWidth: 0, gap: 4 },
  photoBadge: {
    position: 'absolute',
    right: -3,
    bottom: -3,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(120,128,123,0.22)',
  },
});
