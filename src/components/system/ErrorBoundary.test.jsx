import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import ErrorBoundary from './ErrorBoundary';
import { getDeploymentUpdateRetryStorageKey } from '../../lib/runtime/deploymentUpdateRecovery';

function BrokenChunkScreen() {
  throw new Error('ChunkLoadError: Loading chunk Dashboard failed.');
}

function BrokenRenderScreen() {
  throw new Error('Cannot read properties of undefined');
}

describe('ErrorBoundary', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    document.documentElement.removeAttribute('data-app-shell-entered');
  });

  afterEach(() => {
    document.documentElement.removeAttribute('data-app-shell-entered');
    window.sessionStorage.clear();
    vi.restoreAllMocks();
  });

  it('shows calm update reload copy for repeated chunk render failures after app shell entry', async () => {
    document.documentElement.setAttribute('data-app-shell-entered', 'true');
    window.sessionStorage.setItem(
      getDeploymentUpdateRetryStorageKey(),
      JSON.stringify({
        autoReloadAttempts: 1,
        lastPath: '/today',
        lastSource: 'app_root_error_boundary',
        updatedAtMs: Date.now(),
      })
    );

    render(
      <ErrorBoundary boundaryName="app_root">
        <BrokenChunkScreen />
      </ErrorBoundary>
    );

    expect(await screen.findByText('Update needed')).toBeInTheDocument();
    expect(screen.getByText('fitmacros was updated')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument();
    expect(screen.queryByText('App recovery')).not.toBeInTheDocument();
  });

  it('keeps normal recovery copy for ordinary render failures', () => {
    render(
      <ErrorBoundary boundaryName="app_root">
        <BrokenRenderScreen />
      </ErrorBoundary>
    );

    expect(screen.getByText('App recovery')).toBeInTheDocument();
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
  });
});
