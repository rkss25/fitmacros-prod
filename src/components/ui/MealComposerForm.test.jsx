import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

import MealComposerForm from './MealComposerForm';

const baseForm = {
  name: '',
  category: 'breakfast',
  description: '',
  servings: '1',
  proteinG: '0',
  carbsG: '0',
  fatG: '0',
  kcal: '0',
  foodIconId: '',
  foodImage: null,
  pendingFoodImage: null,
};

const categoryOptions = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
];

describe('MealComposerForm', () => {
  it('renders an optional expanding description field without helper text', () => {
    const handleFieldChange = vi.fn();

    render(
      <MealComposerForm
        form={baseForm}
        onFieldChange={handleFieldChange}
        categoryOptions={categoryOptions}
        onCancel={vi.fn()}
        onSave={vi.fn()}
        showActionBar={false}
        showFoodIconPicker={false}
      />
    );

    const nameField = screen.getByRole('textbox', { name: 'Name' });
    const descriptionField = screen.getByRole('textbox', { name: 'Description' });

    expect(nameField).not.toHaveAttribute('placeholder');
    expect(descriptionField).toBeInTheDocument();
    expect(descriptionField).toHaveAttribute('rows', '1');
    expect(descriptionField).toHaveAttribute('data-auto-resize', 'true');
    expect(descriptionField).toHaveAttribute('data-max-rows', '10');
    expect(descriptionField).not.toHaveAttribute('placeholder');
    expect(screen.queryByText(/optional notes/i)).not.toBeInTheDocument();

    fireEvent.change(descriptionField, { target: { value: 'Grilled with garlic and lemon.' } });

    expect(handleFieldChange).toHaveBeenCalledWith('description', 'Grilled with garlic and lemon.');
  });
});
