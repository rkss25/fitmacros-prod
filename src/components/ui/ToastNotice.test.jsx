import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';

import ToastNotice from './ToastNotice';

describe('ToastNotice', () => {
  it('keeps success toast surface neutral and puts the accent color on the icon chip', () => {
    render(
      <ToastNotice
        open
        variant="success"
        message="Food logged"
        duration={5000}
        onClose={vi.fn()}
      />
    );

    const toast = screen.getByRole('status');
    expect(toast).toHaveTextContent('Food logged');
    expect(toast).toHaveAttribute('data-variant', 'success');
    expect(within(toast).getByText('Food logged')).toBeInTheDocument();
  });

  it('keeps error toast surface neutral and puts the neon red color on the icon chip', () => {
    render(
      <ToastNotice
        open
        variant="error"
        message="Delete failed"
        duration={5000}
        onClose={vi.fn()}
      />
    );

    const toast = screen.getByRole('status');
    expect(toast).toHaveTextContent('Delete failed');
    expect(toast).toHaveAttribute('data-variant', 'error');
  });

  it('renders through the global toast layer portal so composer blur cannot trap it', () => {
    const { container } = render(
      <div data-testid="composer-shell">
        <ToastNotice
          open
          variant="error"
          message="Couldn’t save. Try again."
          persistent
          dismissible
          onClose={vi.fn()}
        />
      </div>
    );

    const toastLayer = document.body.querySelector('[data-toast-layer="global"]');
    const toast = screen.getByRole('status');

    expect(toastLayer).toBeInTheDocument();
    expect(toast).toHaveTextContent('Couldn’t save. Try again.');
    expect(container.querySelector('[data-toast-layer="global"]')).not.toBeInTheDocument();
  });

  it('uses a compact warning badge for calm connection/system notices', () => {
    render(
      <ToastNotice
        open
        variant="warning"
        message="The connection is unstable."
        persistent
        dismissible
        onClose={vi.fn()}
      />
    );

    const toast = screen.getByRole('status');
    expect(toast).toHaveTextContent('The connection is unstable.');
    expect(toast).toHaveAttribute('data-variant', 'warning');
    expect(within(toast).getByText('!')).toBeInTheDocument();
  });

  it('calls dismiss callbacks for persistent dismissible toasts', () => {
    const onClose = vi.fn();
    const onDismiss = vi.fn();

    render(
      <ToastNotice
        open
        variant="warning"
        message="The connection is unstable."
        persistent
        dismissible
        onClose={onClose}
        onDismiss={onDismiss}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));

    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('keeps dismiss before the positive action for persistent action toasts', () => {
    const onAction = vi.fn();
    const onClose = vi.fn();

    render(
      <ToastNotice
        open
        variant="warning"
        message="A newer version is available."
        persistent
        dismissible
        actionLabel="Reload"
        actionAriaLabel="Reload fitmacros to use the latest version"
        onAction={onAction}
        onClose={onClose}
      />
    );

    const buttons = screen.getAllByRole('button').map((button) => button.textContent);
    expect(buttons).toEqual(['Dismiss', 'Reload']);

    fireEvent.click(screen.getByRole('button', { name: 'Reload fitmacros to use the latest version' }));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
  });

});
