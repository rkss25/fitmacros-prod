import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('uiStore', () => {
  beforeEach(() => {
    vi.resetModules();
    localStorage.clear();
  });

  it('normalizes success feedback into compact user-facing toast copy', async () => {
    const { useUiStore } = await import('./uiStore');

    useUiStore
      .getState()
      .resolveFeedback({ variant: 'success', message: 'Meal saved to today.' });

    expect(useUiStore.getState().feedback.toast.open).toBe(true);
    expect(useUiStore.getState().feedback.toast.message).toBe('Food logged.');
  });



  it('supports one shared persistent dismissible toast contract', async () => {
    const { useUiStore } = await import('./uiStore');
    const onDismiss = vi.fn();

    useUiStore.getState().showFeedbackToast({
      variant: 'warning',
      message: 'Connection is unstable. We’ll keep trying.',
      persistent: true,
      dismissible: true,
      onDismiss,
    });

    const toast = useUiStore.getState().feedback.toast;
    expect(toast.open).toBe(true);
    expect(toast.duration).toBe(0);
    expect(toast.persistent).toBe(true);
    expect(toast.dismissible).toBe(true);
    expect(toast.variant).toBe('warning');
    expect(toast.message).toBe('The connection is unstable.');
    expect(toast.onDismiss).toBe(onDismiss);

    useUiStore.getState().showFeedbackToast({
      variant: 'warning',
      message: 'You are offline. Your action will continue when the connection returns.',
      persistent: true,
      dismissible: true,
    });

    expect(useUiStore.getState().feedback.toast.message).toBe(
      'You’re offline. Live changes need connection.'
    );
  });


  it('keeps toast copy short and consistently punctuated', async () => {
    const { useUiStore } = await import('./uiStore');

    useUiStore.getState().resolveFeedback({
      variant: 'success',
      message: 'Recurring setup saved. fitmacros will include this meal in auto-log whenever the saved schedule is due.',
    });

    expect(useUiStore.getState().feedback.toast.message).toBe('Auto-log updated.');

    useUiStore.getState().resolveFeedback({
      variant: 'success',
      message: 'Added to Favorites',
    });

    expect(useUiStore.getState().feedback.toast.message).toBe('Added to favorites.');

    useUiStore.getState().resolveFeedback({
      variant: 'error',
      message: 'Unable to save your meal changes right now. Please try again.',
    });

    expect(useUiStore.getState().feedback.toast.message).toBe('Save failed.');
  });

  it('keeps More context only while the more tab stays active', async () => {
    const { useUiStore } = await import('./uiStore');

    useUiStore.getState().openMoreContextScreen('profile');
    expect(useUiStore.getState().activeTab).toBe('more');
    expect(useUiStore.getState().moreContextScreen).toBe('profile');

    useUiStore.getState().setActiveTab('history');
    expect(useUiStore.getState().activeTab).toBe('history');
    expect(useUiStore.getState().moreContextScreen).toBeNull();
  });

  it('resets public screen and feedback state cleanly', async () => {
    const { useUiStore } = await import('./uiStore');

    useUiStore.getState().setPublicScreen('privacy');
    useUiStore
      .getState()
      .showFeedbackToast({ variant: 'error', message: 'Unable to save changes.' });

    expect(useUiStore.getState().publicScreen).toBe('privacy');
    expect(useUiStore.getState().feedback.toast.open).toBe(true);

    useUiStore.getState().resetUi();

    expect(useUiStore.getState().activeTab).toBe('dashboard');
    expect(useUiStore.getState().publicScreen).toBeNull();
    expect(useUiStore.getState().feedback.toast.open).toBe(false);
    expect(useUiStore.getState().feedback.loading.open).toBe(false);
  });
});
