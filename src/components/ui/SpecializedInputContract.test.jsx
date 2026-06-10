import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import FormattedDateField from './FormattedDateField';
import RangeSlider from './RangeSlider';
import SearchField from './SearchField';
import PrecisionSlider from '../../features/profile/onboarding/components/PrecisionSlider';

describe('specialized input controls', () => {
  it('keeps search controls on the shared accessibility contract', () => {
    render(<SearchField value="apple" onChange={vi.fn()} helperId="search-help" invalid />);

    const search = screen.getByRole('searchbox');
    expect(search).toHaveAttribute('aria-invalid', 'true');
    expect(search).toHaveAttribute('aria-describedby', 'search-help');
  });

  it('keeps formatted date fields on the shared accessibility contract', () => {
    render(<FormattedDateField value="2026-06-10" onChange={vi.fn()} ariaLabel="Choose day" helperId="day-help" invalid />);

    const input = screen.getByLabelText('Choose day');
    expect(input).toHaveAttribute('type', 'date');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', 'day-help');
  });

  it('keeps range sliders on the shared accessibility contract', () => {
    render(<RangeSlider label="Activity" value={50} onChange={vi.fn()} helperId="activity-help" invalid />);

    const input = screen.getByLabelText('Adjust Activity');
    expect(input).toHaveAttribute('type', 'range');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', 'activity-help');
  });

  it('keeps the precision slider keyboard input and track aligned', () => {
    const onChange = vi.fn();
    render(<PrecisionSlider min={25} max={200} step={0.1} center={70} value={70} suffix="kg" onChange={onChange} helperId="weight-help" invalid />);

    const input = screen.getByLabelText('Enter kg value');
    expect(input).toHaveAttribute('inputMode', 'decimal');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', 'weight-help');

    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(onChange).toHaveBeenCalledWith(70.1);
  });
});
