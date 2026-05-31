import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import FormattedDateField from './FormattedDateField';

function getNativeDateInput() {
  return screen.getByLabelText(/select date/i);
}

describe('FormattedDateField', () => {
  it('renders the formatted display value while keeping the native date input', () => {
    render(<FormattedDateField value="2026-05-30" onChange={vi.fn()} ariaLabel="Select date" />);

    expect(screen.getByText('30-May-2026')).toBeInTheDocument();
    expect(getNativeDateInput()).toHaveAttribute('type', 'date');
    expect(getNativeDateInput()).toHaveValue('2026-05-30');
  });



  it('clamps selected dates to the configured min and max bounds', () => {
    const onChange = vi.fn();
    render(
      <FormattedDateField
        value="2026-05-30"
        min="2026-05-31"
        max="2026-06-10"
        onChange={onChange}
        ariaLabel="Select date"
      />
    );

    fireEvent.change(getNativeDateInput(), { target: { value: '2026-05-01' } });
    expect(onChange).toHaveBeenLastCalledWith('2026-05-31');

    fireEvent.change(getNativeDateInput(), { target: { value: '2026-06-20' } });
    expect(onChange).toHaveBeenLastCalledWith('2026-06-10');
  });

  it('uses the shared disabled/read-only presentation contract when disabled', () => {
    render(<FormattedDateField value="2026-05-30" onChange={vi.fn()} ariaLabel="Select date" disabled />);

    const shell = screen.getByText('30-May-2026').closest('[data-date-field-disabled]');
    expect(shell).toHaveAttribute('data-date-field-disabled', 'true');
    expect(shell).toHaveAttribute('data-field-state', 'disabled');
    expect(shell).toHaveAttribute('aria-disabled', 'true');
    expect(getNativeDateInput()).toBeDisabled();
  });
});
