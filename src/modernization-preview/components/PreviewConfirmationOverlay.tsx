import { StyleSheet, View } from 'react-native';

import { previewSpacing, previewTypography } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewState } from '../state/PreviewStateProvider';
import { Button } from './Button';
import {
  FoodModalSummary,
  FoodNutritionBoxes,
  formatFoodLoggedTimestamp,
  formatLoggedFoodServing,
  resolveFoodPerServingLabel,
} from './FoodModalContent';
import { ConfirmationDialogShell, ModalComposerShell } from './Overlays';
import { PreviewText } from './PreviewText';

export function PreviewConfirmationOverlay({
  subject,
  action,
  templateId,
  logId,
  checkInId,
}: {
  subject: string;
  action: 'delete-template' | 'delete-account' | 'delete-food-log' | 'delete-weight-checkin';
  templateId?: string;
  logId?: string;
  checkInId?: string;
}) {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const foodLog = action === 'delete-food-log' && logId
    ? state.foodLogs.find((item) => item.id === logId)
    : undefined;
  const close = () => dispatch({ type: 'SET_OVERLAY', overlay: null });
  const confirm = () => {
    if (action === 'delete-template' && templateId) dispatch({ type: 'DELETE_TEMPLATE', templateId });
    else if (action === 'delete-food-log' && logId) dispatch({ type: 'DELETE_FOOD_LOG', logId });
    else if (action === 'delete-weight-checkin' && checkInId) dispatch({ type: 'DELETE_WEIGHT_CHECKIN', checkInId });
    else {
      close();
      dispatch({ type: 'SET_TOAST', message: 'Account deleted' });
    }
  };

  if (foodLog) {
    const template = state.foodTemplates.find((item) => item.id === foodLog.templateId);
    const description = foodLog.description || template?.description || 'Logged food';
    const servings = foodLog.servings || 1;
    const perServing = resolveFoodPerServingLabel(foodLog.serving, template?.serving, servings);

    return (
      <ModalComposerShell
        title=""
        showCloseButton={false}
        showHandle
        closeLabel="Close delete confirmation"
        maxWidth={520}
        compact
        headerDivider={false}
        footerDivider={false}
        contentGap={previewSpacing.sm}
        onClose={close}
        footer={(
          <View style={styles.modalActionRow}>
            <Button variant="secondary" style={styles.modalActionButton} onPress={close}>Cancel</Button>
            <Button variant="destructive-filled" style={styles.modalActionButton} onPress={confirm}>Delete</Button>
          </View>
        )}
      >
        <FoodModalSummary
          foodId={foodLog.templateId}
          name={foodLog.name}
          description={description}
          photoAttached={Boolean(foodLog.photoAttached || template?.photoAttached)}
          imageUri={foodLog.photoUri || template?.photoUri}
          photoKind={foodLog.photoKind || template?.photoKind}
          barcode={foodLog.barcode || template?.barcode}
          servingText={formatLoggedFoodServing(perServing, servings)}
          timestampText={formatFoodLoggedTimestamp(foodLog.timestamp)}
        />
        <FoodNutritionBoxes nutrition={foodLog} />
      </ModalComposerShell>
    );
  }

  const title = action === 'delete-account'
    ? 'Delete account?'
    : action === 'delete-template'
      ? 'Delete template?'
      : 'Delete record?';

  return (
    <ConfirmationDialogShell
      title={title}
      onClose={close}
      actions={(
        <>
          <Button variant="secondary" style={styles.confirmationAction} onPress={close}>Cancel</Button>
          <Button variant="destructive-filled" style={styles.confirmationAction} onPress={confirm}>Delete</Button>
        </>
      )}
    >
      <PreviewText variant="detail" tone="muted" style={styles.confirmationDescription}>This action cannot be undone.</PreviewText>
      <View style={[styles.confirmationCopy, { backgroundColor: theme.colors.surfaceNeutral, borderColor: theme.colors.divider }]}>
        <PreviewText variant="label">{subject}</PreviewText>
      </View>
    </ConfirmationDialogShell>
  );
}

const styles = StyleSheet.create({
  modalActionRow: { flexDirection: 'row', gap: previewSpacing.xs },
  modalActionButton: { flex: 1 },
  confirmationAction: { flex: 1 },
  confirmationDescription: { textAlign: 'center', alignSelf: 'center', maxWidth: 340, lineHeight: previewTypography.lineHeight.detail },
  confirmationCopy: {
    gap: 4,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 14,
    padding: previewSpacing.sm,
  },
});
