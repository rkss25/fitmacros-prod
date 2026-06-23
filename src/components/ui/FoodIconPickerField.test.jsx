import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

import FoodIconPickerField from './FoodIconPickerField';

vi.mock('../../lib/images/imageUtility', () => ({
  blobToObjectUrl: vi.fn(async () => 'blob:optimized-food-image'),
  captureFoodImageFileFromVideo: vi.fn(),
  optimizeFoodImage: vi.fn(async () => ({
    blob: new Blob(['optimized'], { type: 'image/webp' }),
    contentType: 'image/webp',
    width: 1080,
    height: 810,
    sizeBytes: 132000,
  })),
}));

beforeEach(() => {
  vi.stubGlobal('URL', {
    ...URL,
    createObjectURL: vi.fn(() => 'blob:optimized-food-image'),
    revokeObjectURL: vi.fn(),
  });
});

describe('FoodIconPickerField', () => {
  it('renders shared meal image menu sections and clears selection', () => {
    const handleIconChange = vi.fn();
    const handleImageChange = vi.fn();

    render(
      <FoodIconPickerField
        value="meal-chicken-rice-broccoli"
        onChange={handleIconChange}
        onFoodImageChange={handleImageChange}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /change meal image/i }));

    expect(screen.getByText('Set Meal Image')).toBeInTheDocument();
    expect(screen.queryByText('Use a food icon, take a photo, or choose one from your device.')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Menu' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Icons' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));

    expect(handleIconChange).toHaveBeenCalledWith('');
    expect(handleImageChange).toHaveBeenCalledWith(null, null);
  });
});
