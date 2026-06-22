import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import ScannerResultSummary from './ScannerResultSummary';

describe('ScannerResultSummary', () => {
  it('renders compact name and macro summary from scanner result fields', () => {
    render(
      <ScannerResultSummary
        result={{
          name: 'Apple',
          kcal: 104.4,
          proteinG: 0.3,
          carbsG: 27.8,
          fatG: 0.2,
        }}
      />
    );

    expect(screen.getByText('Apple')).toBeInTheDocument();
    expect(screen.getByText('104 kcal · 0.3g P · 27.8g C · 0.2g F')).toBeInTheDocument();
  });

  it('falls back to totals fields for barcode and food-photo results', () => {
    render(
      <ScannerResultSummary
        result={{
          productName: 'Protein Bar',
          totals: {
            calories: 220,
            protein: 20,
            carbs: 24,
            fat: 7,
          },
        }}
      />
    );

    expect(screen.getByText('Protein Bar')).toBeInTheDocument();
    expect(screen.getByText('220 kcal · 20g P · 24g C · 7g F')).toBeInTheDocument();
  });
});
