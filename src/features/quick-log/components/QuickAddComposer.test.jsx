import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';

import QuickAddComposer from './QuickAddComposer';

const baseProps = {
  open: true,
  onClose: vi.fn(),
  userId: 'user-1',
  isBusy: false,
  templatesCount: 0,
  templateLimit: 10,
  atTemplateLimit: false,
  addTemplate: vi.fn(),
  logFromTemplate: vi.fn(),
  logCustomEntry: vi.fn(),
  resolveFeedback: vi.fn(),
  openPremiumPrompt: vi.fn(),
};

describe('QuickAddComposer', () => {
  it('preserves scanned calories from the initial form when opening from barcode scan', async () => {
    render(
      <QuickAddComposer
        {...baseProps}
        initialFormKey="scanner-result-1"
        composerTitle="Barcode Scanner"
        initialForm={{
          category: 'breakfast',
          name: 'Caldereta',
          description: 'Caldereta — per 100g\n90 kcal • 8g protein • 10g carbs • 2.5g fat',
          servings: '1',
          proteinG: '8',
          carbsG: '10',
          fatG: '2.5',
          kcal: '90',
          foodIconId: '',
          foodImage: null,
          pendingFoodImage: null,
          saveAsTemplate: false,
        }}
      />
    );

    expect(screen.getByText('Barcode Scanner')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByRole('spinbutton', { name: 'Calories' })).toHaveValue(90);
    });

    expect(screen.getByText('Recommended: 94.5kcal')).toBeInTheDocument();
  });
});
