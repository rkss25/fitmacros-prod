import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, waitFor } from '@testing-library/react';

let offline = false;
let pwaAvailable = false;
const applyUpdate = vi.fn();

vi.mock('../../lib/hooks/useNetworkStatus', () => ({
  default: () => ({ offline }),
}));

vi.mock('../../lib/hooks/usePwaUpdateAvailable', () => ({
  default: () => ({ available: pwaAvailable, applyUpdate }),
}));

const { useUiStore } = await import('../../stores/uiStore');
const { default: NetworkStatusBanner } = await import('./NetworkStatusBanner');

describe('NetworkStatusBanner', () => {
  beforeEach(() => {
    offline = false;
    pwaAvailable = false;
    applyUpdate.mockClear();
    useUiStore.getState().resetUi();
  });

  it('does not render a separate banner surface', () => {
    offline = true;
    const { container } = render(<NetworkStatusBanner />);

    expect(container).toBeEmptyDOMElement();
  });

  it('routes offline state through the shared persistent toast contract', async () => {
    offline = true;
    render(<NetworkStatusBanner />);

    await waitFor(() => {
      const toast = useUiStore.getState().feedback.toast;
      expect(toast.open).toBe(true);
      expect(toast.variant).toBe('warning');
      expect(toast.message).toBe('You’re offline. Live changes need connection.');
      expect(toast.persistent).toBe(true);
      expect(toast.dismissible).toBe(true);
    });
  });

  it('routes update available state through the shared toast action contract', async () => {
    pwaAvailable = true;
    render(<NetworkStatusBanner />);

    await waitFor(() => {
      const toast = useUiStore.getState().feedback.toast;
      expect(toast.open).toBe(true);
      expect(toast.variant).toBe('warning');
      expect(toast.message).toBe('A newer version is available.');
      expect(toast.persistent).toBe(true);
      expect(toast.dismissible).toBe(true);
      expect(toast.actionLabel).toBe('Reload');
      expect(toast.onAction).toBe(applyUpdate);
    });
  });
});
