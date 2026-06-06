import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const networkStatusMock = vi.fn(() => ({ online: true, offline: false }));

vi.mock('../../lib/hooks/useNetworkStatus', () => ({
  default: () => networkStatusMock(),
}));

import RuntimeFallbackScreen from './RuntimeFallbackScreen';
import { recoveryReasonCodes } from '../../lib/runtime/recoveryReasonCodes';

describe('RuntimeFallbackScreen', () => {
  afterEach(() => {
    cleanup();
    networkStatusMock.mockReset();
  });

  it('uses calm update copy for deployment update mismatch issues', () => {
    networkStatusMock.mockReturnValue({ online: true, offline: false });

    render(
      <RuntimeFallbackScreen
        issue={{
          title: 'fitmacros was updated',
          description: 'Reload fitmacros to continue with the latest version.',
          reasonCode: recoveryReasonCodes.deploymentUpdateMismatch,
          recoveryAttempts: 0,
        }}
        onReload={vi.fn()}
        onRetry={vi.fn()}
        onResetLocalState={vi.fn()}
      />
    );

    expect(screen.getByText('Update needed')).toBeInTheDocument();
    expect(screen.getByText('fitmacros was updated')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument();
    expect(screen.queryByText('App recovery')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Reset unstable local state' })).not.toBeInTheDocument();
  });

  it('uses offline recovery copy and disables reload while offline', () => {
    networkStatusMock.mockReturnValue({ online: false, offline: true });

    render(
      <RuntimeFallbackScreen
        issue={{
          title: 'fitmacros was updated',
          description: 'Reload fitmacros to continue with the latest version.',
          reasonCode: recoveryReasonCodes.deploymentUpdateMismatch,
          recoveryAttempts: 0,
        }}
        onReload={vi.fn()}
        onRetry={vi.fn()}
        onResetLocalState={vi.fn()}
      />
    );

    expect(screen.getByText('Offline')).toBeInTheDocument();
    expect(screen.getByText('You are currently offline.')).toBeInTheDocument();
    expect(screen.getByText('Reconnect, then reload fitmacros.')).toBeInTheDocument();
    expect(screen.getByText('Nothing is queued while offline.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload' })).toBeDisabled();
  });



  it('turns the deployment reload action into offline recovery copy when the reload helper reports unavailable', () => {
    networkStatusMock.mockReturnValue({ online: true, offline: false });
    const onReload = vi.fn(() => false);

    render(
      <RuntimeFallbackScreen
        issue={{
          title: 'fitmacros was updated',
          description: 'Reload fitmacros to continue with the latest version.',
          reasonCode: recoveryReasonCodes.deploymentUpdateMismatch,
          recoveryAttempts: 0,
        }}
        onReload={onReload}
        onRetry={vi.fn()}
        onResetLocalState={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Reload' }));

    expect(onReload).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Offline')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload' })).toBeDisabled();
  });

  it('keeps startup offline recovery on the offline card after connection returns until reload is tapped', () => {
    networkStatusMock.mockReturnValue({ online: true, offline: false });
    const onReload = vi.fn(() => true);

    render(
      <RuntimeFallbackScreen
        issue={{
          title: 'You are currently offline.',
          description: 'Reconnect, then reload fitmacros.',
          reasonCode: 'startup_offline',
          source: 'startup_offline',
        }}
        onReload={onReload}
        onRetry={vi.fn()}
        onResetLocalState={vi.fn()}
      />
    );

    expect(screen.getByText('Offline')).toBeInTheDocument();
    expect(screen.getByText('You are currently offline.')).toBeInTheDocument();
    const reloadButton = screen.getByRole('button', { name: 'Reload' });
    expect(reloadButton).not.toBeDisabled();

    fireEvent.click(reloadButton);
    expect(onReload).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Update needed')).not.toBeInTheDocument();
  });


  it('keeps App Recovery actions for non-update runtime issues', () => {
    networkStatusMock.mockReturnValue({ online: true, offline: false });

    render(
      <RuntimeFallbackScreen
        issue={{
          title: 'fitmacros could not recover safely',
          description: 'Unexpected non-update failure.',
          reasonCode: recoveryReasonCodes.unrecoverableStartupError,
          recoveryAttempts: 2,
        }}
        onReload={vi.fn()}
        onRetry={vi.fn()}
        onResetLocalState={vi.fn()}
      />
    );

    expect(screen.getByText('App recovery')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry startup' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reset unstable local state' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload app' })).toBeInTheDocument();
  });
});
