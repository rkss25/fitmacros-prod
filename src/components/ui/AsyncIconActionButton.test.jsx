import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { appIcons } from './appIcons';

import AsyncIconActionButton from './AsyncIconActionButton';

describe('AsyncIconActionButton', () => {
  it('keeps only the border/highlighter visible while a shared async action is loading', () => {
    render(
      <AsyncIconActionButton
        state="loading"
        idleIcon={appIcons.actions.remove}
        idleTitle="Delete entry"
        loadingTitle="Deleting…"
        surface="always"
        highlight="hover"
        loadingHighlight
        resultFeedback="solid"
      />
    );

    const button = screen.getByRole('button', { name: /deleting/i });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('data-surface', 'always');
    expect(button).toHaveAttribute('data-highlight', 'always');
    expect(button).toHaveAttribute('data-highlighted', 'true');
    expect(button).toHaveAttribute('data-highlight-surface', 'none');
    expect(button).toHaveAttribute('data-preserve-disabled-visual', 'true');
  });

  it('uses the accent result surface only after a shared async action succeeds', () => {
    render(
      <AsyncIconActionButton
        state="success"
        idleIcon={appIcons.actions.remove}
        successTitle="Deleted"
        surface="always"
        highlight="hover"
        loadingHighlight
        resultFeedback="solid"
      />
    );

    const button = screen.getByRole('button', { name: /deleted/i });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('data-highlight', 'always');
    expect(button).toHaveAttribute('data-highlighted', 'true');
    expect(button).toHaveAttribute('data-highlight-surface', 'accent');
    expect(button).toHaveAttribute('data-preserve-disabled-visual', 'true');
  });

  it('uses the neon red result surface only after a shared async action fails', () => {
    render(
      <AsyncIconActionButton
        state="error"
        idleIcon={appIcons.actions.remove}
        errorTitle="Delete failed"
        surface="always"
        highlight="hover"
        loadingHighlight
        resultFeedback="solid"
      />
    );

    const button = screen.getByRole('button', { name: /delete failed/i });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('data-highlight', 'always');
    expect(button).toHaveAttribute('data-highlighted', 'true');
    expect(button).toHaveAttribute('data-highlight-surface', 'danger');
    expect(button).toHaveAttribute('data-preserve-disabled-visual', 'true');
  });

  it('keeps regular async buttons on the default feedback path', () => {
    render(
      <AsyncIconActionButton
        state="success"
        idleTitle="Save"
        successTitle="Saved"
        onClick={vi.fn()}
      />
    );

    const button = screen.getByRole('button', { name: /saved/i });
    expect(button).toHaveAttribute('data-highlight', 'hover');
    expect(button).toHaveAttribute('data-highlight-surface', 'none');
  });
});
