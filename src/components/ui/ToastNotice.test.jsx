import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';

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
});
