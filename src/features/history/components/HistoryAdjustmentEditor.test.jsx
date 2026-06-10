import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

vi.mock('../../../components/ui/BottomComposer', () => ({
  default: ({ children, footer }) => (
    <div>
      {children}
      {footer}
    </div>
  ),
}));

vi.mock('../../../components/ui/ComposerActionBar', () => ({
  default: () => null,
}));

import HistoryAdjustmentEditor from './HistoryAdjustmentEditor';

function renderEditor(overrides = {}) {
  const onFieldChange = vi.fn();

  render(
    <HistoryAdjustmentEditor
      dayId="2026-06-01"
      form={{ proteinG: '', carbsG: '', fatG: '', kcal: '' }}
      previewTotals={{ proteinG: 0, carbsG: 0, fatG: 0, kcal: 0 }}
      recommendedCalories={2200}
      dayOptions={[{ value: '2026-06-01' }]}
      onDateChange={vi.fn()}
      onFieldChange={onFieldChange}
      onCancel={vi.fn()}
      onSave={vi.fn()}
      {...overrides}
    />
  );

  return { onFieldChange };
}

describe('HistoryAdjustmentEditor', () => {
  it('uses calorie adjustment bounds for the calories field instead of macro gram bounds', () => {
    const { onFieldChange } = renderEditor();
    const caloriesInput = screen.getByLabelText('Calories');

    expect(caloriesInput).toHaveAttribute('max', '5000');
    expect(caloriesInput).toHaveAttribute('min', '-5000');

    fireEvent.change(caloriesInput, { target: { value: '900' } });

    expect(onFieldChange).toHaveBeenCalledWith('kcal', '900');
  });

  it('keeps macro fields on macro gram bounds', () => {
    renderEditor();
    const proteinInput = screen.getByLabelText('Protein');

    expect(proteinInput).toHaveAttribute('max', '500');
    expect(proteinInput).toHaveAttribute('min', '-500');
  });
});
