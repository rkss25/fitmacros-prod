import { usePreviewState } from '../state/PreviewStateProvider';
import { AutoLogComposer } from './FoodWorkspace';
import { FoodLogComposer } from './FoodLogComposer';
import { CameraCaptureShell } from './CameraCaptureShell';
import { PreviewConfirmationOverlay } from './PreviewConfirmationOverlay';
import {
  PreviewAdjustmentAddFoodOverlay,
  PreviewFoodDetailsOverlay,
  PreviewManageFoodMenuOverlay,
  PreviewManualFoodOverlay,
} from './PreviewFoodOverlays';
import { PreviewHistoryDayOverlay, PreviewWeightCheckInOverlay } from './PreviewHistoryOverlays';
import { PreviewSearchOverlay } from './PreviewSearchOverlay';
import { EditScenarioComposer } from './Simulator';
import { VoiceCaptureComposer } from './VoiceCaptureComposer';

export function PreviewOverlayHost() {
  const { state, dispatch } = usePreviewState();
  const overlay = state.overlay;
  if (!overlay) return null;

  const close = () => dispatch({ type: 'SET_OVERLAY', overlay: null });

  if (overlay.type === 'search') return <PreviewSearchOverlay />;

  if (overlay.type === 'camera') {
    return (
      <CameraCaptureShell
        mode={overlay.mode}
        onClose={close}
        onComplete={(draft) => {
          dispatch({ type: 'SET_OVERLAY', overlay: { type: 'manual-food', source: overlay.mode, draft } });
        }}
      />
    );
  }

  if (overlay.type === 'log-food') {
    const template = state.foodTemplates.find((item) => item.id === overlay.templateId);
    if (!template) return null;
    return (
      <FoodLogComposer
        template={template}
        onClose={close}
        onSubmit={({ category, servings }) => {
          if (overlay.date) {
            dispatch({ type: 'LOG_FOOD_ON_DATE', templateId: template.id, category, servings, date: overlay.date });
            return;
          }

          const actionKey = overlay.actionKey || `quick-log:${template.id}`;
          dispatch({ type: 'SET_QUICK_LOG_ACTION', templateId: template.id, actionKey, status: 'loading' });
          close();
          setTimeout(() => {
            dispatch({ type: 'LOG_FOOD', templateId: template.id, category, servings, actionKey });
            setTimeout(() => dispatch({ type: 'CLEAR_QUICK_LOG_ACTION' }), 700);
          }, 120);
        }}
      />
    );
  }

  if (overlay.type === 'food-details') {
    return (
      <PreviewFoodDetailsOverlay
        logId={overlay.logId}
        templateId={overlay.templateId}
        context={overlay.context}
      />
    );
  }

  if (overlay.type === 'history-day') return <PreviewHistoryDayOverlay date={overlay.date} />;
  if (overlay.type === 'adjustment-add-food') return <PreviewAdjustmentAddFoodOverlay date={overlay.date} />;
  if (overlay.type === 'weight-checkin') return <PreviewWeightCheckInOverlay />;

  if (overlay.type === 'manual-food') {
    return (
      <PreviewManualFoodOverlay
        source={overlay.source}
        templateId={overlay.templateId}
        draft={overlay.draft}
      />
    );
  }

  if (overlay.type === 'voice') {
    return (
      <VoiceCaptureComposer
        onClose={close}
        onComplete={(draft) => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'manual-food', source: 'voice', draft } })}
      />
    );
  }

  if (overlay.type === 'auto-log') {
    const template = state.foodTemplates.find((item) => item.id === overlay.templateId);
    if (!template) return null;
    return (
      <AutoLogComposer
        template={template}
        nextOccurrenceId={`preview-occ-${state.nextId}`}
        onClose={close}
        onSave={({ occurrences, startDate, endDate, days }) => dispatch({
          type: 'SAVE_AUTO_LOG',
          templateId: template.id,
          enabled: true,
          occurrences,
          startDate,
          endDate,
          days,
        })}
      />
    );
  }

  if (overlay.type === 'manage-menu') {
    return <PreviewManageFoodMenuOverlay templateId={overlay.templateId} />;
  }

  if (overlay.type === 'edit-scenario') {
    return (
      <EditScenarioComposer
        scenario={state.simulator}
        onClose={close}
        onReset={() => {
          close();
          dispatch({ type: 'SET_TOAST', message: 'Scenario reset' });
        }}
        onApply={(next) => {
          (Object.keys(next) as Array<keyof typeof next>).forEach((key) => {
            dispatch({ type: 'UPDATE_SIMULATOR', key, value: next[key] });
          });
          close();
          dispatch({ type: 'SET_TOAST', message: 'Simulation updated.' });
        }}
      />
    );
  }

  if (overlay.type === 'confirm') {
    return (
      <PreviewConfirmationOverlay
        subject={overlay.subject}
        action={overlay.action}
        templateId={overlay.templateId}
        logId={overlay.logId}
        checkInId={overlay.checkInId}
      />
    );
  }

  return null;
}
