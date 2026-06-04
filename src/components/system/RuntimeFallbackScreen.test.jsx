import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import RuntimeFallbackScreen from './RuntimeFallbackScreen';
import { recoveryReasonCodes } from '../../lib/runtime/recoveryReasonCodes';

describe('RuntimeFallbackScreen', () => {
  it('uses calm update copy for deployment update mismatch issues', () => {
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
    expect(screen.getByRole('button', { name: 'Reload fitmacros' })).toBeInTheDocument();
    expect(screen.queryByText('App recovery')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Reset unstable local state' })).not.toBeInTheDocument();
  });

  it('keeps App Recovery actions for non-update runtime issues', () => {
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
